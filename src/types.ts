import type { ReactNode } from "react";

/** One person to place on the map. Coordinates are approximate on purpose. */
export interface LobbyPresence {
  /** Stable key. Use an opaque id — never an email or a raw user id. */
  id: string;
  /** Latitude in degrees, -90..90. */
  lat: number;
  /** Longitude in degrees, -180..180. */
  lng: number;
  /** How many people this marker stands for. Default 1. */
  count?: number;
  /** Marks the viewer's own marker, which gets the accent colour. */
  self?: boolean;
  /** Optional label for the marker tooltip, e.g. "Tokyo". */
  label?: string;
}

/** One row of the roster panel. */
export interface LobbyPlayer {
  /** Stable key. */
  id: string;
  /** Display name. Use a handle, not a real name, on public pages. */
  name: string;
  /** Small chip on the left of the row, e.g. a party slot number. */
  rank?: number | string;
  /** Value on the right of the row, e.g. a level or a streak. */
  score?: number | string;
  /** Small node after the score, e.g. an emblem or a badge. */
  badge?: ReactNode;
  /** Draws the row as the viewer's own row. */
  self?: boolean;
  /** Animates the voice indicator on the left. */
  speaking?: boolean;
}

/** One "press X to do Y" chip in the footer bar. */
export interface LobbyHint {
  /** The glyph inside the chip, e.g. "A". */
  key: string;
  /** The action next to the chip, e.g. "Select". */
  label: string;
  /** Chip colour. Defaults to a neutral chip. */
  tone?: "accent" | "green" | "red" | "blue" | "amber" | "neutral";
  /** Makes the whole hint clickable. */
  onSelect?: () => void;
}

export type LobbyTheme = "night" | "amber" | "mono";
