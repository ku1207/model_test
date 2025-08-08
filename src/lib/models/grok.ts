import { LlmModule, LlmSuccessResult } from "@/types/llm";

const GROK_API_KEY = process.env.GROK_API_KEY;
const GROK_BASE_URL = process.env.GROK_BASE_URL || "https://api.x.ai/v1";
const GROK_MODEL = process.env.GROK_MODEL || "grok-4";

async function callGrok(prompt: string): Promise<LlmSuccessResult> {
  const startedAt = Date.now();
  const res = await fetch(`${GROK_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROK_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROK_MODEL,
      messages: [
        { role: "system", content: "You are Grok, a helpful AI assistant." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Grok HTTP ${res.status}`);
  }

  type GrokChatCompletion = {
    choices: Array<{ message?: { content?: string } }>;
    usage?: Record<string, string | number>;
    [key: string]: unknown;
  };
  const json: GrokChatCompletion = await res.json();
  const content: string = json.choices?.[0]?.message?.content ?? "";
  
  // usage 객체를 안전하게 처리
  const safeUsage = json.usage && typeof json.usage === 'object' 
    ? Object.fromEntries(
        Object.entries(json.usage).filter(([, value]) => 
          typeof value === 'string' || typeof value === 'number'
        )
      )
    : undefined;

  const endedAt = Date.now();
  return {
    id: "grok-4",
    name: "Grok 4",
    output: content,
    ms: endedAt - startedAt,
    usage: safeUsage,
  };
}

export const grokModule: LlmModule = {
  id: "grok-4",
  name: "Grok 4",
  provider: "X.AI",
  isAvailable: () => Boolean(GROK_API_KEY),
  generate: callGrok,
};