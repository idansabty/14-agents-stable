import { callClaude, parseJSON } from "../api.js";
import { REQUIREMENTS_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateRequirements } from "../withRetry.js";

export async function runRequirements(context, specSoFar = {}) {
  const processBlock = specSoFar.processes
    ? `\n\n## תהליכים שזוהו:\n${specSoFar.processes.map((p) => "- " + p.name).join("\n")}`
    : "";
  const stakeholderBlock = specSoFar.stakeholders
    ? `\n\n## תפקידים שזוהו (השתמש בהם כ-user):\n${specSoFar.stakeholders.map((s) => "- " + s.role).join("\n")}`
    : "";
  const baseContext = context + stakeholderBlock + processBlock;

  return withRetry({
    name: "requirements",
    context: baseContext,
    validate: validateRequirements,
    run: async (ctx) => {
      const text = await callClaude({
        prefillJSON: false,
        system: REQUIREMENTS_PROMPT,
        user: ctx,
        maxTokens: 16000,
      });
      return parseJSON(text);
    },
  });
}
