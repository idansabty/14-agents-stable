import { callClaude, parseJSON } from "../api.js";
import { DOCUMENT_FORMATTER_PROMPT } from "../../constants/prompts.js";

/**
 * Document Formatter Agent (Claude).
 *
 * Runs LAST in the pipeline, after Documentation Agent.
 * Takes the consolidated spec and polishes it into a 20-section JSON.
 *
 * Strategy: only send a SUMMARY of the spec to Claude, not the full raw output.
 * This dramatically reduces input tokens, leaving more room for the output.
 *
 * This agent is OPTIONAL — if it fails, the pipeline continues with spec.formatted=null.
 */
export async function runDocumentFormatter(spec) {
  // Build a CONDENSED summary of the spec (not full JSON dump)
  const summary = buildCondensedSummary(spec);

  console.log("[documentFormatter] formatting consolidated spec...");

  let formatted;
  try {
    const responseText = await callClaude({
      system: DOCUMENT_FORMATTER_PROMPT,
      user: summary,
      maxTokens: 8192,
    });
    formatted = parseJSON(responseText);
  } catch (e) {
    console.warn("[documentFormatter] failed, returning passthrough:", e.message);
    // Return a minimal passthrough — let DocumentScreen fall back to spec.*
    return buildPassthroughFormatted(spec);
  }

  console.log(
    `[documentFormatter] ✓ formatted into ${Object.keys(formatted).length} sections`
  );

  return {
    metadata: formatted.metadata || defaultMetadata(spec),
    tableOfContents: formatted.tableOfContents || [],
    executiveSummary: formatted.executiveSummary || spec.executiveSummary || "",
    businessBackground: formatted.businessBackground || spec.businessContext || "",
    businessGoals: formatted.businessGoals || [],
    mvpScope: formatted.mvpScope || spec.mvpScope || { included: [], excluded: [] },
    stakeholders: formatted.stakeholders || spec.stakeholders || [],
    businessProcesses: formatted.businessProcesses || spec.processes || [],
    functionalRequirements:
      formatted.functionalRequirements || spec.functionalRequirements || [],
    nonFunctionalRequirements:
      formatted.nonFunctionalRequirements || spec.nonFunctionalRequirements || [],
    dataModel: formatted.dataModel || spec.entities || [],
    uxSpecification: formatted.uxSpecification || { screens: spec.screens || [] },
    integrations: formatted.integrations || spec.integrations || [],
    securityPermissions: formatted.securityPermissions || {},
    acceptanceCriteria:
      formatted.acceptanceCriteria || spec.acceptanceCriteria || [],
    riskRegister: formatted.riskRegister || spec.risks || [],
    businessRules: formatted.businessRules || spec.businessRules || [],
    openQuestions: formatted.openQuestions || spec.openQuestions || [],
    qaSummary: formatted.qaSummary || extractQaSummary(spec),
    finalRecommendations: formatted.finalRecommendations || {},
    mvpScopeConflicts: formatted.mvpScopeConflicts || [],
    needsClarification: formatted.needsClarification || [],
    terminologyNormalized: formatted.terminologyNormalized || [],
  };
}

