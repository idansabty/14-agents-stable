import { Copy, Download, RotateCcw, Check, ShieldCheck, Lock } from "lucide-react";
import SectionHeader from "../SectionHeader.jsx";
import DataTable from "../DataTable.jsx";

const TOC_ITEMS = [
  { id: "summary", label: "1. תקציר מנהלים" },
  { id: "context", label: "2. רקע עסקי" },
  { id: "objectives", label: "3. מטרות ו-KPI" },
  { id: "scope", label: "4. היקף ו-MVP" },
  { id: "stakeholders", label: "5. בעלי עניין" },
  { id: "processes", label: "6. תהליכים" },
  { id: "func", label: "7. דרישות פונקציונליות" },
  { id: "nonfunc", label: "8. דרישות לא-פונקציונליות" },
  { id: "screens", label: "9. מסכים" },
  { id: "data", label: "10. מודל נתונים" },
  { id: "security", label: "11. הרשאות ואבטחה" },
  { id: "integrations", label: "12. אינטגרציות" },
  { id: "rules", label: "13. חוקים עסקיים" },
  { id: "accept", label: "14. קריטריוני קבלה" },
  { id: "risks", label: "15. סיכונים" },
  { id: "assumptions", label: "16. הנחות עבודה" },
  { id: "open", label: "17. שאלות פתוחות" },
  { id: "qa", label: "18. ביקורת איכות" },
];

/* ---------------------------------------------------------------------------
   Defensive rendering helpers — never crash on unexpected shapes.
   --------------------------------------------------------------------------- */

/**
 * Convert any value to a renderable string.
 * Strings pass through; objects get flattened into "key: value" pairs;
 * arrays become comma-separated; null/undefined become empty string.
 */
function toText(value) {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  if (Array.isArray(value)) return value.map(toText).join(", ");
  if (typeof value === "object") {
    // Common case: model returned an object instead of a string.
    // Render as "title — body" if it looks structured, else as key:value pairs.
    if (value.label && value.value) return `${value.label}: ${toText(value.value)}`;
    if (value.title && value.description) return `${value.title} — ${toText(value.description)}`;
    if (value.name && value.description) return `${value.name} — ${toText(value.description)}`;
    return Object.entries(value)
      .filter(([k]) => !k.startsWith("_"))
      .map(([k, v]) => `${k}: ${toText(v)}`)
      .join(" · ");
  }
  return String(value);
}

/**
 * Format permission access value (can be string "מלא" or object {view, create, edit, delete, export, approve}).
 */
function formatAccess(access) {
  if (access == null) return "—";
  if (typeof access === "string") return access;
  if (typeof access === "object") {
    const parts = [];
    if (access.view && access.view !== "לא") parts.push(`צפייה: ${access.view}`);
    if (access.create && access.create !== "לא") parts.push(`יצירה: ${access.create}`);
    if (access.edit && access.edit !== "לא") parts.push(`עריכה: ${access.edit}`);
    if (access.delete && access.delete !== "לא") parts.push(`מחיקה: ${access.delete}`);
    if (access.export && access.export !== "לא") parts.push(`ייצוא: ${access.export}`);
    if (access.approve && access.approve !== "לא" && access.approve !== "לא רלוונטי")
      parts.push(`אישור: ${access.approve}`);
    return parts.length > 0 ? parts.join(" · ") : "אין";
  }
  return String(access);
}

/**
 * Format integration fallback (can be string or object {automatic, manual}).
 */
function formatFallback(fb) {
  if (fb == null) return "—";
  if (typeof fb === "string") return fb;
  if (typeof fb === "object") {
    const parts = [];
    if (fb.automatic) parts.push(`אוטומטי: ${toText(fb.automatic)}`);
    if (fb.manual) parts.push(`ידני: ${toText(fb.manual)}`);
    return parts.length > 0 ? parts.join(" | ") : "—";
  }
  return String(fb);
}

/**
 * Normalize priority strings from various formats (MUST/Must/must) to canonical form.
 */
