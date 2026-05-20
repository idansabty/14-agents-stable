import { Fragment } from "react";
import { PHASES } from "../constants/agents.js";

/**
 * Horizontal phase indicator under the header.
 */
export default function PhaseTracker({ activePhase }) {
  const activeIdx = PHASES.findIndex((p) => p.id === activePhase);

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-6 py-6 px-4 border-y border-rule bg-paper">
      {PHASES.map((p, i) => {
        const isActive = i === activeIdx;
        const isDone = i < activeIdx;
        return (
          <Fragment key={p.id}>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs tracking-widest font-mono ${
                  isActive
                    ? "text-accent"
                    : isDone
                    ? "text-ink-soft"
                    : "text-ink-subtle"
                }`}
              >
                {p.num}
              </span>
              <span
                className={`text-sm ${
                  isActive
                    ? "text-ink font-semibold"
                    : isDone
                    ? "text-ink-soft"
                    : "text-ink-subtle"
                }`}
              >
                {p.label}
              </span>
            </div>
            {i < PHASES.length - 1 && (
              <div
                className={`hidden sm:block h-px w-8 ${
                  isDone ? "bg-ink-soft" : "bg-rule"
                }`}
              />
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
