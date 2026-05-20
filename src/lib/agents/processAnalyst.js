import { callOpenAI, parseJSON } from "../api.js";
import { PROCESS_ANALYST_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateProcesses } from "../withRetry.js";

export async function runProcessAnalyst(context, specSoFar = {}) {
  const stakeholdersBlock = specSoFar.stakeholders
    ? `\n\n## בעלי עניין שזוהו:\n${specSoFar.stakeholders.map((s) => "- " + s.role).join("\n")}`
    : "";
  const baseContext = context + stakeholdersBlock;

  return withRetry({
    name: "process",
    context: baseContext,
    validate: validateProcesses,
    run: async (ctx) => {
      const text = await callOpenAI({
        system: PROCESS_ANALYST_PROMPT,
        user: ctx,
        maxTokens: 5500,
      });
      return parseJSON(text);
    },
  });
}
