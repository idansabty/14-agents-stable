import { callClaude, parseJSON } from "../api.js";
import {
  DOCUMENTATION_RULES_PROMPT,
  DOCUMENTATION_QUESTIONS_PROMPT,
  DOCUMENTATION_SCOPE_PROMPT,
  DOCUMENTATION_PROMPT,
} from "../../constants/prompts.js";

/**
 * Documentation Agent (Claude) — runs 3 PARALLEL calls for resilience.
 *
 * Each call has a focused scope (rules, questions, scope) so each output
 * stays small and well under max_tokens. If a single call fails, the others
 * still succeed — graceful degradation.
 *
 * Final fallback: if all 3 parallel calls fail, try a single combined call
 * with the legacy DOCUMENTATION_PROMPT.
 */
export async function runDocumentation(specSoFar) {
  // Condensed input — only summary, not full JSON
  const condensed = buildCondensedSpec(specSoFar);

  // Try 3 parallel calls
  const results = await Promise.allSettled([
    runOne(DOCUMENTATION_RULES_PROMPT, condensed, "rules"),
    runOne(DOCUMENTATION_QUESTIONS_PROMPT, condensed, "questions"),
    runOne(DOCUMENTATION_SCOPE_PROMPT, condensed, "scope"),
  ]);

  const [rulesRes, questionsRes, scopeRes] = results;

  const rules = rulesRes.status === "fulfilled" ? rulesRes.value : null;
  const questions =
    questionsRes.status === "fulfilled" ? questionsRes.value : null;
  const scope = scopeRes.status === "fulfilled" ? scopeRes.value : null;

  // If everything succeeded, merge
  if (rules && questions && scope) {
    console.log("[documentation] ✓ all 3 parallel calls succeeded");
    return {
      businessRules: rules.businessRules || [],
      consolidatedAssumptions: rules.consolidatedAssumptions || [],
      openQuestions: questions.openQuestions || [],
      mvpScope: scope.mvpScope || null,
      mvpInconsistencies: scope.mvpInconsistencies || [],
      confidenceScore: 8,
    };
  }

  // Partial success — return what we have
  if (rules || questions || scope) {
    console.warn("[documentation] partial success");
    return {
      businessRules: rules?.businessRules || [],
      consolidatedAssumptions: rules?.consolidatedAssumptions || [],
      openQuestions: questions?.openQuestions || [],
      mvpScope: scope?.mvpScope || null,
      mvpInconsistencies: scope?.mvpInconsistencies || [],
      confidenceScore: 6,
    };
  }

  // All 3 failed — fallback to single combined call
  console.warn("[documentation] all parallel calls failed, trying combined fallback");
  try {
    const text = await callClaude({
      system: DOCUMENTATION_PROMPT,
      user: condensed,
      maxTokens: 6000,
    });
    return parseJSON(text);
  } catch (e) {
    console.warn("[documentation] combined fallback also failed:", e.message);
    // Return empty structure — pipeline continues
    return {
      businessRules: [],
      openQuestions: [],
      mvpScope: null,
      consolidatedAssumptions: [],
      confidenceScore: 0,
    };
  }
}

async function runOne(systemPrompt, userInput, label) {
  const text = await callClaude({
    system: systemPrompt,
    user: userInput,
    maxTokens: 3000,
  });
  return parseJSON(text);
}

function buildCondensedSpec(spec) {
  const lines = [];

  if (spec.executiveSummary) {
    lines.push(`## Executive Summary\n${spec.executiveSummary}`);
  }
  if (spec.businessContext) {
    lines.push(`## Business Context\n${spec.businessContext}`);
  }
  if (spec.objectives?.length) {
    lines.push(
      `## Goals\n${spec.objectives
        .map((o) => `- ${o.goal} (KPI: ${o.kpi || "—"})`)
        .join("\n")}`
    );
  }
  if (spec.capabilityValueMap?.length) {
    lines.push(
      `## Capabilities (MVP markers)\n${spec.capabilityValueMap
        .map((c) => `- ${c.capability}: ${c.mvpInclusion || "?"}`)
        .join("\n")}`
    );
  }
  if (spec.stakeholders?.length) {
    lines.push(
      `## Stakeholders\n${spec.stakeholders
        .map((s) => `- ${s.name} [${s.category || "?"}]`)
        .join("\n")}`
    );
  }
  if (spec.processes?.length) {
    lines.push(
      `## Processes\n${spec.processes.map((p) => `- ${p.name}`).join("\n")}`
    );
  }
  if (spec.functionalRequirements?.length) {
    lines.push(
      `## Requirements\n${spec.functionalRequirements
        .map(
          (r) =>
            `- ${r.id}: ${r.title || r.description?.slice(0, 50)} [${r.priority}]`
        )
        .join("\n")}`
    );
  }
  if (spec.entities?.length) {
    lines.push(
      `## Entities\n${spec.entities.map((e) => `- ${e.name}`).join("\n")}`
    );
  }
  if (spec.integrations?.length) {
    lines.push(
      `## Integrations\n${spec.integrations
        .map((i) => `- ${i.system}: ${i.mvpPriority || "?"}`)
        .join("\n")}`
    );
  }
  if (spec.qaReview?.issues?.length) {
    const critical = spec.qaReview.issues
      .filter((i) => i.severity === "Critical")
      .slice(0, 5);
    if (critical.length) {
      lines.push(
        `## QA Critical Issues\n${critical.map((i) => `- ${i.description}`).join("\n")}`
      );
    }
  }

  return lines.join("\n\n");
}
