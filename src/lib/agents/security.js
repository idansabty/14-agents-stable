import { callOpenAI, parseJSON } from "../api.js";
import { SECURITY_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateSecurity } from "../withRetry.js";

export async function runSecurity(context, specSoFar = {}) {
  const stakeholdersBlock = specSoFar.stakeholders
    ? `\n\n## תפקידים (חובה לכלול את כולם כ-roles):\n${specSoFar.stakeholders.map((s) => "- " + s.role).join("\n")}`
    : "";
  const entitiesBlock = specSoFar.entities
    ? `\n\n## ישויות (חובה לכלול פעולות עבור כל אחת):\n${specSoFar.entities.map((e) => "- " + e.name).join("\n")}`
    : "";
  const baseContext = context + stakeholdersBlock + entitiesBlock;

  return withRetry({
    name: "security",
    context: baseContext,
    validate: validateSecurity,
    run: async (ctx) => {
      const text = await callOpenAI({
        system: SECURITY_PROMPT,
        user: ctx,
        maxTokens: 5000,
      });
      return parseJSON(text);
    },
  });
}
