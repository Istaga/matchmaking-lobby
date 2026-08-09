# matchmaking-lobby

A live presence UI for web apps: a dot-matrix world map, a player roster, and a
big "N online" counter. The look is inspired by the matchmaking screens of
2000s console shooters.

It is a **presentation layer only**. You give it people; it draws them. It does
not fetch, poll, or store anything, so it drops into any stack — Firebase,
Postgres, a websocket, or a static JSON file.

```
┌──────────────────────────────────────┐  ┌──────────────────────┐
│ MATCHMAKING LOBBY                    │  │      4 PLAYERS [4 max]│
│ NETWORK: OPEN PARTY                  │  │ ▮ 2  Venic         50 │
│ ▰▰▰▰▰▰▰▰░░░░░ START MATCHMAKING      │  │ ▮ 4  Fancy Nio     50 │
│                                      │  │ ▮ 1  o D LuSioN o  50 │
│   · ·▪▪▪▪·   ·▪▪▪▪▪▪·  ·▪▪▪·         │  │ ▮ 3  KillerBseige  50 │
│  ·▪▪▪●▪▪·  ·▪▪●▪▪▪▪▪●▪▪▪▪▪·          │  └──────────────────────┘
│                                      │
│ 1,607,296 PLAYERS ONLINE             │
│ ● SETTINGS  Ⓐ SELECT  Ⓑ LEAVE        │
└──────────────────────────────────────┘
```

## Why

"Who else is here right now" is one of the cheapest trust signals a product has,
and most SaaS apps render it as a grey number in a footer. This gives it a
screen.

## Install

```sh
npm install matchmaking-lobby
```

React 18 or 19 is a peer dependency. Nothing else is.

## Use

```tsx
import { MatchmakingLobby } from "matchmaking-lobby";
import "matchmaking-lobby/styles.css";

export function LivePage({ presences, total }) {
  return (
    <MatchmakingLobby
      title="Study Lobby"
      meta={["Network: open", "Playlist: CFA Level 2"]}
      status={{ label: "Matchmaking", progress: 0.4 }}
      message={<>Next session starts in 3 minutes.</>}
      presences={presences}
      total={total}
      counterLabel="Members online"
      hints={[
        { key: "A", label: "Join", tone: "green", onSelect: startSession },
        { key: "B", label: "Leave", tone: "red" },
      ]}
    />
  );
}
```

`presences` is the only data the map needs:

```ts
type LobbyPresence = {
  id: string;      // opaque — never an email or a raw user id
  lat: number;
  lng: number;
  count?: number;  // one marker can stand for many people
  self?: boolean;  // draws the viewer's own marker in the accent colour
  label?: string;  // tooltip, e.g. "Tokyo"
};
```

Markers that land on the same grid cell merge into one, and the radius grows
with the count, so 40 000 people render as fast as 40.

## Components

Use the whole screen, or take the parts:

| Component | What it draws |
| --- | --- |
| `MatchmakingLobby` | The full screen: panel, map, counter, roster, hints |
| `PresenceMap` | The dot-matrix world map with glowing markers |
| `PlayerRoster` | The party list with slots, scores, and voice bars |
| `OnlineCounter` | The animated "N online" readout |
| `LobbyPanel` | The frame: title, meta lines, status bar, message, footer |
| `ButtonHints` | The footer chips |

## Where do the coordinates come from?

The privacy-preserving answer is the browser's own timezone. It needs no IP
lookup, no geolocation permission, and no consent banner, and it resolves only
to a region of a country.

```ts
import { getBrowserTimezone, timezoneToLocation } from "matchmaking-lobby/geo";

const location = timezoneToLocation(getBrowserTimezone());
// { lat: 35.65, lng: 139.74, country: "JP", zone: "Asia/Tokyo" }
```

The table covers all 312 IANA zones plus 237 legacy aliases, and it is generated
from the IANA tz database at build time. Send the zone name to your server, map
it there, and you never store a coordinate that points at a person.

## Theming

Every colour is a custom property. Three presets ship with the library:

```tsx
<MatchmakingLobby theme="night" />  {/* default: deep blue, amber accent */}
<MatchmakingLobby theme="amber" />
<MatchmakingLobby theme="mono" />   {/* terminal green */}
```

Override any of them per app:

```css
.ml-lobby {
  --ml-accent: #7c5cff;
  --ml-marker: #b9a7ff;
  --ml-panel: rgba(18, 14, 38, 0.75);
  --ml-font: "Inter", system-ui, sans-serif;
}
```

The full variable list is at the top of `src/styles.css`.

## Accessibility

- The map is one `<svg role="img">` with a live description of the count.
- The counter animates for sighted users and exposes the exact value to screen
  readers.
- Every animation stops under `prefers-reduced-motion: reduce`.
- The status bar reports as a `progressbar` when it has a `progress` value.

## Performance

The land mask is generated at build time into a 1.8 KB run-length encoded
string, decoded once, and drawn as a **single** SVG path. There is no map tile
request, no GeoJSON parse, and no canvas. The whole bundle is ~22 KB before
compression.

## Bonus: make it your macOS wallpaper

`scripts/wallpaper.sh` renders any lobby page to a PNG and sets it as the
desktop picture. macOS shows the desktop picture on the lock screen, so your
lock screen becomes your live user map.

```sh
./scripts/wallpaper.sh https://your-app.com/map 3456 2234
```

`scripts/wallpaper-launchd.md` has a launchd agent that refreshes it every 20
minutes.

## Development

```sh
bun install
bun run generate   # rebuild the land mask and the timezone table
bun run build
bun run demo
```

`bun run generate` reads `data/land-110m.json` (Natural Earth 110m land, public
domain, via world-atlas) and `data/zone1970.tab` + `data/backward` (IANA tz
database, public domain).

## Credit

The layout is a homage to the matchmaking lobbies of 2000s console shooters —
the composition, not the assets. No game artwork, fonts, or trademarks are used
or reproduced here; every mark in this library is drawn from primitives.

## License

MIT
