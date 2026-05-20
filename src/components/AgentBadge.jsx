/**
 * Small badge that labels content with the model that produced it.
 *
 *   role="openai"  →  deep forest green
 *   role="claude"  →  warm amber
 */
export default function AgentBadge({ role, small }) {
  const isOpenAI = role === "openai";
  const colorCls = isOpenAI
    ? "bg-accent text-accent-soft border-accent"
    : "bg-warm text-warm-soft border-warm";
  const sizeCls = small ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs";
  const label = isOpenAI ? "OpenAI" : "Claude";

  return (
    <span
      className={`inline-flex items-center gap-1 border ${colorCls} ${sizeCls} rounded-sm tracking-wider uppercase font-mono font-medium`}
    >
      {label}
    </span>
  );
}
