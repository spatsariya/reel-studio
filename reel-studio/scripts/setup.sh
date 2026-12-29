#!/usr/bin/env bash
# Check the tools Reel Studio needs and install its Python packages.
set -u
bad=0
need() { command -v "$1" >/dev/null 2>&1 && echo "ok       $1" || { echo "missing  $1  ($2)"; bad=1; }; }
need node "https://nodejs.org, version 22.19 or newer"
need npm "comes with Node"
need python3 "version 3.10 or newer"
need ffmpeg "brew install ffmpeg, or apt install ffmpeg"
need ffprobe "comes with ffmpeg"
if command -v node >/dev/null && [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  echo "node is older than 22; HyperFrames needs 22"; bad=1
fi
[ "$bad" = 0 ] || exit 1
python3 -c "import kokoro_onnx, soundfile, scipy, numpy" 2>/dev/null && { echo "ok       python packages"; exit 0; }
echo "installing python packages"
python3 -m pip install kokoro-onnx soundfile scipy numpy || {
  echo "If pip says the environment is externally managed, make a venv first:"
  echo "  python3 -m venv .venv && . .venv/bin/activate && bash $0"
  exit 1
}
