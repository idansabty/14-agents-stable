import { callClaude, parseJSON } from "../api.js";
import { STAKEHOLDER_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateStakeholders } from "../withRetry.js";

export async function runStakeholder(context, specSoFar = {}) {
  const baseContext = `${context}\n\n## הקשר מקודמים\nתקציר: ${specSoFar.executiveSummary || "(טרם)"}`;

  return withRetry({
    name: "stakeholder",
    context: baseContext,
    validate: validateStakeholders,
    run: async (ctx) => {
      const text = await callClaude({
        prefillJSON: false,
        system: STAKEHOLDER_PROMPT,
        user: ctx,
        maxTokens: 16000,
      });
      return parseJSON(text);
    },
  });
}
