# Podcast edit: raw takes to a finished vertical clip

For raw one or two speaker footage. The order is: prep, transcribe, choose takes, cut list, build, stills, render.

1. **Prep.** Keep 1.5 times the output size so punch-ins stay sharp:
   `ffmpeg -i src.mp4 -vf "scale=1620:2880,fps=30" -an -c:v libx264 -crf 18 -pix_fmt yuv420p public/source/speaker.mp4`
   (for a 9:16 source). Bring the audio to -14 LUFS with a two-pass `loudnorm`.
2. **Transcribe** with faster-whisper `small.en`, `vad_filter=True`, `condition_on_previous_text=False`.
   Save `out/segments_small.json` as `[{ "words": [{ "w", "s", "e" }] }]` in seconds.
3. **Choose takes.** Repeated lines are takes; the last complete one is usually best. Cut direction
   ("say that again"). Ask for the script if there is one.
4. **Write the cut list,** `src/edl.json`: `{ "segments": [{ "in", "out", "framing", "speaker", "rate"? }] }` in source
   seconds. Start 0.12s before the first word and end 0.18s after the last. Cut inside silence.
5. **Captions.** `python3 $SKILL/scripts/build_edit_captions.py` remaps words from source time to the edit.
6. **Build.** Play each segment with `<OffthreadVideo trimBefore trimAfter playbackRate>` inside a `Sequence`, and
   its audio the same way with 2-frame fades at real cuts only. Divide every duration by `rate`.
7. **Frame.** Eyes about 20% from the top on tight shots. Never cut between two identical framings: go wide,
   punch in to about 2x, then split. Add a slow push of 0.08 to 0.15 so shots stay alive.
8. **Stills** of each framing, then render.

## Review page

Copy `scripts/review_server.mjs` into the project, save the cut as `out/reel_current.mp4` and run
`node review_server.mjs`. At http://localhost:3444 the user leaves timestamped notes, saved to
`out/review_comments.json`. Apply them in one pass, then clear the file. It is only reachable from the
same computer.
