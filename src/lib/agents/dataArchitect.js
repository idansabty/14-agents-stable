import { callOpenAI, parseJSON } from "../api.js";
import { DATA_ARCHITECT_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateData } from "../withRetry.js";

export async function runDataArchitect(context, specSoFar = {}) {
  const reqBlock = specSoFar.functionalRequirements
    ? `\n\n## דרישות שזוהו (תכנן ישויות שיתמכו בהן):\n${specSoFar.functionalRequirements.map((r) => `${r.id}: ${r.name}`).join("\n")}`
    : "";
  const baseContext = context + reqBlock;

  return withRetry({
    name: "data",
    context: baseContext,
    validate: validateData,
    run: async (ctx) => {
      const text = await callOpenAI({
        system: DATA_ARCHITECT_PROMPT,
        user: ctx,
        maxTokens: 5500,
      });
      return parseJSON(text);
    },
  });
}
