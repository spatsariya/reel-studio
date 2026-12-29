# B-roll: when to cut away, and to what

| The line is | Show | Speaker visible |
|---|---|---|
| A hook, opinion or punchline | The speaker, full attention | Yes |
| A credibility claim | Real footage or proof of it | Yes |
| A definition | A card with the words | Yes, below it |
| A list of things | One image per item, cut on the noun | No |
| A number | The number and its chart, drawn as it is spoken | No |
| A software demo | A screen recording or an `app-demo` scene | Small or no |
| An abstract idea | A short HyperFrames scene that enacts it | No, 4s at most |
| The call to action | The speaker | Yes |

Cut in on the noun and back on the punchline. Do not stay in one mode for more than 10 to 15 seconds.
The audio runs straight through; only the picture changes.

## Sources, best first

1. **The user's own footage and photos.** Never fabricate a credibility beat.
2. **Real screens.** `node $SKILL/scripts/record_screen.mjs https://example.com out/page.mp4 --to 3000 --seconds 6`
   records a slow scroll of a public page.
3. **HyperFrames scenes** for anything abstract, made with `scripts/hf_clip.sh`. Give all scenes in one
   video the same palette, light and pace so they read as one film. Avoid literal metaphors.

## Styles to offer

When the look is open, pitch three that fit the script, one or two sentences each, and render a still of each:

- **Poster:** flat colour, huge type, hard cuts. Loud and fast.
- **Paper:** cut shapes, soft shadow, slow drift. Warm and handmade.
- **Night to dawn:** layered silhouettes, one light source that grows. Hopeful.
- **Blueprint:** line drawing that builds itself, one accent. Precise.
- **Studio:** one object, one colour, tight moves. Product-led.
