import { Loader2, Check, AlertCircle, RotateCcw, RefreshCw } from "lucide-react";
import { AGENT_PIPELINE } from "../../constants/agents.js";
import AgentBadge from "../AgentBadge.jsx";

export default function PipelineScreen({
  agentStatus,
  agentErrors = {},
  spec,
  onRetry,
  onReset,
}) {
  const hasError = Object.values(agentStatus).some((s) => s === "error");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10 text-center">
        <div className="text-xs text-ink-mute tracking-widest2 uppercase mb-3 font-mono">
          — Multi-Agent Pipeline
        </div>
        <h2 className="text-4xl text-ink leading-tight mb-2 font-display font-medium">
          צוות הסוכנים עובד
        </h2>
        <p className="text-sm text-ink-soft">
          כל Agent מתמחה בשכבה אחת של האפיון. הם רצים בסדר ומעבירים תוצרים אחד
          לשני.
        </p>
      </div>

      <div className="bg-white border border-rule shadow-sm">
        {AGENT_PIPELINE.map((a, idx) => {
          const status = agentStatus[a.id] || "pending";
          const errorMsg = agentErrors[a.id];
          const Icon = a.icon;
          const isLast = idx === AGENT_PIPELINE.length - 1;

          return (
            <div key={a.id}>
              <div
                className={`flex items-center gap-4 p-4 transition-colors ${
                  status === "running"
                    ? "bg-accent-soft"
                    : status === "done"
                    ? "bg-paper"
                    : status === "error"
                    ? "bg-red-50"
                    : ""
                }`}
              >
                <div className="text-xs text-ink-subtle w-8 flex-shrink-0 font-mono">
                  {(idx + 1).toString().padStart(2, "0")}
                </div>

                <div
                  className={`w-10 h-10 flex items-center justify-center border-2 flex-shrink-0 ${
                    status === "done"
                      ? "border-accent bg-accent text-accent-soft"
                      : status === "running"
                      ? "border-accent text-accent"
                      : status === "error"
                      ? "border-red-700 bg-red-700 text-red-50"
                      : "border-rule text-ink-subtle"
                  }`}
                >
                  {status === "done" ? (
                    <Check size={18} />
                  ) : status === "running" ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : status === "error" ? (
                    <AlertCircle size={18} />
                  ) : (
                    <Icon size={18} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div
                      className={`text-base font-display font-semibold ${
                        status === "pending" ? "text-ink-mute" : "text-ink"
                      }`}
                    >
                      {a.hebrew}
                    </div>
                    <AgentBadge role={a.role} small />
                    <span className="text-[10px] text-ink-subtle tracking-wider font-mono">
                      {a.name}
                    </span>
                  </div>
                  <div className="text-xs text-ink-mute mt-0.5">{a.desc}</div>
                </div>

                <div
                  className={`text-xs tracking-widest uppercase flex-shrink-0 font-mono ${
                    status === "done"
                      ? "text-accent"
                      : status === "running"
                      ? "text-accent"
                      : status === "error"
                      ? "text-red-700"
                      : "text-ink-subtle"
                  }`}
                >
                  {status === "done"
                    ? "Done"
                    : status === "running"
                    ? "Running..."
                    : status === "error"
                    ? "Error"
                    : "Pending"}
                </div>
              </div>

              {/* Inline error message — appears directly below the failed agent */}
              {status === "error" && errorMsg && (
                <div className="bg-red-50 border-t border-red-200 px-4 py-3 ps-[5.5rem]">
                  <div className="flex items-start gap-2">
                    <AlertCircle
                      size={14}
                      className="text-red-700 flex-shrink-0 mt-0.5"
                    />
                    <div className="flex-1">
                      <div className="text-[10px] text-red-700 uppercase tracking-widest font-mono mb-1">
                        שגיאה
                      </div>
                      <div className="text-sm text-red-900 leading-relaxed break-words">
                        {errorMsg}
                      </div>
                      <div className="text-[11px] text-red-700 mt-2">
                        פרטים מלאים בקונסול של הדפדפן (Cmd+Option+J)
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!isLast && <div className="border-b border-rule" />}
            </div>
          );
        })}
      </div>

      {/* Action buttons when an error occurred */}
      {hasError && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 bg-ink text-paper px-5 py-2.5 text-sm font-medium hover:bg-accent transition-colors"
          >
            <RefreshCw size={14} />
            נסה שוב
          </button>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 text-ink-mute hover:text-ink px-4 py-2 text-sm"
          >
            <RotateCcw size={14} />
            התחל מחדש
          </button>
        </div>
      )}

      {spec && !hasError && (
        <div className="mt-8 p-5 bg-paper border border-rule">
          <div className="text-xs text-ink-mute tracking-widest uppercase mb-3 font-mono">
            תצוגה מקדימה
          </div>
          {spec.executiveSummary && (
            <div className="mb-3">
              <div className="text-xs text-ink-mute mb-1">תקציר</div>
              <div className="text-sm text-ink-soft leading-relaxed">
                {spec.executiveSummary}
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-3 text-xs text-ink-soft mt-3">
            {spec.goals && <span>· {spec.goals.length} מטרות</span>}
            {spec.stakeholders && (
              <span>· {spec.stakeholders.length} בעלי עניין</span>
            )}
            {spec.processes && (
              <span>· {spec.processes.length} תהליכים</span>
            )}
            {spec.functionalRequirements && (
              <span>· {spec.functionalRequirements.length} דרישות</span>
            )}
            {spec.screens && <span>· {spec.screens.length} מסכים</span>}
            {spec.entities && <span>· {spec.entities.length} ישויות</span>}
          </div>
        </div>
      )}
    </div>
  );
}
