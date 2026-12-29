#!/usr/bin/env bash
# Render a HyperFrames composition into the Remotion project as B-roll.
#   hf_clip.sh <composition_dir> <remotion_project> <clip_name>
# Then use  file: "broll/<clip_name>.mp4"  in src/shots.ts. The reel plays B-roll muted.
set -euo pipefail
DIR="${1:?composition dir}"; REEL="${2:?remotion project}"; NAME="${3:?clip name}"
mkdir -p "$REEL/public/broll"
OUT="$(cd "$REEL/public/broll" && pwd)/$NAME.mp4"
export HYPERFRAMES_SKIP_SKILLS=1
npx --yes hyperframes@0.10.81 render "$DIR" -o "$OUT"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$OUT"
