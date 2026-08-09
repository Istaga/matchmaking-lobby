#!/bin/bash
#
# Renders a lobby page to a PNG and sets it as the macOS desktop picture.
# macOS shows the desktop picture on the lock screen, so this changes both.
#
# Each run renders the next view in the rotation, so a launchd job on a five
# minute interval cycles the lock screen through the views and keeps every one
# of them current. The rotation is done here rather than with the macOS
# "change picture every N minutes" setting, because that setting is scripted
# through System Events, which recent macOS releases apply unreliably.
#
# Usage:
#   ./scripts/wallpaper.sh [url] [width] [height] [scale]
#
# Example:
#   ./scripts/wallpaper.sh https://exclam.ai/map 3456 2234
#
# Environment:
#   LOBBY_VIEWS   space separated views to cycle. Default "live day month year".
#                 Each becomes ?window=<view> on the URL.
#   LOBBY_VIEW    render only this view and do not rotate.
#   LOBBY_API     API origin used for the pre-render health check.
#                 Default https://api.exclam.ai.
#   LOBBY_SKIP_HEALTHCHECK=1  render even when the API has no data.
#
# The scope can also be pinned from a file, which is how the SwiftBar plugin
# drives it: write a view name into ~/Pictures/matchmaking-lobby/.scope to pin
# it, or the word "rotate" to go back to cycling.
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

# Pick the view for this run. An explicit variable wins, then the pinned scope
# file, then the rotation.
PINNED=""
if [ -f "${OUT_DIR}/.scope" ]; then
  PINNED="$(tr -d '[:space:]' < "${OUT_DIR}/.scope")"
  [ "$PINNED" = "rotate" ] && PINNED=""
fi

if [ -n "${LOBBY_VIEW:-}" ]; then
  VIEW="$LOBBY_VIEW"
elif [ -n "$PINNED" ]; then
  VIEW="$PINNED"
else
  read -r -a VIEWS <<< "${LOBBY_VIEWS:-live day month year}"
  STATE_FILE="${OUT_DIR}/.view-index"
  INDEX="$(cat "$STATE_FILE" 2>/dev/null || echo 0)"
  case "$INDEX" in
    ''|*[!0-9]*) INDEX=0 ;;
  esac
  VIEW="${VIEWS[$(( INDEX % ${#VIEWS[@]} ))]}"
  echo $(( (INDEX + 1) % ${#VIEWS[@]} )) > "$STATE_FILE"
fi

# Health check. A scheduled job must never paint an error screen over a good
# wallpaper, so a page with no data to show is skipped and the current picture
# is left alone. This is also what lets the timer be installed before the API
# exists: it does nothing until there is something to draw.
if [ "${LOBBY_SKIP_HEALTHCHECK:-0}" != "1" ]; then
  API="${LOBBY_API:-https://api.exclam.ai}"
  SNAPSHOT="$(curl -fsS -m 10 "${API}/api/presence/map?window=${VIEW}" 2>/dev/null || echo "")"
  TOTAL="$(printf '%s' "$SNAPSHOT" | sed -n 's/.*"total"[[:space:]]*:[[:space:]]*\([0-9][0-9]*\).*/\1/p')"
  if [ -z "$TOTAL" ]; then
    echo "skipped: ${API} returned no snapshot for '${VIEW}' — wallpaper unchanged"
    exit 0
  fi
  if [ "$TOTAL" = "0" ]; then
    echo "skipped: nobody in the '${VIEW}' window — wallpaper unchanged"
    exit 0
  fi
fi

# Append the view to the URL, keeping any query string the caller passed.
case "$URL" in
  *\?*) TARGET_URL="${URL}&window=${VIEW}" ;;
  *) TARGET_URL="${URL}?window=${VIEW}" ;;
esac

# macOS caches the desktop picture by path, so a new file name each run is the
# only reliable way to make the change appear. Two names alternate, which keeps
# the directory small.
LAST_FILE="${OUT_DIR}/.last"
LAST="$(cat "$LAST_FILE" 2>/dev/null || echo 2)"
NEXT=$(( LAST == 1 ? 2 : 1 ))
TARGET="${OUT_DIR}/lobby-${NEXT}.png"

# The page needs its data before the shot. 8 seconds covers the first fetch.
"$CHROME" \
  --headless \
  --disable-gpu \
  --hide-scrollbars \
  --virtual-time-budget=8000 \
  --window-size="$(( WIDTH / SCALE )),$(( HEIGHT / SCALE ))" \
  --force-device-scale-factor="${SCALE}" \
  --screenshot="$TARGET" \
  "$TARGET_URL" >/dev/null 2>&1

if [ ! -s "$TARGET" ]; then
  echo "error: the screenshot is empty — is ${TARGET_URL} reachable?" >&2
  exit 1
fi

osascript -e "tell application \"System Events\" to tell every desktop to set picture to \"${TARGET}\""
echo "$NEXT" > "$LAST_FILE"

echo "wallpaper set: ${VIEW} → ${TARGET}"
