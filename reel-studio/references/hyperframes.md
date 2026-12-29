# HyperFrames

Each folder in `assets/hyperframes/` is a complete composition: `index.html`, fonts and `assets/mix.wav`.

```bash
cp -r $SKILL/assets/hyperframes/app-demo ./my-demo
npx hyperframes@0.10.81 preview my-demo             # live preview
npx hyperframes@0.10.81 lint my-demo
npx hyperframes@0.10.81 render my-demo -o out/demo.mp4
npx hyperframes@0.10.81 snapshot --help             # stills
```

A lint note that the scene has nested elements is expected here and does not affect the render.
GSAP loads from a CDN, so rendering needs a connection. To work offline, save `gsap.min.js` in
`assets/` and point the script tag at it.

| Folder | What drives it |
|---|---|
| `app-demo` | `TAP` is the moment of the tap; everything after it follows. Rebuild the screen with the user's real UI. |
| `explainer` | One function draws both curves, so the cancelling is true maths. Find the equivalent truth for a new topic. |
| `cinematic` | Layers move at different speeds; `words` holds the voice times. |
| `product-ad` | A CSS can with a scrolling label. For a real product, use a transparent PNG in its place. |

## Rules

- The root needs `data-composition-id="main"`, `data-duration`, `data-width`, `data-height`.
- One paused GSAP timeline, registered on `window.__timelines["main"]`.
- Everything moves on that timeline. No CSS animation, timers or `Math.random()`.
- Sound is an `<audio>` element with `data-start`, `data-duration` and `data-track-index`.
- To change the length, change every `data-duration` as well as the timeline.
- Keep fonts and media in `assets/` so the render never depends on another site.

## Using it inside a Remotion edit

HyperFrames scenes are the B-roll source for the `Reel` composition:

```bash
bash $SKILL/scripts/hf_clip.sh ./my-scene ./reel clip2     # writes reel/public/broll/clip2.mp4
```

Then set `file: "broll/clip2.mp4"` in `src/shots.ts`. Make it 0.5s longer than its window. Leave out the
`<audio>` element, since the reel plays B-roll muted.

HyperFrames reports usage by default. `npx hyperframes telemetry disable` turns that off.
