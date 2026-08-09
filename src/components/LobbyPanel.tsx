import type { ReactNode } from "react";

export interface LobbyStatus {
  /** Text inside the highlighted bar, e.g. "START MATCHMAKING". */
  label: string;
  /** Fill from 0 to 1. Use it for a countdown or a search progress. */
  progress?: number;
  /** Pulses the bar. Default true. */
  active?: boolean;
}

export interface LobbyPanelProps {
  /** The big heading, e.g. "MATCHMAKING LOBBY". */
  title: string;
  /** Small lines under the heading, e.g. "NETWORK: OPEN PARTY". */
  meta?: ReactNode[];
  /** The highlighted status bar. */
  status?: LobbyStatus;
  /** The block under the status bar. */
  message?: ReactNode;
  /** The panel body. The map and the counter go here. */
  children?: ReactNode;
  /** The footer, normally a ButtonHints bar. */
  footer?: ReactNode;
  className?: string;
}

/** The left panel: heading, meta lines, status bar, message, body, footer. */
export function LobbyPanel({ title, meta, status, message, children, footer, className }: LobbyPanelProps) {
  const progress = status?.progress;
  const hasProgress = typeof progress === "number";

  return (
    <section className={["ml-panel", className].filter(Boolean).join(" ")}>
      <h1 className="ml-panel__title">{title}</h1>

      {meta && meta.length > 0 ? (
        <ul className="ml-panel__meta">
          {meta.map((line, index) => (
            <li key={index} className="ml-panel__meta-line">
              {line}
            </li>
          ))}
        </ul>
      ) : null}

      {status ? (
        <div
          className={status.active === false ? "ml-panel__status" : "ml-panel__status ml-panel__status--active"}
          role={hasProgress ? "progressbar" : undefined}
          aria-valuenow={hasProgress ? Math.round(progress * 100) : undefined}
          aria-valuemin={hasProgress ? 0 : undefined}
          aria-valuemax={hasProgress ? 100 : undefined}
        >
          <span
            className="ml-panel__status-fill"
            style={{ width: `${Math.max(0, Math.min(1, progress ?? 1)) * 100}%` }}
            aria-hidden="true"
          />
          <span className="ml-panel__status-label">{status.label}</span>
        </div>
      ) : null}

      {message ? <div className="ml-panel__message">{message}</div> : null}

      <div className="ml-panel__body">{children}</div>

      {footer ? <div className="ml-panel__footer">{footer}</div> : null}
    </section>
  );
}
