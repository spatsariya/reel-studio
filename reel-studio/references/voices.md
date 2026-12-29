# Voices (Kokoro)

Kokoro-82M runs on the CPU through `kokoro-onnx`. The first run downloads about 120 MB to
`~/.cache/reel-studio` and checks it. After that it works offline and costs nothing.

## Casting

| Tone | Try |
|---|---|
| Warm, friendly, default | `af_heart` |
| Upbeat, commercial | `af_bella`, `af_nova` |
| Soft, close, calm | `af_nicole`, `af_sky` |
| Plain explainer | `am_michael`, `bf_emma` |
| Energetic hook, tips | `am_puck`, `am_fenrir` |
| Deep, serious | `am_onyx`, `bm_george` |
| Storyteller | `bm_fable`, `bm_lewis` |

These are starting guesses. Audition the real line, since voices react differently to the same words.

First letter: `a` American, `b` British, `e` Spanish, `f` French, `h` Hindi, `i` Italian, `p` Brazilian
Portuguese. Second letter: `f` female, `m` male. Kokoro also has Japanese and Chinese voices; they
need extra text processing that this script does not include.

## Options

```bash
voice.py "Text" --voice am_puck --speed 1.1            # 1.0 to 1.2 suits reels, 0.9 suits mood pieces
voice.py "Text" --voice af_heart:60,af_bella:40        # a blend, for a voice of your own
voice.py script.txt --gap 0.1                          # shorter pause between sentences
voice.py script.txt --captions src/captions.json       # captions for the Reel composition
```

Direct with punctuation: full stops give weight, commas give breath, short sentences sound confident.
Spell out what it misreads ("thirty-seven x", "A P I"). For two speakers, record each line separately
and place them on the timeline.

## Timing

Sentence starts and ends are measured. Words inside a sentence are estimated from phoneme length, which
is good enough for word pops in short lines. For exact words in longer pieces, align the wav:

```bash
pip install faster-whisper
ffmpeg -i voice.wav -ar 16000 -ac 1 out/audio16k.wav
python3 scripts/align_words.py        # in the Remotion project
```
