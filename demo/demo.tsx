import { createRoot } from "react-dom/client";
import { useEffect, useMemo, useState } from "react";
import { MatchmakingLobby } from "../src/index";
import { TIMEZONE_COORDINATES, timezoneToLocation } from "../src/geo/index";
import type { LobbyPresence } from "../src/types";

// Weighted sample of zones, so the demo map looks like a real user base
// instead of a uniform sprinkle.
const POPULAR_ZONES: [string, number][] = [
  ["America/New_York", 90],
  ["America/Chicago", 45],
  ["America/Los_Angeles", 60],
  ["America/Denver", 18],
  ["America/Toronto", 24],
  ["America/Mexico_City", 20],
  ["America/Sao_Paulo", 28],
  ["America/Bogota", 12],
  ["Europe/London", 55],
  ["Europe/Dublin", 10],
  ["Europe/Paris", 30],
  ["Europe/Berlin", 28],
  ["Europe/Madrid", 16],
  ["Europe/Warsaw", 14],
  ["Europe/Belgrade", 9],
  ["Europe/Istanbul", 14],
  ["Europe/Moscow", 12],
  ["Africa/Lagos", 18],
  ["Africa/Nairobi", 10],
  ["Africa/Johannesburg", 12],
  ["Africa/Cairo", 11],
  ["Asia/Dubai", 16],
  ["Asia/Karachi", 14],
  ["Asia/Kolkata", 70],
  ["Asia/Dhaka", 12],
  ["Asia/Bangkok", 12],
  ["Asia/Singapore", 16],
  ["Asia/Jakarta", 18],
  ["Asia/Manila", 20],
  ["Asia/Hong_Kong", 14],
  ["Asia/Shanghai", 22],
  ["Asia/Seoul", 16],
  ["Asia/Tokyo", 30],
  ["Australia/Sydney", 22],
  ["Australia/Perth", 8],
  ["Pacific/Auckland", 9],
];

function buildDemoPresences(seed: number): LobbyPresence[] {
  const presences: LobbyPresence[] = [];
  for (const [zone, weight] of POPULAR_ZONES) {
    const location = timezoneToLocation(zone);
    if (!location) continue;
    // Deterministic wobble so the demo animates between refreshes.
    const wobble = Math.abs(Math.sin(seed + zone.length)) * 0.5 + 0.75;
    presences.push({
      id: zone,
      lat: location.lat,
      lng: location.lng,
      count: Math.max(1, Math.round(weight * wobble)),
      label: zone.split("/")[1]?.replace(/_/g, " ") ?? zone,
    });
  }
  const here = timezoneToLocation(Intl.DateTimeFormat().resolvedOptions().timeZone);
  if (here) {
    presences.push({ id: "self", lat: here.lat, lng: here.lng, count: 1, self: true, label: "You" });
  }
  return presences;
}

function Demo() {
  const [seed, setSeed] = useState(1);
  const [countdown, setCountdown] = useState(9);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeed((value) => value + 1);
      setCountdown((value) => (value <= 1 ? 9 : value - 1));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const presences = useMemo(() => buildDemoPresences(seed), [seed]);
  const total = presences.reduce((sum, presence) => sum + (presence.count ?? 1), 0);

  return (
    <MatchmakingLobby
      title="Matchmaking Lobby"
      meta={[
        "Switch lobby",
        `Network: ${Object.keys(TIMEZONE_COORDINATES).length} regions [open party]`,
        "Playlist: Team Slayer",
      ]}
      status={{ label: "Start matchmaking", progress: (10 - countdown) / 9 }}
      message={
        <>
          Press <strong>A</strong> to cancel the countdown.
          <br />
          The game starts in {countdown} seconds.
        </>
      }
      presences={presences}
      total={total * 1732}
      counterLabel="Players online"
      players={[
        { id: "1", rank: 2, name: "Venic", score: 50, speaking: true },
        { id: "2", rank: 4, name: "Fancy Nio", score: 50 },
        { id: "3", rank: 1, name: "o D LuSioN o", score: 50, self: true },
        { id: "4", rank: 3, name: "KillerBseige", score: 50 },
      ]}
      maxSlots={4}
      hints={[
        { key: "●", label: "Settings", tone: "neutral" },
        { key: "A", label: "Select", tone: "green" },
        { key: "B", label: "Leave", tone: "red" },
        { key: "Y", label: "Friends", tone: "amber" },
      ]}
    />
  );
}

createRoot(document.getElementById("root")!).render(<Demo />);
