import { callClaude, parseJSON } from "../api.js";
import { ACCEPTANCE_PROMPT } from "../../constants/prompts.js";
import { withRetry, validateAcceptance } from "../withRetry.js";

export async function runAcceptance(context, specSoFar = {}) {
  const mustReqs = (specSoFar.functionalRequirements || []).filter(
    (r) => r.priority === "Must"
  );
  const mustIds = mustReqs.map((r) => r.id);
  const mustList = mustReqs
    .map((r) => `${r.id}: ${r.name} — ${r.description}`)
    .join("\n");
  const baseContext = `${context}\n\n## דרישות Must שחובה לכסות (ללא יוצא מן הכלל):\n${mustList || "(אין)"}`;

  return withRetry({
    name: "acceptance",
    context: baseContext,
    validate: (out) => validateAcceptance(out, mustIds),
    run: async (ctx) => {
      const text = await callClaude({
        prefillJSON: false,
        system: ACCEPTANCE_PROMPT,
        user: ctx,
        maxTokens: 16000,
      });
      return parseJSON(text);
    },
  });
}
