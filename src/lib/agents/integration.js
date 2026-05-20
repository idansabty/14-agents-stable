import { callOpenAI, parseJSON } from "../api.js";
import { INTEGRATION_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateIntegrations } from "../withRetry.js";

export async function runIntegration(context, specSoFar = {}) {
  const processBlock = specSoFar.processes
    ? `\n\n## תהליכים לבחינת חיבורים:\n${specSoFar.processes.map((p) => `- ${p.name}: ${p.systemActions?.join(", ") || ""}`).join("\n")}`
    : "";
  const baseContext = context + processBlock;

  return withRetry({
    name: "integration",
    context: baseContext,
    validate: validateIntegrations,
    run: async (ctx) => {
      const text = await callOpenAI({
        system: INTEGRATION_PROMPT,
        user: ctx,
        maxTokens: 4500,
      });
      return parseJSON(text);
    },
  });
}
