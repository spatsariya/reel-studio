#!/usr/bin/env python3
"""Local voiceover with Kokoro (no account, no API key, no per-use cost).

  voice.py --list                                   every voice, grouped by language
  voice.py --audition "Your hook line" -o out/voices   the same line in several voices
  voice.py "Text to speak" -o voice.wav --voice af_heart --speed 1.05
  voice.py script.txt -o voice.wav --captions src/captions.json

Next to the wav it writes voice.json: {duration, voice, words:[{text,start,end}]} in seconds.
Sentence starts and ends are exact. Word times inside a sentence are estimated from
phoneme length; for frame-accurate words run align_words.py on the wav instead.

Setup: pip install kokoro-onnx soundfile   (the ~120 MB model downloads on first use)
"""
import argparse
import hashlib
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

import numpy as np

BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {
    "kokoro-v1.0.int8.onnx": "6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
CACHE = Path(os.environ.get("REEL_STUDIO_CACHE", Path.home() / ".cache" / "reel-studio"))
LANGS = {
    "a": ("en-us", "American English"), "b": ("en-gb", "British English"),
    "e": ("es", "Spanish"), "f": ("fr-fr", "French"), "h": ("hi", "Hindi"),
    "i": ("it", "Italian"), "p": ("pt-br", "Brazilian Portuguese"),
}
AUDITION = ["af_heart", "af_bella", "am_michael", "am_puck", "bf_emma", "bm_george"]


def model_files():
    CACHE.mkdir(parents=True, exist_ok=True)
    for name, want in FILES.items():
        path = CACHE / name
        if path.exists():
            continue
        print(f"downloading {name} ...", file=sys.stderr)
        part = path.with_suffix(".part")
        urllib.request.urlretrieve(BASE + name, part)
        got = hashlib.sha256(part.read_bytes()).hexdigest()
        if got != want:
            part.unlink()
            sys.exit(f"{name}: checksum mismatch, download again")
        part.rename(path)
    return [str(CACHE / n) for n in FILES]


def trim(a, sr, level=0.012):
    loud = np.flatnonzero(np.abs(a) > level)
    if not len(loud):
        return a
    pad = int(0.02 * sr)
    return a[max(0, loud[0] - pad): loud[-1] + 3 * pad]


def speak(k, text, voice, speed, gap, lang):
    """One pass per sentence, so sentence boundaries are measured, not guessed."""
    parts, words, t, sr = [], [], 0.0, 24000
    sentences = [s for s in re.split(r"(?<=[.?!।])\s+|\n+", text.strip()) if s.strip()]
    for s in sentences:
        audio, sr = k.create(s, voice=voice, speed=speed, lang=lang)
        audio = trim(audio, sr)
        toks = s.split()
        weight = [len(k.tokenizer.phonemize(w, lang)) + 1.2 for w in toks]
        length, at = len(audio) / sr, 0.0
        for w, g in zip(toks, weight):
            d = length * g / sum(weight)
            words.append({"text": w, "start": round(t + at, 3), "end": round(t + at + d, 3)})
            at += d
        parts += [audio, np.zeros(int(gap * sr), dtype=audio.dtype)]
        t += length + int(gap * sr) / sr
    return np.concatenate(parts[:-1]), sr, words


def cues(words, fps, max_words):
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= max_words or re.search(r"[.?!।]$", w["text"]):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    f = lambda s: round(s * fps)
    return [{
        "start": f(g[0]["start"]), "end": max(f(g[0]["start"]) + 1, f(g[-1]["end"])),
        "words": [{"text": w["text"].rstrip("."), "start": f(w["start"]), "end": f(w["end"])} for w in g],
    } for g in groups]


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("text", nargs="?", help="text to speak, or a path to a .txt file")
    p.add_argument("-o", "--out", default="voice.wav")
    p.add_argument("--voice", default="af_heart", help="a voice id, or a blend such as af_heart:60,af_bella:40")
    p.add_argument("--speed", type=float, default=1.0, help="0.5 to 2.0")
    p.add_argument("--gap", type=float, default=0.18, help="seconds between sentences")
    p.add_argument("--captions", help="also write Remotion captions (frames) here")
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--max-words", type=int, default=4)
    p.add_argument("--list", action="store_true")
    p.add_argument("--audition", metavar="LINE")
    p.add_argument("--voices", default=",".join(AUDITION), help="voices to audition")
    a = p.parse_args()

    import soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(*model_files())
    have = k.get_voices()

    if a.list:
        for key, (_, name) in LANGS.items():
            print(f"{name}: " + ", ".join(v for v in have if v[0] == key))
        return

    def resolve(spec):
        ids = [x.split(":") for x in spec.split(",")]
        for v in ids:
            if v[0] not in have or v[0][0] not in LANGS:
                sys.exit(f"unknown or unsupported voice '{v[0]}'. Run --list.")
        lang = LANGS[ids[0][0][0]][0]
        if len(ids) == 1:
            return ids[0][0], lang
        w = np.array([float(v[1]) if len(v) > 1 else 1.0 for v in ids])
        return sum(k.get_voice_style(v[0]) * x for v, x in zip(ids, w / w.sum())), lang

    if a.audition:
        out = Path(a.out if a.out != "voice.wav" else "out/voices")
        out.mkdir(parents=True, exist_ok=True)
        for v in a.voices.split(","):
            style, lang = resolve(v)
            audio, sr, _ = speak(k, a.audition, style, a.speed, a.gap, lang)
            sf.write(out / f"{v}.wav", audio, sr)
            print(out / f"{v}.wav")
        return

    if not a.text:
        p.error("give some text, a .txt file, --list or --audition")
    text = Path(a.text).read_text(encoding="utf-8") if a.text.endswith(".txt") else a.text
    style, lang = resolve(a.voice)
    audio, sr, words = speak(k, text, style, a.speed, a.gap, lang)
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, audio, sr)
    dur = len(audio) / sr
    out.with_suffix(".json").write_text(json.dumps(
        {"duration": round(dur, 3), "voice": a.voice, "words": words}, indent=1, ensure_ascii=False))
    if a.captions:
        Path(a.captions).write_text(json.dumps(
            {"fps": a.fps, "durationInFrames": round(dur * a.fps), "cues": cues(words, a.fps, a.max_words)},
            indent=1, ensure_ascii=False))
    print(f"{out}  {dur:.2f}s  {len(words)} words  voice {a.voice}")


if __name__ == "__main__":
    main()
