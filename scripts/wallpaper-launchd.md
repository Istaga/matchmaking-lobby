# Keep the wallpaper live

## What macOS allows

| Surface | Can it show a live web page? |
| --- | --- |
| Desktop wallpaper | Yes, with a helper app such as Plash |
| Lock screen | No. macOS renders a still image there |
| Screen saver | Yes, but only from a signed `.saver` bundle |

The lock screen background is a still image by design. Apple exposes no API for a
live view there. The two ways to get close:

1. **Refresh the still often.** Set `StartInterval` to `60` below. The lock screen
   then shows a map that is at most one minute old.
2. **Live desktop wallpaper.** `brew install --cask plash`, then point Plash at
   your page. The desktop animates while you use the Mac. The lock screen still
   shows a still.

## Refresh the still with launchd

Run it every 20 minutes, or every 60 seconds for a near-live lock screen.

1. Save the file below as
   `~/Library/LaunchAgents/com.matchmakinglobby.wallpaper.plist`. Replace
   `/PATH/TO` with the path to your clone, and the URL with your own page.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>Label</key>
    <string>com.matchmakinglobby.wallpaper</string>
    <key>ProgramArguments</key>
    <array>
      <string>/bin/bash</string>
      <string>/PATH/TO/matchmaking-lobby/scripts/wallpaper.sh</string>
      <string>https://exclam.ai/map</string>
      <string>3456</string>
      <string>2234</string>
    </array>
    <key>StartInterval</key>
    <integer>1200</integer>
    <key>RunAtLoad</key>
    <true/>
    <key>StandardErrorPath</key>
    <string>/tmp/matchmaking-lobby-wallpaper.err</string>
  </dict>
</plist>
```

2. Load it:

```sh
launchctl load ~/Library/LaunchAgents/com.matchmakinglobby.wallpaper.plist
```

3. Stop it:

```sh
launchctl unload ~/Library/LaunchAgents/com.matchmakinglobby.wallpaper.plist
```

## Safe to install early

The script health-checks the API before it renders. If the API is unreachable, or the
window is empty, it leaves your current wallpaper alone and exits 0. So the agent can be
installed before the endpoint exists: it does nothing until there is something to draw,
then starts working on its own.

## Notes

- Pass your display's pixel width and height as arguments 2 and 3.
- The script renders at 2x by default, so the lobby fills a retina display. Pass
  `1` as the fourth argument for a smaller lobby on a large desktop.
- Images are written to `~/Pictures/matchmaking-lobby/`. Two file names
  alternate, because macOS caches the desktop picture by path.
- To go back to your own picture: System Settings → Wallpaper.
- A 60 second interval costs one headless Chrome render per minute. Measure it
  before you leave it running on battery.
