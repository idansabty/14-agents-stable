import { useState } from "react";
import { Send, Loader2, Plus } from "lucide-react";
import TopicProgress from "../TopicProgress.jsx";
import { TOPIC_MAP } from "../../constants/topics.js";

export default function InterviewScreen({
  summary,
  round,
  maxRounds,
  questions,
  answers,
  setAnswers,
  coveredTopics,
  onSubmit,
  onForceGenerate,
  loading,
  extraNotes,
  setExtraNotes,
}) {
  const [showExtra, setShowExtra] = useState(false);
  const allAnswered = questions.every(
    (q) => (answers[q.id] || "").trim().length > 0
  );

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <div className="text-xs text-ink-mute tracking-widest2 uppercase mb-3 font-mono">
          — Round {round + 1} / {maxRounds} · Discovery Interview
        </div>
        <h2 className="text-4xl text-ink leading-tight mb-4 font-display font-medium">
          כמה שאלות לחידוד
        </h2>
        {summary && (
          <div className="bg-accent-soft border-r-4 border-accent p-4 mb-2">
            <div className="text-[10px] text-accent tracking-widest uppercase mb-1 font-mono">
              מה שהבנתי עד כה
            </div>
            <div className="text-sm text-ink leading-relaxed">{summary}</div>
          </div>
        )}
      </div>

      {/* Topic coverage progress */}
      <TopicProgress coveredTopics={coveredTopics} />

      {/* Questions */}
      <div className="space-y-5">
        {questions.map((q, i) => {
          const topic = q.topic ? TOPIC_MAP[q.topic] : null;
          return (
            <div
              key={q.id}
              className="bg-white border border-rule p-5 shadow-sm"
            >
              <div className="flex items-start gap-3 mb-3">
                <span className="text-accent text-sm flex-shrink-0 mt-0.5 font-mono">
                  Q{(i + 1).toString().padStart(2, "0")}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <div className="text-ink text-lg leading-snug font-display font-medium">
                      {q.question}
                    </div>
                    {topic && (
                      <span className="text-[10px] bg-paper border border-rule text-ink-mute px-2 py-0.5 uppercase tracking-wider font-mono">
                        {topic.label}
                      </span>
                    )}
                  </div>
                  {q.why && (
                    <div className="text-xs text-ink-mute leading-relaxed">
                      {q.why}
                    </div>
                  )}
                </div>
              </div>
              {q.type === "select" && q.options ? (
                <div className="flex flex-wrap gap-2 mt-3">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() =>
                        setAnswers({ ...answers, [q.id]: opt })
                      }
                      className={`px-3 py-1.5 text-sm border transition-colors ${
                        answers[q.id] === opt
                          ? "bg-ink text-paper border-ink"
                          : "bg-paper text-ink-soft border-rule hover:border-ink-soft"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <textarea
                  value={answers[q.id] || ""}
                  onChange={(e) =>
                    setAnswers({ ...answers, [q.id]: e.target.value })
                  }
                  placeholder="התשובה שלך..."
                  rows={2}
                  className="w-full mt-2 p-3 border border-rule text-sm focus:outline-none focus:border-accent resize-none bg-paper"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Free-form additional info */}
      <div className="mt-5">
        {!showExtra ? (
          <button
            onClick={() => setShowExtra(true)}
            className="inline-flex items-center gap-2 text-sm text-ink-mute hover:text-accent transition-colors"
          >
            <Plus size={14} />
            יש לי עוד מידע שלא נשאלתי עליו
          </button>
        ) : (
          <div className="bg-white border border-rule p-4">
            <div className="text-xs text-ink-mute tracking-widest uppercase mb-2 font-mono">
              מידע נוסף (אופציונלי)
            </div>
            <textarea
              value={extraNotes || ""}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder="כל מידע שלא שאלו אותך עליו — דרישה ספציפית, אילוץ, רעיון, חשש..."
              rows={3}
              className="w-full p-3 border border-rule text-sm focus:outline-none focus:border-accent resize-none bg-paper"
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-6 gap-3 flex-wrap">
        <button
          onClick={onForceGenerate}
          disabled={loading}
          className="text-sm text-ink-mute hover:text-ink underline underline-offset-2"
        >
          יש לי מספיק — דלג ליצירת האפיון
        </button>
        <button
          onClick={onSubmit}
          disabled={loading || !allAnswered}
          className="inline-flex items-center gap-2 bg-ink text-paper px-5 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              מעבד...
            </>
          ) : (
            <>
              שלח תשובות
              <Send size={14} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