function normalizePriority(p) {
  if (!p) return p;
  const upper = String(p).toUpperCase();
  if (upper === "MUST") return "Must";
  if (upper === "SHOULD") return "Should";
  if (upper === "COULD") return "Could";
  if (upper === "WON'T" || upper === "WONT" || upper === "WILL NOT") return "Won't";
  return p;
}

/**
 * Safely render an array of items (strings or objects) as a list.
 */
function SafeList({ items, className = "" }) {
  const arr = Array.isArray(items) ? items : items ? [items] : [];
  if (arr.length === 0) return null;
  return (
    <ul className={`space-y-1 text-sm text-ink-soft ${className}`}>
      {arr.map((item, i) => (
        <li key={i}>· {toText(item)}</li>
      ))}
    </ul>
  );
}

const MoSCoWBadge = ({ p }) => {
  const colors = {
    Must: "bg-red-100 text-red-800 border-red-300",
    Should: "bg-amber-100 text-amber-800 border-amber-300",
    Could: "bg-blue-100 text-blue-800 border-blue-300",
    "Won't": "bg-stone-100 text-stone-600 border-stone-300",
  };
  return (
    <span
      className={`text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 border ${
        colors[p] || "bg-stone-100"
      }`}
    >
      {p}
    </span>
  );
};