function buildCondensedSummary(spec) {
  const sections = [];

  if (spec.executiveSummary) {
    sections.push(`## Executive Summary\n${spec.executiveSummary}`);
  }
  if (spec.businessContext) {
    sections.push(`## Business Context\n${spec.businessContext}`);
  }
  if (spec.objectives?.length) {
    sections.push(
      `## Goals\n${spec.objectives.map((o) => `- ${o.goal} (KPI: ${o.kpi})`).join("\n")}`
    );
  }
  if (spec.stakeholders?.length) {
    sections.push(
      `## Stakeholders (${spec.stakeholders.length})\n${spec.stakeholders
        .map((s) => `- ${s.name} [${s.category}]: ${s.roleInProcess || ""}`)
        .join("\n")}`
    );
  }
  if (spec.processes?.length) {
    sections.push(
      `## Processes (${spec.processes.length})\n${spec.processes
        .map((p) => `- ${p.name}: ${p.trigger || ""}`)
        .join("\n")}`
    );
  }
  if (spec.functionalRequirements?.length) {
    sections.push(
      `## Requirements (${spec.functionalRequirements.length})\n${spec.functionalRequirements
        .map(
          (r) =>
            `- ${r.id}: ${r.title || r.description?.slice(0, 60)} [${r.priority}]`
        )
        .join("\n")}`
    );
  }
  if (spec.entities?.length) {
    sections.push(
      `## Entities (${spec.entities.length})\n${spec.entities
        .map((e) => `- ${e.name}: ${(e.fields || []).map((f) => f.name).join(", ")}`)
        .join("\n")}`
    );
  }
  if (spec.screens?.length) {
    sections.push(
      `## Screens (${spec.screens.length})\n${spec.screens
        .map((s) => `- ${s.name}: ${s.purpose || ""}`)
        .join("\n")}`
    );
  }
  if (spec.integrations?.length) {
    sections.push(
      `## Integrations (${spec.integrations.length})\n${spec.integrations
        .map((i) => `- ${i.system}: ${i.businessPurpose || i.purpose || ""}`)
        .join("\n")}`
    );
  }
  if (spec.businessRules?.length) {
    sections.push(
      `## Business Rules\n${spec.businessRules.slice(0, 12).join("\n")}`
    );
  }
  if (spec.openQuestions?.length) {
    sections.push(`## Open Questions\n${spec.openQuestions.slice(0, 12).join("\n")}`);
  }
  if (spec.qaReview) {
    sections.push(
      `## QA Score: ${spec.qaReview.qualityScore} / Status: ${spec.qaReview.deliveryStatus}`
    );
  }

  return (
    sections.join("\n\n") +
    "\n\nעכשיו צור את ה-JSON המלוטש עם 20 הסעיפים בפורמט המוגדר. השתמש בתקציר הזה כבסיס."
  );
}

function defaultMetadata(spec) {
  const score = spec.qaReview?.qualityScore || 7;
  const gradeColor = score >= 8 ? "green" : score >= 5 ? "yellow" : "red";
  const gradeLabel =
    score >= 8 ? "מצוין" : score >= 5 ? "טוב" : "דורש שיפור";
  const status =
    spec.qaReview?.deliveryStatus === "ready"
      ? "מוכן למסירה"
      : spec.qaReview?.deliveryStatus === "needs-fixes"
      ? "טעון תיקונים"
      : "לא מוכן לפיתוח";
  const statusColor =
    status === "מוכן למסירה" ? "green" : status === "טעון תיקונים" ? "yellow" : "red";
  return {
    title: "מסמך אפיון מערכת",
    version: "1.0",
    date: new Date().toLocaleDateString("he-IL"),
    status,
    statusColor,
    qualityScore: score,
    gradeColor,
    gradeLabel,
    preparedBy: "Hybrid Multi-Agent System Analyst",
  };
}

function extractQaSummary(spec) {
  if (!spec.qaReview) return {};
  return {
    overallScore: spec.qaReview.qualityScore,
    criticalDefects: (spec.qaReview.issues || []).filter(
      (i) => i.severity === "Critical"
    ),
    highPriorityDefects: (spec.qaReview.issues || []).filter(
      (i) => i.severity === "High"
    ),
    mediumPriorityDefects: (spec.qaReview.issues || []).filter(
      (i) => i.severity === "Medium"
    ),
    recommendedCorrectionPlan: (spec.qaReview.prioritizedCorrectionPlan || []).map(
      (p) => `${p.order}. ${p.issueId} (${p.severity}, ${p.estimatedEffort})`
    ),
  };
}

function buildPassthroughFormatted(spec) {
  return {
    metadata: defaultMetadata(spec),
    tableOfContents: [],
    executiveSummary: spec.executiveSummary || "",
    businessBackground: spec.businessContext || "",
    businessGoals: spec.objectives || [],
    mvpScope: spec.mvpScope || { included: [], excluded: [] },
    stakeholders: spec.stakeholders || [],
    businessProcesses: spec.processes || [],
    functionalRequirements: spec.functionalRequirements || [],
    nonFunctionalRequirements: spec.nonFunctionalRequirements || [],
    dataModel: spec.entities || [],
    uxSpecification: { screens: spec.screens || [] },
    integrations: spec.integrations || [],
    securityPermissions: {},
    acceptanceCriteria: spec.acceptanceCriteria || [],
    riskRegister: spec.risks || [],
    businessRules: spec.businessRules || [],
    openQuestions: spec.openQuestions || [],
    qaSummary: extractQaSummary(spec),
    finalRecommendations: {},
    mvpScopeConflicts: [],
    needsClarification: [],
    terminologyNormalized: [],
  };
}
