import { buildContext } from "./api.js";
import { runBusinessStrategy } from "./agents/businessStrategy.js";
import { runStakeholder } from "./agents/stakeholder.js";
import { runProcessAnalyst } from "./agents/processAnalyst.js";
import { runRequirements } from "./agents/requirementsEngineer.js";
import { runDataArchitect } from "./agents/dataArchitect.js";
import { runUXSpec } from "./agents/uxSpec.js";
import { runIntegration } from "./agents/integration.js";
import { runSecurity } from "./agents/security.js";
import { runAcceptance } from "./agents/acceptance.js";
import { runRisk } from "./agents/risk.js";
import { runQAReview } from "./agents/qaReviewer.js";
import { runDocumentation } from "./agents/documentation.js";
import { runDocumentFormatter } from "./agents/documentFormatter.js";

/**
 * Run the full 12-agent pipeline.
 *
 * Each agent receives the base context PLUS the spec built so far. Later
 * agents (Acceptance, Security, Risk) genuinely benefit from earlier outputs
 * — e.g. Acceptance needs the Requirement IDs from the Requirements agent.
 *
 * The spec is built up as a single object; per-agent metadata
 * (assumptions, missingInfo, confidenceScore) is preserved under spec._meta.
 */
export async function runPipeline({
  description,
  conversation,
  onAgentStart,
  onAgentDone,
  onAgentError,
}) {
  const context = buildContext(description, conversation);
  const spec = { _meta: {} };

  const step = async (id, fn, extractMeta = true, critical = true) => {
    onAgentStart?.(id);
    console.log(`[pipeline] ▶ ${id}`);
    try {
      const result = await fn();

      // Pull metadata into _meta and merge the rest
      if (extractMeta) {
        const { assumptions, missingInfo, confidenceScore, ...rest } = result;
        spec._meta[id] = {
          assumptions: assumptions || [],
          missingInfo: missingInfo || [],
          confidenceScore: confidenceScore ?? null,
        };
        Object.assign(spec, rest);
      } else {
        Object.assign(spec, result);
      }

      onAgentDone?.(id, { ...spec });
      console.log(`[pipeline] ✓ ${id}`);
      return result;
    } catch (e) {
      console.error(`[pipeline] ✗ ${id}: ${e.message}`, e);
      onAgentError?.(id, e);
      // For non-critical agents, log and continue with empty result
      if (!critical) {
        console.warn(`[pipeline] ${id} is non-critical, continuing pipeline...`);
        return {};
      }
      throw e;
    }
  };

  // 1. Business Strategy
  await step("business", () => runBusinessStrategy(context));

  // 2. Stakeholder (sees business summary)
  await step("stakeholder", () => runStakeholder(context, spec));

  // 3. Process (sees stakeholders)
  await step("process", () => runProcessAnalyst(context, spec));

  // 4. Requirements (sees processes)
  await step("requirements", () => runRequirements(context, spec));

  // 5. Data Architect (sees requirements)
  await step("data", () => runDataArchitect(context, spec));

  // 6. UX Specification (sees requirements)
  await step("ux", () => runUXSpec(context, spec));

  // 7. Integration (sees processes)
  await step("integration", () => runIntegration(context, spec));

  // 8. Security (sees stakeholders + entities)
  await step("security", () => runSecurity(context, spec));

  // 9. Acceptance Criteria (sees Must requirements)
  await step("acceptance", () => runAcceptance(context, spec));

  // 10. Risk (sees processes)
  await step("risk", () => runRisk(context, spec));

  // 11. QA Review — operates on the assembled spec
  onAgentStart?.("qa");
  console.log(`[pipeline] ▶ qa`);
  try {
    const qa = await runQAReview(spec);
    spec.qaReview = qa;
    onAgentDone?.("qa", { ...spec });
    console.log(`[pipeline] ✓ qa`);
  } catch (e) {
    console.error(`[pipeline] ✗ qa: ${e.message}`, e);
    onAgentError?.("qa", e);
    // Don't throw — let pipeline continue with empty qaReview
    spec.qaReview = { qualityScore: 0, deliveryStatus: "unknown", issues: [] };
  }

  // 12. Documentation — consolidates rules, MVP scope, open questions
  onAgentStart?.("docs");
  console.log(`[pipeline] ▶ docs`);
  try {
    const docs = await runDocumentation(spec);
    spec.businessRules = docs.businessRules || [];
    spec.openQuestions = docs.openQuestions || [];
    spec.mvpScope = docs.mvpScope || null;
    spec.consolidatedAssumptions = docs.consolidatedAssumptions || [];
    spec._meta.docs = { confidenceScore: docs.confidenceScore ?? null };
    onAgentDone?.("docs", { ...spec });
    console.log(`[pipeline] ✓ docs`);
  } catch (e) {
    console.error(`[pipeline] ✗ docs: ${e.message}`, e);
    onAgentError?.("docs", e);
    // Don't throw — let pipeline continue with minimal docs
    spec.businessRules = spec.businessRules || [];
    spec.openQuestions = spec.openQuestions || [];
    spec.mvpScope = spec.mvpScope || null;
    spec.consolidatedAssumptions = spec.consolidatedAssumptions || [];
  }

  // 13. Document Formatter — final polish into 20-section JSON
  onAgentStart?.("formatter");
  console.log(`[pipeline] ▶ formatter`);
  try {
    const formatted = await runDocumentFormatter(spec);
    spec.formatted = formatted;
    onAgentDone?.("formatter", { ...spec });
    console.log(`[pipeline] ✓ formatter`);
  } catch (e) {
    console.error(`[pipeline] ✗ formatter: ${e.message}`, e);
    onAgentError?.("formatter", e);
    // Don't throw — formatter is enhancement, not critical.
    // The base spec is still complete without it.
    spec.formatted = null;
  }

  return spec;
}
