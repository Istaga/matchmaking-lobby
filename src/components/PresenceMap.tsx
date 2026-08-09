import { useId, useMemo } from "react";
import { MAP_COLS, MAP_ROWS, buildLandPath, projectToGrid, snapToCell } from "../landMask";
import type { LobbyPresence } from "../types";

export interface PresenceMapProps {
  /** People to place on the map. */
  presences?: LobbyPresence[];
  /** Draws the slow sweep across the map. Ignored when the user asks for reduced motion. */
  sweep?: boolean;
  /** Multiplies every marker radius. Below 1 for a finer map, above 1 for a bolder one. */
  markerScale?: number;
  /** Extra class on the root element. */
  className?: string;
  /** Accessible description of the map. */
  ariaLabel?: string;
}

interface Marker {
  key: string;
  x: number;
  y: number;
  count: number;
  self: boolean;
  label?: string;
}

/** Groups presences that land on the same grid cell into one marker. */
function buildMarkers(presences: LobbyPresence[]): Marker[] {
  const byCell = new Map<string, Marker>();
  for (const presence of presences) {
    const cell = snapToCell(projectToGrid(presence.lat, presence.lng));
    const key = `${cell.x}:${cell.y}`;
    const existing = byCell.get(key);
    const count = presence.count ?? 1;
    if (existing) {
      existing.count += count;
      existing.self = existing.self || Boolean(presence.self);
      if (!existing.label && presence.label) existing.label = presence.label;
    } else {
      byCell.set(key, {
        key,
        x: cell.x,
        y: cell.y,
        count,
        self: Boolean(presence.self),
        label: presence.label,
      });
    }
  }
  // Draw the busiest cells last so they sit on top.
  return [...byCell.values()].sort((a, b) => a.count - b.count);
}

/**
 * Marker radius grows with the number of people, slowly. The dots stay small
 * on purpose: a busy map should read as a scatter of points, not as blobs.
 */
function markerRadius(count: number, scale: number): number {
  return Math.min(1.3, 0.42 + Math.log2(count + 1) * 0.18) * scale;
}

/**
 * A dot-matrix world map with a glowing marker per populated cell.
 * The land mask is generated at build time, so this renders offline.
 */
export function PresenceMap({
  presences = [],
  sweep = true,
  markerScale = 1,
  className,
  ariaLabel,
}: PresenceMapProps) {
  const landPath = useMemo(() => buildLandPath(), []);
  const markers = useMemo(() => buildMarkers(presences), [presences]);
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9-]/g, "");

  const total = markers.reduce((sum, marker) => sum + marker.count, 0);
  const label = ariaLabel ?? `World map with ${total} ${total === 1 ? "person" : "people"} online`;

  return (
    <div className={["ml-map", className].filter(Boolean).join(" ")}>
      <svg
        className="ml-map__svg"
        viewBox={`0 0 ${MAP_COLS} ${MAP_ROWS}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={label}
      >
        <defs>
          <radialGradient id={`${id}-glow`}>
            <stop offset="0%" stopColor="var(--ml-marker)" stopOpacity="0.85" />
            <stop offset="55%" stopColor="var(--ml-marker)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--ml-marker)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-glow-self`}>
            <stop offset="0%" stopColor="var(--ml-accent)" stopOpacity="0.9" />
            <stop offset="55%" stopColor="var(--ml-accent)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--ml-accent)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--ml-sweep)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--ml-sweep)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--ml-sweep)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path className="ml-map__land" d={landPath} />

        {sweep ? (
          <rect
            className="ml-map__sweep"
            x={-MAP_COLS * 0.25}
            y={0}
            width={MAP_COLS * 0.25}
            height={MAP_ROWS}
            fill={`url(#${id}-sweep)`}
          />
        ) : null}

        {markers.map((marker) => {
          const radius = markerRadius(marker.count, markerScale);
          return (
            <g key={marker.key} className={marker.self ? "ml-map__marker ml-map__marker--self" : "ml-map__marker"}>
              <circle
                cx={marker.x}
                cy={marker.y}
                r={radius * 2.4}
                fill={`url(#${id}-${marker.self ? "glow-self" : "glow"})`}
              />
              <circle className="ml-map__marker-core" cx={marker.x} cy={marker.y} r={radius} />
              {marker.label ? <title>{`${marker.label} — ${marker.count}`}</title> : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
