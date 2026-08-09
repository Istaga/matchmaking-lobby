# Keep the wallpaper live

`scripts/wallpaper.sh` renders a lobby page and sets it as the macOS desktop
picture. macOS shows the desktop picture on the lock screen, so the lock screen
follows it. There is no supported way to give the lock screen a live web view —
a periodic still is the way to do this.

Run it every 20 minutes with launchd.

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

## Notes

- Pass your display's pixel width and height as arguments 2 and 3.
- The script renders at 2x by default, so the lobby fills a retina display. Pass
  `1` as the fourth argument for a smaller lobby on a large desktop.
- Images are written to `~/Pictures/matchmaking-lobby/`. Two file names
  alternate, because macOS caches the desktop picture by path.
- To go back to your own picture: System Settings → Wallpaper.