export default function DocumentScreen({
  spec,
  onCopy,
  onDownload,
  onReset,
  copyToast,
}) {
  if (!spec) return null;
  const qa = spec.qaReview;
  const meta = spec._meta || {};

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-10">
      <aside className="lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
        <div className="text-xs text-ink-mute tracking-widest2 uppercase mb-4 font-mono">
          תוכן העניינים
        </div>
        <nav className="space-y-1 text-sm border-r-2 border-rule pe-4">
          {TOC_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="block text-ink-soft hover:text-accent py-1 leading-tight"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mt-8 space-y-2">
          <button
            onClick={onCopy}
            className="w-full inline-flex items-center justify-center gap-2 bg-ink text-paper px-4 py-2.5 text-sm hover:bg-accent transition-colors"
          >
            {copyToast ? <Check size={16} /> : <Copy size={16} />}
            {copyToast ? "הועתק!" : "העתק Markdown"}
          </button>
          <button
            onClick={onDownload}
            className="w-full inline-flex items-center justify-center gap-2 bg-white border border-rule text-ink px-4 py-2.5 text-sm hover:border-ink transition-colors"
          >
            <Download size={16} />
            הורד קובץ
          </button>
          <button
            onClick={onReset}
            className="w-full inline-flex items-center justify-center gap-2 text-ink-mute hover:text-ink px-4 py-2 text-sm"
          >
            <RotateCcw size={14} />
            התחל מחדש
          </button>
        </div>
      </aside>

      <article className="bg-white border border-rule shadow-sm">
        <div className="p-10 border-b-2 border-ink">
          <div className="text-xs text-ink-mute tracking-widest3 uppercase mb-3 font-mono">
            SYSTEM SPECIFICATION · V2.0
          </div>
          <h1 className="text-5xl text-ink leading-[1.05] mb-4 font-display font-medium">
            מסמך אפיון מערכת
          </h1>
          <div className="text-sm text-ink-soft">
            נוצר על ידי צוות סוכנים היברידי · OpenAI + Claude · 12 סוכני אפיון
          </div>
        </div>

        <div className="p-10 space-y-12">
          {qa && (
            <div className="bg-paper border border-rule p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-accent" />
                  <span className="text-xs tracking-widest uppercase text-ink-soft font-mono">
                    QA REVIEW
                  </span>
                </div>
                <div className="text-2xl font-display font-bold">
                  {qa.qualityScore}
                  <span className="text-sm text-ink-mute">/10</span>
                </div>
              </div>
              <div className="text-sm text-ink-soft">
                <strong>סטטוס:</strong>{" "}
                {qa.deliveryStatus === "ready"
                  ? "✓ מוכן למסירה"
                  : qa.deliveryStatus === "needs-fixes"
                  ? "⚠ דורש תיקונים"
                  : "✗ לא מוכן"}
              </div>
            </div>
          )}

          {/* 1 */}
          <section id="summary">
            <SectionHeader num="01" title="תקציר מנהלים" agent="openai" />
            <p className="text-ink-soft leading-relaxed text-lg">
              {toText(spec.executiveSummary)}
            </p>
            <ConfidenceFootnote meta={meta.business} />
          </section>

          {/* 2 */}
          <section id="context">
            <SectionHeader num="02" title="רקע עסקי" agent="openai" />
            <p className="text-ink-soft leading-relaxed">
              {toText(spec.businessContext)}
            </p>
          </section>

          {/* 3 */}
          <section id="objectives">
            <SectionHeader num="03" title="מטרות עסקיות ו-KPI" agent="openai" />
            <DataTable
              headers={["מטרה", "בעיה", "פתרון", "KPI"]}
              rows={(spec.objectives || []).map((o) => [
                toText(o.goal),
                toText(o.problem),
                toText(o.solution),
                toText(o.kpi),
              ])}
            />
          </section>

          {/* 4 */}
          {spec.mvpScope && (
            <section id="scope">
              <SectionHeader num="04" title="היקף ו-MVP" agent="claude" />
              <div className="grid md:grid-cols-3 gap-4">
                <ScopeBox
                  title="כלול ב-MVP"
                  items={spec.mvpScope.included}
                  color="accent"
                />
                <ScopeBox
                  title="לא כלול ב-MVP"
                  items={spec.mvpScope.excluded}
                  color="ink"
                />
                <ScopeBox
                  title="גרסאות עתידיות"
                  items={spec.mvpScope.futureVersions}
                  color="warm"
                />
              </div>
            </section>
          )}

          {/* 5 */}
          <section id="stakeholders">
            <SectionHeader num="05" title="בעלי עניין" agent="openai" />
            <div className="space-y-4">
              {(spec.stakeholders || []).map((s, i) => (
                <div key={i} className="bg-paper border border-rule p-4">
                  <div className="flex items-baseline justify-between mb-2 flex-wrap gap-2">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <h3 className="text-lg font-display font-semibold text-ink">
                        {toText(s.name || s.role)}
                      </h3>
                      {s.category && (
                        <span className="text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 border border-ink-subtle text-ink-mute">
                          {s.category === "internal_user"
                            ? "משתמש פנימי"
                            : s.category === "external_stakeholder"
                            ? "בעל עניין חיצוני"
                            : "בעל עניין עקיף"}
                        </span>
                      )}
                    </div>
                    {s.usageFrequency && (
                      <span className="text-xs text-ink-mute font-mono uppercase">
                        {toText(s.usageFrequency)}
                      </span>
                    )}
                  </div>
                  {s.roleInProcess && (
                    <div className="text-sm text-ink-soft mb-2 italic">
                      {toText(s.roleInProcess)}
                    </div>
                  )}
                  <Detail label="מטרות" items={s.mainGoals || s.goals} />
                  <Detail label="צרכים מהמערכת" items={s.needsFromSystem} />
                  <Detail label="פעולות במערכת" items={s.actionsInSystem || s.actions} />
                  <Detail label="רואה" items={s.visibleInfo} />
                  <Detail label="לא רואה" items={s.hiddenInfo} />
                  <Detail label="כאבים" items={s.painPoints} />
                  {s.businessValue && (
                    <Detail label="ערך עסקי" items={s.businessValue} />
                  )}
                </div>
              ))}
            </div>
            <ConfidenceFootnote meta={meta.stakeholder} />
          </section>

          {/* 6 */}
          <section id="processes">
            <SectionHeader num="06" title="תהליכים עסקיים" agent="openai" />
            <div className="space-y-6">
              {(spec.processes || []).map((p, i) => (
                <div key={i} className="border-r-2 border-accent ps-4">
                  <h3 className="text-xl text-ink mb-2 font-display font-semibold">
                    {i + 1}. {toText(p.name)}
                  </h3>
                  <div className="text-sm text-ink-soft mb-2">
                    <strong className="text-ink">Trigger:</strong>{" "}
                    {toText(p.trigger)}
                  </div>
                  <div className="text-sm text-ink-soft mb-2">
                    <strong className="text-ink">Actors:</strong>{" "}
                    {toText(p.actors)}
                  </div>
                  <div className="mb-2">
                    <div className="text-xs text-ink-mute uppercase tracking-widest font-mono mb-1">
                      Main Flow
                    </div>
                    <ol className="space-y-1 text-sm text-ink-soft">
                      {(p.mainFlow || []).map((s, j) => (
                        <li key={j} className="flex gap-2">
                          <span className="text-ink-subtle font-mono flex-shrink-0">
                            {(j + 1).toString().padStart(2, "0")}
                          </span>
                          <span>{toText(s)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  {p.exceptions?.length > 0 && (
                    <div className="mt-2 bg-red-50 border-r-2 border-red-700 ps-3 py-1">
                      <div className="text-xs text-red-700 uppercase tracking-widest font-mono mb-1">
                        Exceptions
                      </div>
                      <SafeList items={p.exceptions} />
                    </div>
                  )}
                  <div className="text-sm text-ink-soft mt-2">
                    <strong className="text-ink">Output:</strong>{" "}
                    {toText(p.output)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 7 */}
          <section id="func">
            <SectionHeader num="07" title="דרישות פונקציונליות" agent="openai" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th className="text-right p-3 text-xs uppercase tracking-widest text-ink-soft font-mono">
                      ID
                    </th>
                    <th className="text-right p-3 text-xs uppercase tracking-widest text-ink-soft font-mono">
                      דרישה
                    </th>
                    <th className="text-right p-3 text-xs uppercase tracking-widest text-ink-soft font-mono">
                      משתמש
                    </th>
                    <th className="text-right p-3 text-xs uppercase tracking-widest text-ink-soft font-mono">
                      עדיפות
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(spec.functionalRequirements || []).map((r) => (
                    <tr key={r.id} className="border-b border-rule">
                      <td className="p-3 text-ink-soft align-top font-mono text-xs">
                        {r.id}
                      </td>
                      <td className="p-3 text-ink-soft align-top">
                        <div className="font-medium text-ink">
                          {toText(r.title || r.name)}
                        </div>
                        <div className="text-xs text-ink-mute leading-relaxed">
                          {toText(r.description)}
                        </div>
                      </td>
                      <td className="p-3 text-ink-soft align-top text-xs">
                        {toText(r.primaryUser || r.user)}
                      </td>
                      <td className="p-3 align-top">
                        <MoSCoWBadge p={normalizePriority(r.priority)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 8 */}
          <section id="nonfunc">
            <SectionHeader
              num="08"
              title="דרישות לא-פונקציונליות"
              agent="openai"
            />
            <DataTable
              headers={["תחום", "דרישה", "קריטריון", "עדיפות"]}
              rows={(spec.nonFunctionalRequirements || []).map((r) => [
                toText(r.qualityAttribute || r.area),
                toText(r.description || r.requirement),
                toText(r.measurableCriterion),
                toText(r.priority),
              ])}
            />
          </section>

          {/* 9 */}
          <section id="screens">
            <SectionHeader num="09" title="מסכי מערכת" agent="claude" />
            <div className="space-y-4">
              {(spec.screens || []).map((s, i) => (
                <div key={i} className="border-r-2 border-warm ps-4 py-1">
                  <h3 className="text-lg text-ink font-display font-semibold">
                    9.{i + 1} {toText(s.name)}
                  </h3>
                  <p className="text-sm text-ink-soft leading-relaxed mb-2 mt-1">
                    {toText(s.purpose)}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs text-ink-mute">
                    {s.actions?.length > 0 && (
                      <div>
                        <strong className="text-ink-soft">פעולות:</strong>{" "}
                        {toText(s.actions)}
                      </div>
                    )}
                    {s.fields?.length > 0 && (
                      <div>
                        <strong className="text-ink-soft">שדות:</strong>{" "}
                        {toText(s.fields)}
                      </div>
                    )}
                    {s.validations?.length > 0 && (
                      <div>
                        <strong className="text-ink-soft">ולידציות:</strong>{" "}
                        {toText(s.validations)}
                      </div>
                    )}
                    {s.errorStates?.length > 0 && (
                      <div>
                        <strong className="text-ink-soft">מצבי שגיאה:</strong>{" "}
                        {toText(s.errorStates)}
                      </div>
                    )}
                    {s.emptyState && (
                      <div>
                        <strong className="text-ink-soft">Empty:</strong>{" "}
                        {toText(s.emptyState)}
                      </div>
                    )}
                    {s.successState && (
                      <div>
                        <strong className="text-ink-soft">Success:</strong>{" "}
                        {toText(s.successState)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 10 */}
          <section id="data">
            <SectionHeader num="10" title="מודל נתונים" agent="openai" />
            <div className="space-y-4">
              {(spec.entities || []).map((e, i) => (
                <div key={i} className="bg-paper border border-rule p-4">
                  <h3 className="text-lg text-ink font-display font-semibold mb-3">
                    {toText(e.name)}
                  </h3>
                  <table className="w-full text-sm border-collapse mb-2">
                    <thead>
                      <tr className="border-b border-ink">
                        <th className="text-right p-2 text-xs font-mono text-ink-mute uppercase">
                          שדה
                        </th>
                        <th className="text-right p-2 text-xs font-mono text-ink-mute uppercase">
                          סוג
                        </th>
                        <th className="text-right p-2 text-xs font-mono text-ink-mute uppercase">
                          חובה
                        </th>
                        <th className="text-right p-2 text-xs font-mono text-ink-mute uppercase">
                          רגיש
                        </th>
                        <th className="text-right p-2 text-xs font-mono text-ink-mute uppercase">
                          הערות
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(e.fields || []).map((f, j) => (
                        <tr key={j} className="border-b border-rule">
                          <td className="p-2 text-ink font-mono text-xs">
                            {toText(f.name)}
                          </td>
                          <td className="p-2 text-ink-mute text-xs">
                            {toText(f.type)}
                          </td>
                          <td className="p-2 text-ink-mute text-xs">
                            {f.required ? "✓" : ""}
                          </td>
                          <td className="p-2 text-warm text-xs">
                            {f.sensitive && <Lock size={12} />}
                          </td>
                          <td className="p-2 text-ink-mute text-xs">
                            {toText(f.notes)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {e.statuses?.length > 0 && (
                    <div className="text-xs text-ink-soft mt-2">
                      <strong>סטטוסים:</strong> {toText(e.statuses)}
                    </div>
                  )}
                  {(e.relationships?.length > 0 || e.relations?.length > 0) && (
                    <div className="text-xs text-ink-soft mt-1">
                      <strong>קשרים:</strong>{" "}
                      {(e.relationships || e.relations)
                        .map((r) =>
                          typeof r === "string"
                            ? r
                            : `${toText(r.type)} → ${toText(r.to)}${
                                r.foreignKey ? ` (${toText(r.foreignKey)})` : ""
                              }`
                        )
                        .join(", ")}
                    </div>
                  )}
                  {e.businessPurpose && (
                    <div className="text-xs text-ink-mute mt-1 italic">
                      {toText(e.businessPurpose)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 11 */}
          {spec.roles && (
            <section id="security">
              <SectionHeader num="11" title="הרשאות ואבטחה" agent="openai" />
              <DataTable
                headers={["פעולה", ...(spec.roles || [])]}
                rows={(spec.permissionsMatrix || []).map((row) => [
                  toText(row.action),
                  ...spec.roles.map((r) => formatAccess(row.access?.[r])),
                ])}
                accessMatrix
              />
              {spec.sensitiveData?.length > 0 && (
                <div className="mt-4 text-sm">
                  <strong className="text-ink">נתונים רגישים:</strong>{" "}
                  <span className="text-ink-soft">
                    {spec.sensitiveData
                      .map((sd) =>
                        typeof sd === "string"
                          ? sd
                          : `${toText(sd.entity)}.${toText(sd.field)}${
                              sd.classification ? ` (${toText(sd.classification)})` : ""
                            }`
                      )
                      .join(", ")}
                  </span>
                </div>
              )}
              {spec.auditLog?.length > 0 && (
                <div className="mt-2 text-sm">
                  <strong className="text-ink">Audit Log:</strong>{" "}
                  <span className="text-ink-soft">
                    {spec.auditLog
                      .map((al) =>
                        typeof al === "string"
                          ? al
                          : toText(al.event || al)
                      )
                      .join(", ")}
                  </span>
                </div>
              )}
            </section>
          )}

          {/* 12 */}
          {spec.integrations?.length > 0 && (
            <section id="integrations">
              <SectionHeader num="12" title="אינטגרציות" agent="openai" />
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b-2 border-ink">
                      <th className="text-right p-3 text-xs font-mono uppercase text-ink-soft">
                        מערכת
                      </th>
                      <th className="text-right p-3 text-xs font-mono uppercase text-ink-soft">
                        מטרה
                      </th>
                      <th className="text-right p-3 text-xs font-mono uppercase text-ink-soft">
                        כיוון
                      </th>
                      <th className="text-right p-3 text-xs font-mono uppercase text-ink-soft">
                        MVP
                      </th>
                      <th className="text-right p-3 text-xs font-mono uppercase text-ink-soft">
                        Fallback
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {spec.integrations.map((i, idx) => (
                      <tr key={idx} className="border-b border-rule">
                        <td className="p-3 text-ink font-medium align-top">
                          {toText(i.system)}
                        </td>
                        <td className="p-3 text-ink-soft align-top text-xs">
                          {toText(i.businessPurpose || i.purpose)}
                        </td>
                        <td className="p-3 text-ink-mute align-top text-xs font-mono">
                          {toText(i.direction)}
                        </td>
                        <td className="p-3 align-top">
                          <MoSCoWBadge p={normalizePriority(i.mvpPriority)} />
                        </td>
                        <td className="p-3 text-ink-mute align-top text-xs">
                          {formatFallback(i.fallback)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 13 */}
          <section id="rules">
            <SectionHeader num="13" title="חוקים עסקיים" agent="claude" />
            <ul className="space-y-2">
              {(spec.businessRules || []).map((r, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-accent flex-shrink-0 font-mono">
                    R.{(i + 1).toString().padStart(2, "0")}
                  </span>
                  <span className="text-ink-soft">{toText(r)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 14 */}
          <section id="accept">
            <SectionHeader num="14" title="קריטריוני קבלה" agent="openai" />
            <div className="space-y-3">
              {(spec.acceptanceCriteria || []).map((ac, i) => (
                <div key={i}>
                  <div className="text-sm font-mono text-accent mb-2">
                    {toText(ac.requirementId)}
                  </div>
                  <div className="space-y-2">
                    {(ac.scenarios || []).map((s, j) => (
                      <div
                        key={j}
                        className={`border-r-2 p-3 ${
                          s.type === "error"
                            ? "border-warm bg-warm-soft"
                            : s.type === "permission"
                            ? "border-red-600 bg-red-50"
                            : s.type === "edge"
                            ? "border-blue-500 bg-blue-50"
                            : "border-accent bg-paper"
                        }`}
                      >
                        <div className="text-sm font-display font-semibold text-ink mb-1">
                          {toText(s.scenario)}{" "}
                          {s.type === "error" && (
                            <span className="text-xs text-warm">(שגיאה)</span>
                          )}
                          {s.type === "permission" && (
                            <span className="text-xs text-red-700">(הרשאה)</span>
                          )}
                          {s.type === "edge" && (
                            <span className="text-xs text-blue-700">(מקרה קצה)</span>
                          )}
                        </div>
                        <div className="space-y-0.5 text-xs text-ink-soft font-mono">
                          <div>
                            <span className="text-accent font-semibold">
                              GIVEN
                            </span>{" "}
                            {toText(s.given)}
                          </div>
                          <div>
                            <span className="text-accent font-semibold">
                              WHEN
                            </span>{" "}
                            {toText(s.when)}
                          </div>
                          <div>
                            <span className="text-accent font-semibold">
                              THEN
                            </span>{" "}
                            {toText(s.then)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 15 */}
          {spec.risks?.length > 0 && (
            <section id="risks">
              <SectionHeader num="15" title="סיכונים ומקרי קצה" agent="openai" />
              <div className="space-y-3">
                {spec.risks.map((r, i) => {
                  const sev = (r.severity || "").toLowerCase();
                  const isCritical = sev === "critical" || sev === "קריטית" || r.severity === "Critical";
                  const isHigh = sev === "high" || sev === "גבוהה" || r.severity === "High";
                  const isMedium = sev === "medium" || sev === "בינונית" || r.severity === "Medium";
                  return (
                    <div
                      key={i}
                      className={`border-r-4 p-4 ${
                        isCritical
                          ? "border-red-800 bg-red-50"
                          : isHigh
                          ? "border-red-600 bg-red-50"
                          : isMedium
                          ? "border-warm bg-warm-soft"
                          : "border-ink-subtle bg-paper"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        {r.id && (
                          <span className="text-xs font-mono text-ink-mute">
                            {toText(r.id)}
                          </span>
                        )}
                        <span
                          className={`text-xs uppercase tracking-widest font-mono ${
                            isCritical || isHigh
                              ? "text-red-700"
                              : isMedium
                              ? "text-warm"
                              : "text-ink-mute"
                          }`}
                        >
                          חומרה: {toText(r.severity)}
                        </span>
                        <span className="text-xs text-ink-mute font-mono">
                          הסתברות: {toText(r.probability)}
                        </span>
                        {r.category && (
                          <span className="text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 border border-ink-subtle text-ink-mute">
                            {toText(r.category)}
                          </span>
                        )}
                        {(r.mvpRequired || r.mvpRelevance) && (
                          <span className="text-[10px] bg-red-700 text-red-50 px-1.5 py-0.5 uppercase font-mono">
                            MVP
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-medium text-ink mb-1">
                        {toText(r.title || r.description)}
                      </div>
                      {r.title && r.description && (
                        <div className="text-xs text-ink-soft mb-1">
                          {toText(r.description)}
                        </div>
                      )}
                      {r.location && (
                        <div className="text-xs text-ink-mute mb-1">
                          <strong>מיקום:</strong> {toText(r.location)}
                        </div>
                      )}
                      {r.businessImpact && (
                        <div className="text-xs text-ink-mute mb-1">
                          <strong>השפעה עסקית:</strong> {toText(r.businessImpact)}
                        </div>
                      )}
                      {r.technicalImpact && (
                        <div className="text-xs text-ink-mute mb-1">
                          <strong>השפעה טכנית:</strong> {toText(r.technicalImpact)}
                        </div>
                      )}
                      {(r.mitigation || r.solution) && (
                        <div className="text-xs text-ink-soft mt-2">
                          <strong>הקלת סיכון:</strong> {toText(r.mitigation || r.solution)}
                        </div>
                      )}
                      {r.fallback && (
                        <div className="text-xs text-ink-soft mt-1">
                          <strong>גיבוי:</strong> {toText(r.fallback)}
                        </div>
                      )}
                      {r.responsibleRole && (
                        <div className="text-xs text-ink-mute mt-1">
                          <strong>אחראי:</strong> {toText(r.responsibleRole)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 16 */}
          <section id="assumptions">
            <SectionHeader num="16" title="הנחות עבודה" agent="claude" />
            <ul className="space-y-2">
              {(spec.consolidatedAssumptions || []).map((a, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-ink-mute flex-shrink-0 font-mono">
                    A.{(i + 1).toString().padStart(2, "0")}
                  </span>
                  <span className="text-ink-soft">{toText(a)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 17 */}
          <section id="open">
            <SectionHeader num="17" title="שאלות פתוחות" agent="claude" />
            <ul className="space-y-2">
              {(spec.openQuestions || []).map((q, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-warm flex-shrink-0">?</span>
                  <span className="text-ink-soft">{toText(q)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 18 */}
          {qa && (qa.criticalIssues?.length > 0 || qa.mediumIssues?.length > 0) && (
            <section id="qa">
              <SectionHeader num="18" title="ביקורת איכות" agent="openai" />
              {qa.criticalIssues?.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-mono text-red-700 uppercase tracking-widest mb-2">
                    קריטי
                  </h3>
                  {qa.criticalIssues.map((f, i) => (
                    <Finding key={i} f={f} severity="critical" />
                  ))}
                </div>
              )}
              {qa.mediumIssues?.length > 0 && (
                <div>
                  <h3 className="text-sm font-mono text-warm uppercase tracking-widest mb-2">
                    בינוני
                  </h3>
                  {qa.mediumIssues.map((f, i) => (
                    <Finding key={i} f={f} severity="medium" />
                  ))}
                </div>
              )}
              {qa.recommendations?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-rule">
                  <div className="text-xs text-ink-mute uppercase tracking-widest font-mono mb-2">
                    המלצות לשיפור
                  </div>
                  <ul className="space-y-1">
                    {qa.recommendations.map((r, i) => (
                      <li key={i} className="text-sm text-ink-soft">
                        · {toText(r)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>
      </article>
    </div>
  );
}

/* ---- helpers ---- */
function ScopeBox({ title, items = [], color }) {
  const colorCls =
    {
      accent: "border-accent bg-accent-soft text-accent",
      ink: "border-ink-subtle bg-paper text-ink-mute",
      warm: "border-warm bg-warm-soft text-warm",
    }[color] || "border-rule";

  const arr = Array.isArray(items) ? items : items ? [items] : [];

  return (
    <div className={`border-2 p-4 ${colorCls}`}>
      <div className="text-xs uppercase tracking-widest font-mono mb-3">
        {title}
      </div>
      <ul className="space-y-1 text-sm text-ink-soft">
        {arr.map((i, idx) => (
          <li key={idx}>· {toText(i)}</li>
        ))}
      </ul>
    </div>
  );
}

function Detail({ label, items }) {
  const arr = Array.isArray(items) ? items : items ? [items] : [];
  if (arr.length === 0) return null;
  return (
    <div className="text-xs text-ink-mute mb-1">
      <strong className="text-ink-soft">{label}:</strong> {toText(arr)}
    </div>
  );
}

function Finding({ f, severity }) {
  const colorCls =
    severity === "critical"
      ? "border-red-700 bg-red-50"
      : "border-warm bg-warm-soft";
  return (
    <div className={`border-r-4 p-3 mb-2 ${colorCls}`}>
      <div className="text-sm font-semibold text-ink mb-1">{toText(f.area)}</div>
      <div className="text-sm text-ink-soft mb-1">{toText(f.issue)}</div>
      <div className="text-xs text-ink-mute">
        <strong>המלצה:</strong> {toText(f.recommendation)}
      </div>
    </div>
  );
}

function ConfidenceFootnote({ meta }) {
  if (!meta || meta.confidenceScore == null) return null;
  const hasInfo =
    meta.assumptions?.length > 0 || meta.missingInfo?.length > 0;
  if (!hasInfo && meta.confidenceScore >= 8) return null;
  return (
    <div className="mt-4 text-xs text-ink-mute bg-paper border border-rule p-3">
      <div className="flex items-center justify-between mb-1">
        <span className="font-mono uppercase tracking-widest">Confidence</span>
        <span className="font-mono">{meta.confidenceScore}/10</span>
      </div>
      {meta.assumptions?.length > 0 && (
        <div className="mt-1">
          <strong>הנחות:</strong> {toText(meta.assumptions)}
        </div>
      )}
      {meta.missingInfo?.length > 0 && (
        <div className="mt-1">
          <strong>מידע חסר:</strong> {toText(meta.missingInfo)}
        </div>
      )}
    </div>
  );
}
