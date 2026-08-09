#!/bin/bash
#
# SwiftBar plugin for matchmaking-lobby.
#
# It shows the current member count in the menu bar and lets you pick the scope
# of the map. Picking a scope pins it, re-renders the wallpaper, and refreshes
# the menu bar.
#
# Install:
#   1. brew install --cask swiftbar
#   2. Point SwiftBar at a plugin folder.
#   3. Copy this file there, keeping the ".5m." in the name — that is the
#      refresh interval SwiftBar reads from the file name.
#   4. chmod +x lobby.5m.sh
#   5. Edit LOBBY_SITE and LOBBY_REPO below.
#
# <bitbar.title>Study Lobby</bitbar.title>
# <bitbar.author>matchmaking-lobby</bitbar.author>
# <bitbar.desc>Member count and map scope for a presence lobby page.</bitbar.desc>
# <bitbar.dependencies>bash</bitbar.dependencies>

export PATH="/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin:${PATH}"

# --- settings ---------------------------------------------------------------
LOBBY_SITE="${LOBBY_SITE:-https://exclam.ai}"
LOBBY_API="${LOBBY_API:-https://api.exclam.ai}"
LOBBY_REPO="${LOBBY_REPO:-${HOME}/exclam/codex-exclam/matchmaking-lobby}"
LOBBY_WIDTH="${LOBBY_WIDTH:-3456}"
LOBBY_HEIGHT="${LOBBY_HEIGHT:-2234}"
# ----------------------------------------------------------------------------

STATE_DIR="${HOME}/Pictures/matchmaking-lobby"
SCOPE_FILE="${STATE_DIR}/.scope"
# SwiftBar passes an absolute path, but resolve it anyway so a manual run works.
SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
mkdir -p "$STATE_DIR"

VIEWS=(live day month year)
LABELS=("Online now" "Today" "This month" "This year")

# A click re-enters this script with an argument.
case "${1:-}" in
  set)
    echo "${2}" > "$SCOPE_FILE"
    [ "${2}" = "rotate" ] || LOBBY_VIEW="${2}" \
      "${LOBBY_REPO}/scripts/wallpaper.sh" "${LOBBY_SITE}/map" "$LOBBY_WIDTH" "$LOBBY_HEIGHT" >/dev/null 2>&1
    exit 0
    ;;
  render)
    "${LOBBY_REPO}/scripts/wallpaper.sh" "${LOBBY_SITE}/map" "$LOBBY_WIDTH" "$LOBBY_HEIGHT" >/dev/null 2>&1
    exit 0
    ;;
esac

SCOPE="rotate"
if [ -f "$SCOPE_FILE" ]; then
  SCOPE="$(tr -d '[:space:]' < "$SCOPE_FILE")"
  [ -n "$SCOPE" ] || SCOPE="rotate"
fi
QUERY_SCOPE="$SCOPE"
[ "$SCOPE" = "rotate" ] && QUERY_SCOPE="month"

# Read the count. A failure shows a dash rather than a stack trace.
RESPONSE="$(curl -fsS -m 8 "${LOBBY_API}/api/presence/map?window=${QUERY_SCOPE}" 2>/dev/null || echo "")"
if [ -n "$RESPONSE" ]; then
  TOTAL="$(printf '%s' "$RESPONSE" | sed -n 's/.*"total"[[:space:]]*:[[:space:]]*\([0-9]*\).*/\1/p')"
  # Tolerates pretty-printed JSON as well as the compact form.
  TOP="$(printf '%s' "$RESPONSE" | sed -n 's/.*"countries"[[:space:]]*:[[:space:]]*\[[[:space:]]*{[[:space:]]*"country"[[:space:]]*:[[:space:]]*"\([A-Z][A-Z]\)"[[:space:]]*,[[:space:]]*"count"[[:space:]]*:[[:space:]]*\([0-9]*\).*/\1 \2/p')"
else
  TOTAL=""
  TOP=""
fi
[ -n "$TOTAL" ] || TOTAL="—"

# Menu bar line.
echo "◍ ${TOTAL}"
echo "---"

CURRENT_LABEL="Rotating"
for i in "${!VIEWS[@]}"; do
  [ "${VIEWS[$i]}" = "$SCOPE" ] && CURRENT_LABEL="${LABELS[$i]}"
done
echo "Scope: ${CURRENT_LABEL} | color=#8899bb"
[ -n "$TOP" ] && echo "Busiest region: ${TOP% *} (${TOP#* }) | color=#8899bb"
echo "---"

for i in "${!VIEWS[@]}"; do
  MARK=""
  [ "${VIEWS[$i]}" = "$SCOPE" ] && MARK="✓ "
  echo "${MARK}${LABELS[$i]} | bash=\"${SELF}\" param1=set param2=${VIEWS[$i]} terminal=false refresh=true"
done
MARK=""
[ "$SCOPE" = "rotate" ] && MARK="✓ "
echo "${MARK}Rotate every run | bash=\"${SELF}\" param1=set param2=rotate terminal=false refresh=true"

echo "---"
echo "Set wallpaper now | bash=\"${SELF}\" param1=render terminal=false refresh=true"
echo "Open the map | href=${LOBBY_SITE}/map?window=${QUERY_SCOPE}"
echo "Refresh | refresh=true"
