import { callOpenAI, parseJSON } from "../api.js";
import { RISK_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateRisks } from "../withRetry.js";

export async function runRisk(context, specSoFar = {}) {
  const processesBlock = specSoFar.processes
    ? `\n\n## תהליכים (חפש סיכונים בכל אחד):\n${specSoFar.processes.map((p) => "- " + p.name).join("\n")}`
    : "";
  const baseContext = context + processesBlock;

  return withRetry({
    name: "risk",
    context: baseContext,
    validate: validateRisks,
    run: async (ctx) => {
      const text = await callOpenAI({
        system: RISK_PROMPT,
        user: ctx,
        maxTokens: 6000,
      });
      return parseJSON(text);
    },
  });
}
