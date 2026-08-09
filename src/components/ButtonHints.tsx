import type { LobbyHint } from "../types";

export interface ButtonHintsProps {
  hints: LobbyHint[];
  className?: string;
}

/** The footer bar of "press X to do Y" chips. */
export function ButtonHints({ hints, className }: ButtonHintsProps) {
  return (
    <nav className={["ml-hints", className].filter(Boolean).join(" ")}>
      {hints.map((hint) => {
        const content = (
          <>
            <span className={`ml-hints__key ml-hints__key--${hint.tone ?? "neutral"}`} aria-hidden="true">
              {hint.key}
            </span>
            <span className="ml-hints__label">{hint.label}</span>
          </>
        );
        return hint.onSelect ? (
          <button key={`${hint.key}-${hint.label}`} type="button" className="ml-hints__item" onClick={hint.onSelect}>
            {content}
          </button>
        ) : (
          <span key={`${hint.key}-${hint.label}`} className="ml-hints__item">
            {content}
          </span>
        );
      })}
    </nav>
  );
}
