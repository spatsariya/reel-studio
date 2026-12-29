#!/usr/bin/env bash
# Copy the skill into your Claude Code skills folder.
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)/reel-studio"
DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$DEST"
if [ -e "$DEST/reel-studio" ]; then
  printf "%s/reel-studio already exists. Replace it? [y/N] " "$DEST"
  read -r ans
  case "$ans" in y|Y) rm -rf "$DEST/reel-studio" ;; *) echo "Nothing changed."; exit 0 ;; esac
fi
cp -R "$SRC" "$DEST/reel-studio"
echo "Installed to $DEST/reel-studio"
echo "Next: bash $DEST/reel-studio/scripts/setup.sh, then restart Claude Code and type /reel-studio"
