import { ChevronLeft, Loader2, Lightbulb } from "lucide-react";
import { EXAMPLE_PROMPTS } from "../../constants/examples.js";
import { AGENT_PIPELINE } from "../../constants/agents.js";
import AgentBadge from "../AgentBadge.jsx";

export default function WelcomeScreen({
  description,
  setDescription,
  onSubmit,
  loading,
}) {
  return (
    <div className="max-w-3xl mx-auto">
      {/* Hero */}
      <div className="mb-10">
        <div className="text-xs text-ink-mute tracking-widest2 uppercase mb-4 font-mono">
          — Stage One
        </div>
        <h1 className="text-5xl md:text-6xl text-ink leading-[1.05] mb-5 font-display font-medium">
          ספר לי על המערכת
          <br />
          שאתה רוצה לבנות.
        </h1>
        <p className="text-lg text-ink-soft leading-relaxed max-w-xl">
          תאר את העסק, את הבעיה, ואת מה שהמערכת אמורה לעשות. אל תדאג להיות מסודר —
          צוות הסוכנים יראיין אותך ויחלץ את כל הפרטים.
        </p>
      </div>

      {/* Textarea */}
      <div className="bg-white border border-rule shadow-sm">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="לדוגמה: אני מנהל עסק קייטרינג קטן ואני צריך מערכת לניהול לקוחות, אירועים, הצעות מחיר, תפריטים ותשלומים..."
          rows={7}
          className="w-full p-6 text-ink placeholder-ink-subtle resize-none focus:outline-none bg-transparent text-base leading-relaxed"
        />
        <div className="border-t border-rule px-4 py-3 flex items-center justify-between bg-paper">
          <div className="text-xs text-ink-mute font-mono">
            {description.length} CHARS
          </div>
          <button
            onClick={onSubmit}
            disabled={loading || !description.trim()}
            className="inline-flex items-center gap-2 bg-ink text-paper px-5 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                מנתח...
              </>
            ) : (
              <>
                התחל בירור
                <ChevronLeft size={16} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Example chips */}
      <div className="mt-10">
        <div className="flex items-center gap-2 text-xs text-ink-mute tracking-widest uppercase mb-4 font-mono">
          <Lightbulb size={14} />
          דוגמאות
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {EXAMPLE_PROMPTS.map((ex) => (
            <button
              key={ex.title}
              onClick={() => setDescription(ex.text)}
              className="text-right bg-white border border-rule p-4 hover:border-accent hover:bg-accent-soft transition-colors group"
            >
              <div className="text-sm font-display font-bold text-ink mb-1.5">
                {ex.title}
              </div>
              <div className="text-xs text-ink-soft leading-relaxed line-clamp-3">
                {ex.text}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Architecture preview */}
      <div className="mt-14 pt-8 border-t border-rule">
        <div className="text-xs text-ink-mute tracking-widest2 uppercase mb-5 font-mono">
          ארכיטקטורת הסוכנים
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-rule">
          {AGENT_PIPELINE.map((a) => {
            const Icon = a.icon;
            return (
              <div key={a.id} className="bg-paper p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon size={16} className="text-ink-soft" />
                  <AgentBadge role={a.role} small />
                </div>
                <div className="text-sm text-ink font-display font-medium leading-tight">
                  {a.hebrew}
                </div>
                <div className="text-[11px] text-ink-mute mt-1 leading-snug">
                  {a.desc}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 text-xs text-ink-mute leading-relaxed">
          <strong className="text-ink-soft">OpenAI</strong> — חושב, מנתח, מאפיין,
          מאמת.&nbsp;&nbsp;
          <strong className="text-ink-soft">Claude</strong> — מעצב, בונה, מתעד,
          מלטש.
        </div>
      </div>
    </div>
  );
}
