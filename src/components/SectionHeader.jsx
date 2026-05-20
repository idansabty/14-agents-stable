import AgentBadge from "./AgentBadge.jsx";

/**
 * Section title block — used for every numbered section in the final document.
 */
export default function SectionHeader({ num, title, agent }) {
  return (
    <div className="mb-6 pb-3 border-b border-rule">
      <div className="text-xs text-ink-mute tracking-widest3 mb-1 font-mono">
        SECTION {num}
        {agent && (
          <span className="ms-2">
            <AgentBadge role={agent} small />
          </span>
        )}
      </div>
      <h2 className="text-3xl text-ink font-display font-medium">{title}</h2>
    </div>
  );
}
