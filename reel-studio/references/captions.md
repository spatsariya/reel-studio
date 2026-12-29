# Captions

Most people watch muted, so spoken videos need them. `src/Captions.tsx` reads `src/captions.json`:
`{ fps, durationInFrames, cues: [{ start, end, words: [{ text, start, end }] }] }`, all in frames.

- **Kokoro voice:** `voice.py script.txt -o public/audio.wav --captions src/captions.json`, then set `AUDIO` in `src/config.ts`.
- **Recorded speech:** `npm run captions` aligns every word with faster-whisper.

If the video already shows every spoken word as its main visual, as `KineticType` does, do not caption it twice.

| Change | How |
|---|---|
| Phrases (default) or one word at a time | `--max-words 4` or `--max-words 1` |
| Highlight colour | `BRAND.accent` |
| No highlight | colour every word `BRAND.text` |
| Position | `paddingBottom` in `Captions.tsx`; keep the text above y 1600 and off faces |
| Capitals | `textTransform: "uppercase"` |

Use natural case and real punctuation. Read the result against the audio: fix names and technical terms by hand.
