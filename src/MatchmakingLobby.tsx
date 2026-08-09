import type { ReactNode } from "react";
import { ButtonHints } from "./components/ButtonHints";
import { LobbyPanel, type LobbyStatus } from "./components/LobbyPanel";
import { OnlineCounter } from "./components/OnlineCounter";
import { PlayerRoster } from "./components/PlayerRoster";
import { PresenceMap } from "./components/PresenceMap";
import type { LobbyHint, LobbyPlayer, LobbyPresence, LobbyTheme } from "./types";

export interface MatchmakingLobbyProps {
  /** The big heading. */
  title: string;
  /** Small lines under the heading. */
  meta?: ReactNode[];
  /** The highlighted status bar. */
  status?: LobbyStatus;
  /** The block under the status bar. */
  message?: ReactNode;
  /** People to place on the map. */
  presences?: LobbyPresence[];
  /** The number in the counter under the map. Defaults to the sum of the presences. */
  total?: number;
  /** Text after the counter number. */
  counterLabel?: string;
  /** Rows for the roster panel. Omit the roster by leaving this out. */
  players?: LobbyPlayer[];
  /** Title of the roster panel. */
  rosterTitle?: string;
  /** Shows "[N max]" and pads the roster with open slots. */
  maxSlots?: number;
  /** The footer chips. */
  hints?: LobbyHint[];
  /** Colour preset. Default "night". */
  theme?: LobbyTheme;
  /** Draws the sweep across the map. Default true. */
  sweep?: boolean;
  /** Multiplies every marker radius. Below 1 for a finer map. */
  markerScale?: number;
  /** Extra node below the counter, inside the panel. */
  children?: ReactNode;
  className?: string;
}

/**
 * The full lobby screen: panel on the left, roster on the right, dot-matrix
 * world map in the middle of the panel.
 *
 * The component holds no data logic. Give it presences and players; it draws them.
 */
export function MatchmakingLobby({
  title,
  meta,
  status,
  message,
  presences = [],
  total,
  counterLabel = "Online",
  players,
  rosterTitle,
  maxSlots,
  hints,
  theme = "night",
  sweep = true,
  markerScale = 1,
  children,
  className,
}: MatchmakingLobbyProps) {
  const counterValue = total ?? presences.reduce((sum, presence) => sum + (presence.count ?? 1), 0);

  return (
    <div className={["ml-lobby", className].filter(Boolean).join(" ")} data-ml-theme={theme}>
      <div className="ml-lobby__grid">
        <LobbyPanel
          title={title}
          meta={meta}
          status={status}
          message={message}
          footer={hints && hints.length > 0 ? <ButtonHints hints={hints} /> : undefined}
        >
          <PresenceMap presences={presences} sweep={sweep} markerScale={markerScale} />
          <OnlineCounter value={counterValue} label={counterLabel} />
          {children}
        </LobbyPanel>

        {players ? <PlayerRoster players={players} title={rosterTitle} maxSlots={maxSlots} /> : null}
      </div>
    </div>
  );
}
