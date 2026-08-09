import type { LobbyPlayer } from "../types";

export interface PlayerRosterProps {
  /** Rows to show, in display order. */
  players: LobbyPlayer[];
  /** Header title. Defaults to "N Players". */
  title?: string;
  /** Shows "[N max]" next to the title and pads the list with empty slots. */
  maxSlots?: number;
  /** Text for an empty roster. */
  emptyLabel?: string;
  className?: string;
}

/** Three animated bars that mark a speaking player. */
function VoiceIndicator({ active }: { active: boolean }) {
  return (
    <span className={active ? "ml-voice ml-voice--active" : "ml-voice"} aria-hidden="true">
      <span className="ml-voice__bar" />
      <span className="ml-voice__bar" />
      <span className="ml-voice__bar" />
    </span>
  );
}

/** The party list on the right of the lobby. */
export function PlayerRoster({ players, title, maxSlots, emptyLabel = "No one here yet", className }: PlayerRosterProps) {
  const heading = title ?? `${players.length} ${players.length === 1 ? "Player" : "Players"}`;
  const emptySlots = maxSlots ? Math.max(0, maxSlots - players.length) : 0;

  return (
    <section className={["ml-roster", className].filter(Boolean).join(" ")}>
      <header className="ml-roster__header">
        <h2 className="ml-roster__title">{heading}</h2>
        {maxSlots ? <span className="ml-roster__max">{`[${maxSlots} max]`}</span> : null}
      </header>

      <ul className="ml-roster__list">
        {players.length === 0 && emptySlots === 0 ? <li className="ml-roster__empty">{emptyLabel}</li> : null}

        {players.map((player) => (
          <li key={player.id} className={player.self ? "ml-roster__row ml-roster__row--self" : "ml-roster__row"}>
            <VoiceIndicator active={Boolean(player.speaking)} />
            {player.rank !== undefined ? <span className="ml-roster__rank">{player.rank}</span> : null}
            <span className="ml-roster__name">{player.name}</span>
            {player.score !== undefined ? <span className="ml-roster__score">{player.score}</span> : null}
            {player.badge ? <span className="ml-roster__badge">{player.badge}</span> : null}
          </li>
        ))}

        {Array.from({ length: emptySlots }, (_, index) => (
          <li key={`empty-${index}`} className="ml-roster__row ml-roster__row--open">
            <span className="ml-roster__name ml-roster__name--open">Open slot</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
