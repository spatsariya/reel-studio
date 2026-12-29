#!/usr/bin/env python3
"""Original synthesized music bed plus effects, mixed under a voiceover.

  sound.py -o mix.wav --seconds 3 --mood punchy --voice voice.wav --voice-at 0.1 \
           --fx whoosh@0 pop@0.8 tick@1.2 rise@2.2

Moods: punchy, bright, calm, wide, none.   Effects: whoosh, rise, pop, tick, thud, chime.
The bed ducks under the voice and the result is limited to about -14 LUFS.
Everything is generated here, so there is no music licence to clear.
Needs numpy, scipy and ffmpeg.
"""
import argparse
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfiltfilt

SR = 48000
rng = np.random.default_rng(7)


def T(d):
    return np.arange(int(d * SR)) / SR


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def band(x, f, kind):
    return sosfiltfilt(butter(2, f, kind, fs=SR, output="sos"), x)


def noise(d):
    return rng.normal(size=int(d * SR))


def add(buf, at, s, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0:
        return
    s = s[: len(buf) - i]
    buf[i:i + len(s)] += s * g


def kick():
    t = T(.3)
    return np.sin(2 * np.pi * (48 * t + 8 * (1 - np.exp(-t * 28)))) * np.exp(-t * 12)


def pluck(m, k=11):
    t = T(.5)
    return (np.sin(2 * np.pi * hz(m) * t) + .35 * np.sin(4 * np.pi * hz(m) * t)) * np.exp(-t * k) * np.minimum(1, t * 300)


def pad(notes, d):
    t = T(d)
    s = sum(np.sin(2 * np.pi * hz(n) * t * (1 + c)) for n in notes for c in (-.002, 0, .002))
    return s / (3 * len(notes)) * np.minimum(1, t * 2) * np.minimum(1, (d - t) * 3)


def bass(m, d):
    t = T(d)
    s = sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in range(1, 6))
    return band(s, 500, "lowpass") * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 50)


def bed(mood, sec):
    b = np.zeros(int(sec * SR))
    if mood == "none":
        return b
    if mood in ("calm", "wide"):
        roots = [[45, 57, 64, 71], [41, 57, 60, 67]] if mood == "calm" else [[38, 50, 57, 65], [34, 53, 58, 62]]
        for i in range(int(np.ceil(sec / 4))):
            add(b, i * 4, pad(roots[i % 2], min(4.4, max(.5, sec - i * 4))), .5)
        if mood == "calm":
            for i, n in enumerate(np.resize([69, 76, 71, 81], int(sec / .75))):
                add(b, i * .75, pluck(n, 6), .1)
        return b
    beat = .5 if mood == "punchy" else .46
    seq = [57, 60, 64, 69] if mood == "punchy" else [64, 68, 71, 76]
    for i in range(int(sec / beat) + 1):
        add(b, i * beat, kick(), .8 if mood == "punchy" else .5)
        add(b, (i + .5) * beat, band(noise(.05), 7000, "highpass") * np.exp(-T(.05) * 80), .25)
        if i % 2:
            add(b, i * beat, band(noise(.18), [900, 5000], "bandpass") * np.exp(-T(.18) * 26), .35)
        add(b, (i + .5) * beat, bass((33 if mood == "punchy" else 40) + (0, 0, 3, -2)[i // 2 % 4], beat * .45), .28)
        for j in range(2):
            add(b, (i + j / 2) * beat, pluck(seq[(i * 2 + j * 3) % 4] + 12), .09)
    return b


def fx(name):
    if name in ("whoosh", "rise"):
        d = .45 if name == "whoosh" else .8
        p = np.linspace(0, 1, int(d * SR))
        n = noise(d)
        m = 1 - p if name == "whoosh" else p
        return (band(n, 700, "lowpass") * (1 - m) + band(n, [1200, 6000], "bandpass") * m) * np.sin(np.pi * p) ** 2 * .8
    if name == "pop":
        t = T(.12)
        return np.sin(2 * np.pi * (520 * t + 1500 * t * t)) * np.exp(-t * 34) * .6
    if name == "tick":
        return band(noise(.025), [1800, 6500], "bandpass") * np.exp(-T(.025) * 190) * .9
    if name == "thud":
        return kick() * 1.1
    if name == "chime":
        return (pluck(84, 6) + pluck(88, 6) + pluck(91, 6)) * .22
    raise SystemExit(f"unknown effect: {name}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("-o", "--out", default="mix.wav")
    p.add_argument("--seconds", type=float, required=True)
    p.add_argument("--mood", default="punchy", choices=["punchy", "bright", "calm", "wide", "none"])
    p.add_argument("--voice")
    p.add_argument("--voice-at", type=float, default=0.0)
    p.add_argument("--bed-level", type=float, default=.5)
    p.add_argument("--fx", nargs="*", default=[], metavar="NAME@SECONDS")
    a = p.parse_args()

    n = int(a.seconds * SR)
    b = bed(a.mood, a.seconds) * a.bed_level
    v = np.zeros(n)
    if a.voice:
        sr, x = wavfile.read(a.voice)
        x = x.astype(float) / (np.iinfo(x.dtype).max if x.dtype.kind == "i" else 1)
        if x.ndim > 1:
            x = x.mean(1)
        x = resample_poly(x, SR, sr)
        over = a.voice_at + len(x) / SR - a.seconds
        if over > .02:
            raise SystemExit(f"voice runs {over:.2f}s past the end: raise --seconds or voice.py --speed")
        add(v, a.voice_at, x / np.abs(x).max() * .8)
        env = np.convolve(np.abs(v), np.ones(4800) / 4800, "same")
        b *= 1 - .6 * np.clip(env / .06, 0, 1)
    e = np.zeros(n)
    for item in a.fx:
        name, at = item.split("@")
        add(e, float(at), fx(name), .45)
    mix = np.tanh(b + v + e)
    fade = int(.04 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        wavfile.write(tmp.name, SR, (np.stack([mix, mix], 1) / max(1, np.abs(mix).max()) * 32000).astype(np.int16))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-af",
                        "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), "-t", str(a.seconds), a.out], check=True)
    print(a.out)


if __name__ == "__main__":
    main()
