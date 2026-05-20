import { callOpenAI, parseJSON } from "../api.js";
import { QA_PROMPT } from "../../constants/prompts.js";

export async function runQAReview(specSoFar) {
  const text = await callOpenAI({
    system: QA_PROMPT,
    user: `הנה האפיון המלא לבדיקה:\n\n${JSON.stringify(specSoFar, null, 2).slice(0, 12000)}`,
    maxTokens: 4500,
  });
  return parseJSON(text);
}
