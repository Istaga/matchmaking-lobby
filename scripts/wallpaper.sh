#!/bin/bash
#
# Renders a lobby page to a PNG and sets it as the macOS desktop picture.
# macOS shows the desktop picture on the lock screen, so this changes both.
#
# Usage:
#   ./scripts/wallpaper.sh [url] [width] [height] [scale]
#
# Example:
#   ./scripts/wallpaper.sh https://exclam.ai/map 3456 2234
#
# Install it on a timer with scripts/wallpaper-launchd.md.

set -euo pipefail

URL="${1:-https://exclam.ai/map}"
WIDTH="${2:-3456}"
HEIGHT="${3:-2234}"
# The lobby is capped at 1180 CSS pixels wide. On a retina desktop it would sit
# small in the middle, so the page is rendered at 2x by default.
SCALE="${4:-2}"

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [ ! -x "$CHROME" ]; then
  CHROME="/Applications/Chromium.app/Contents/MacOS/Chromium"
fi
if [ ! -x "$CHROME" ]; then
  echo "error: Google Chrome or Chromium is required" >&2
  exit 1
fi

OUT_DIR="${HOME}/Pictures/matchmaking-lobby"
mkdir -p "$OUT_DIR"

# macOS caches the desktop picture by path, so a new file name each run is the
# only reliable way to make the change appear. Two names alternate, which keeps
# the directory small.
LAST_FILE="${OUT_DIR}/.last"
LAST="$(cat "$LAST_FILE" 2>/dev/null || echo 2)"
NEXT=$(( LAST == 1 ? 2 : 1 ))
TARGET="${OUT_DIR}/lobby-${NEXT}.png"

# The page needs its data before the shot. 6 seconds covers the first poll.
"$CHROME" \
  --headless \
  --disable-gpu \
  --hide-scrollbars \
  --virtual-time-budget=6000 \
  --window-size="$(( WIDTH / SCALE )),$(( HEIGHT / SCALE ))" \
  --force-device-scale-factor="${SCALE}" \
  --screenshot="$TARGET" \
  "$URL" >/dev/null 2>&1

if [ ! -s "$TARGET" ]; then
  echo "error: the screenshot is empty — is ${URL} reachable?" >&2
  exit 1
fi

osascript -e "tell application \"System Events\" to tell every desktop to set picture to \"${TARGET}\""
echo "$NEXT" > "$LAST_FILE"

echo "wallpaper set: ${TARGET}"
