import { callOpenAI, parseJSON, buildContext } from "../api.js";
import { ORCHESTRATOR_PROMPT } from "../../constants/prompts.js";

export async function runOrchestrator(description, conversation) {
  const text = await callOpenAI({
    system: ORCHESTRATOR_PROMPT,
    user: buildContext(description, conversation),
    maxTokens: 2500,
  });
  return parseJSON(text);
}
