import { callOpenAI, parseJSON } from "../api.js";
import { BUSINESS_STRATEGY_PROMPT } from "../../constants/prompts.js";

export async function runBusinessStrategy(context) {
  const text = await callOpenAI({
    system: BUSINESS_STRATEGY_PROMPT,
    user: context,
    maxTokens: 3500,
  });
  return parseJSON(text);
}
