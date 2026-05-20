/**
 * API client.
 * OpenAI uses native JSON mode; Claude uses prefill technique.
 */

const OPENAI_ENDPOINT = "/api/openai";
const ANTHROPIC_ENDPOINT = "/api/anthropic";

const DEFAULT_OPENAI_MODEL = "gpt-4o";
const DEFAULT_CLAUDE_MODEL = "claude-sonnet-4-5-20250929";

/**
 * OpenAI requires the word "json" somewhere in the prompt when using
 * response_format: json_object. We guarantee this so callers can write
 * prompts naturally in any language without worrying about it.
 */
function ensureJsonKeyword(system, user) {
  const combined = `${system}\n${user}`.toLowerCase();
  if (combined.includes("json")) return { system, user };
  return {
    system: `${system}\n\n(Respond in JSON format.)`,
    user,
  };
}

export async function callOpenAI({
  system,
  user,
  maxTokens = 1500,
  model = DEFAULT_OPENAI_MODEL,
}) {
  const safe = ensureJsonKeyword(system, user);

  const response = await fetch(OPENAI_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: safe.system },
        { role: "user", content: safe.user },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(decodeError("OpenAI", response.status, errText));
  }

  const data = await response.json();
  if (data.error) throw new Error(`OpenAI: ${data.error.message}`);

  // Detect truncation
  const finishReason = data.choices?.[0]?.finish_reason;
  if (finishReason === "length") {
    console.warn(
      "[callOpenAI] response truncated (finish_reason=length). Output:",
      data.choices?.[0]?.message?.content?.slice(0, 200)
    );
    throw new Error(
      "OpenAI נחתך באמצע התשובה (max_tokens). הגדל maxTokens בקריאה."
    );
  }

  return data.choices?.[0]?.message?.content || "";
}

export async function callClaude({
  system,
  user,
  maxTokens = 1500,
  model = DEFAULT_CLAUDE_MODEL,
  prefillJSON = true,
}) {
  const messages = [{ role: "user", content: user }];
  if (prefillJSON) messages.push({ role: "assistant", content: "{" });

  const response = await fetch(ANTHROPIC_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(decodeError("Anthropic", response.status, errText));
  }

  const data = await response.json();
  if (data.error) throw new Error(`Anthropic: ${data.error.message}`);

  if (data.stop_reason === "max_tokens") {
    console.warn("[callClaude] stop_reason=max_tokens", data.content);
    throw new Error(
      "Claude נחתך באמצע התשובה (max_tokens). הגדל maxTokens בקריאה."
    );
  }

  const body = data.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  const fullText = prefillJSON ? "{" + body : body;
  console.debug("[callClaude] raw response:", fullText.slice(0, 500));
  return fullText;
}

function decodeError(provider, status, text) {
  if (status === 401) {
    return `${provider} API: שגיאת אימות (401). בדוק את ${
      provider === "OpenAI" ? "OPENAI_API_KEY" : "ANTHROPIC_API_KEY"
    } ב-.env והפעל מחדש npm run dev.`;
  }
  if (status === 404)
    return `${provider} API: דגם לא נמצא (404). שנה את הדגם ב-src/lib/api.js.`;
  if (status === 429)
    return `${provider} API: חריגה ממכסה (429). נסה שוב בעוד דקה.`;
  if (status === 400)
    return `${provider} API: בקשה שגויה (400). ${text.slice(0, 200)}`;
  return `${provider} API ${status}: ${text.slice(0, 240)}`;
}

export function parseJSON(text) {
  let cleaned = text
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const firstBracket = cleaned.indexOf("[");
  let start = -1;
  if (firstBrace === -1) start = firstBracket;
  else if (firstBracket === -1) start = firstBrace;
  else start = Math.min(firstBrace, firstBracket);

  if (start === -1) {
    console.error("[parseJSON] no JSON delimiter.\nRaw:\n", text);
    throw new Error("לא נמצא JSON בתשובה מהמודל (בדוק את הקונסול)");
  }
  cleaned = cleaned.slice(start);

  for (let end = cleaned.length; end > 0; end--) {
    try {
      return JSON.parse(cleaned.slice(0, end));
    } catch {
      /* keep trying */
    }
  }

  console.error(
    "[parseJSON] failed.\nFirst 1000:\n",
    cleaned.slice(0, 1000),
    "\nLast 200:\n",
    cleaned.slice(-200)
  );
  throw new Error("שגיאת ניתוח JSON מהמודל (בדוק את הקונסול)");
}

export function buildContext(description, conversation) {
  const convo = conversation
    .map((t) =>
      t.role === "user" ? `משתמש: ${t.content}` : `מראיין: ${t.content}`
    )
    .join("\n\n");
  return `## תיאור ראשוני של המשתמש\n${description}\n\n## שיחת בירור\n${
    convo || "(אין)"
  }\n`;
}
