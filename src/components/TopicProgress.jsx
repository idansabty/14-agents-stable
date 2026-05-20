import { Check } from "lucide-react";
import { REQUIRED_TOPICS } from "../constants/topics.js";

/**
 * Visual progress through the 10 required interview topics.
 * Shown above the questions in the interview screen.
 */
export default function TopicProgress({ coveredTopics = [] }) {
  const covered = new Set(coveredTopics);
  const coveredCount = REQUIRED_TOPICS.filter((t) => covered.has(t.id)).length;
  const total = REQUIRED_TOPICS.length;
  const pct = Math.round((coveredCount / total) * 100);

  return (
    <div className="bg-white border border-rule p-5 mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs text-ink-mute tracking-widest2 uppercase font-mono">
          כיסוי תחומים
        </div>
        <div className="text-xs text-ink-soft font-mono">
          {coveredCount}/{total} ({pct}%)
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-rule mb-4 overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Topic chips */}
      <div className="flex flex-wrap gap-1.5">
        {REQUIRED_TOPICS.map((t) => {
          const isDone = covered.has(t.id);
          return (
            <div
              key={t.id}
              className={`inline-flex items-center gap-1 px-2 py-1 text-xs border ${
                isDone
                  ? "bg-accent text-accent-soft border-accent"
                  : "bg-paper text-ink-mute border-rule"
              }`}
              title={t.hint}
            >
              {isDone && <Check size={11} />}
              {t.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}
