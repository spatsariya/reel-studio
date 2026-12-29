# Remotion

```bash
cp -r $SKILL/assets/remotion ./reel && cd reel && npm install
npm run studio                                              # live preview
npx remotion still src/index.ts KineticType out/a.png --frame=30
npx remotion render src/index.ts KineticType out/hook.mp4 --crf=17
```

`src/Root.tsx` registers every composition. The four types live in `src/types/`; words come from
`src/voice/*.json` and sound from `public/audio/*.wav`.

| Composition | Change |
|---|---|
| `KineticType` | `voice`, `audio`. Each sentence becomes a poster; a new row opens on each word. Keep sentences to four words. |
| `DataStory` | `values`, `title`, `labels`, `note`. The number and the line read the same array. `to` is the frame it lands on. |
| `PodcastClip` | `voice`, `audio`, `show`. Replace `Host` with `<OffthreadVideo>` for real footage. |
| `Listicle` | `items`: text, the word it starts on, and a demo. Add a demo per tip in `Demo`. |
| `Reel` | Your footage. See below. |

Set `durationInFrames` to seconds times 30. `LEAD` in `shared.tsx` must equal `sound.py --voice-at`.

## Editing real footage with `Reel`

```bash
bash scripts/prep_source.sh /path/to/clip.mp4     # public/source/speaker.mp4, public/audio.m4a, out/audio16k.wav
pip install faster-whisper && npm run captions    # src/captions.json, which also sets the length
```

Then fill `src/shots.ts`. Windows run back to back from 0 to the end of the audio. `full` shows the clip
full-frame; `split` puts the speaker on top and the clip below, both centred. Use
`source/speaker.mp4` for speaker beats. Colours are in `src/brand.ts`, fonts in `src/fonts.ts`.
`GrainOverlay` suits moody footage; remove it from `Reel.tsx` for clean product work.

A source that is not 9:16 needs cropping before `prep_source.sh`, which scales without cropping.

## Rules

- Everything is a function of `useCurrentFrame()`. No CSS animation, timers or `Math.random()`.
- Load fonts inside components, never at module top level.
- `interpolate` input ranges must strictly increase.
- Media must sit under `public/` and be read with `staticFile()`.
- To use an installed Chrome, pass `--browser-executable=/path/to/chrome-headless-shell`.
