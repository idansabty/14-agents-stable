import { callClaude, parseJSON } from "../api.js";
import {
  UX_PLAN_PROMPT,
  UX_DETAIL_PROMPT,
} from "../../constants/prompts.js";

/**
 * UX Specification Agent (Claude) — 2-phase pattern.
 *
 * Phase 1: PLAN — Claude returns list of screen names + purposes only.
 * Phase 2: DETAIL — each screen gets its full 15-field spec in a separate call.
 *
 * This avoids max_tokens truncation that single-call would hit.
 * Detail calls run in parallel batches of 3 to balance speed and rate limits.
 */
export async function runUXSpec(context, specSoFar = {}) {
  // ---- Phase 1: plan the screens ----
  const reqBlock = specSoFar.functionalRequirements
    ? `\n\n## דרישות שצריך לתרגם למסכים:\n${specSoFar.functionalRequirements
        .map((r) => `- ${r.id}: ${r.description || r.title}`)
        .join("\n")}`
    : "";

  const planText = await callClaude({
    system: UX_PLAN_PROMPT,
    user: context + reqBlock,
    maxTokens: 3500,
  });
  const plan = parseJSON(planText);
  const screenList = plan.screens || [];
  console.log(`[uxSpec] phase 1: ${screenList.length} screens planned`);

  // ---- Phase 2: detail each screen in parallel ----
  const detailed = [];
  const CHUNK = 3;
  for (let i = 0; i < screenList.length; i += CHUNK) {
    const chunk = screenList.slice(i, i + CHUNK);
    console.log(
      `[uxSpec] phase 2: detailing screens ${i + 1}-${i + chunk.length}`
    );
    const results = await Promise.all(
      chunk.map(async (s) => {
        try {
          const detailText = await callClaude({
            system: UX_DETAIL_PROMPT,
            user: `${context}\n\n## המסך לפירוט:\nשם: ${s.name}\nמטרה: ${s.purpose}\nדרישות תומכות: ${(s.relatedRequirements || []).join(", ")}`,
            maxTokens: 5500,
          });
          const details = parseJSON(detailText);
          return {
            name: s.name,
            purpose: s.purpose,
            relatedRequirements: s.relatedRequirements || [],
            ...details,
          };
        } catch (e) {
          console.warn(
            `[uxSpec] failed to detail screen "${s.name}":`,
            e.message
          );
          return {
            name: s.name,
            purpose: s.purpose,
            relatedRequirements: s.relatedRequirements || [],
            entryPoint: "(לא נוצר פירוט)",
            primaryUser: "",
            mainComponents: "",
            dataDisplayed: [],
            userActions: [],
            systemResponses: [],
            formFields: [],
            validations: [],
            errorStates: [],
            emptyState: "(לא נוצר פירוט)",
            successState: "(לא נוצר פירוט)",
            navigation: [],
            permissionRules: "",
            criticalActions: [],
            uxNotes: "",
          };
        }
      })
    );
    detailed.push(...results);
  }

  return {
    screens: detailed,
    missingScreens: plan.missingScreens || [],
    assumptions: plan.assumptions || [],
    missingInfo: plan.missingInfo || [],
    confidenceScore: plan.confidenceScore ?? 7,
  };
}
