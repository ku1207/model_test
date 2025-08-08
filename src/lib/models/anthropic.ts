import { LlmModule, LlmSuccessResult } from "@/types/llm";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_BASE_URL = process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com";
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-1-20250805";

async function callAnthropic(prompt: string): Promise<LlmSuccessResult> {
  const startedAt = Date.now();
  const res = await fetch(`${ANTHROPIC_BASE_URL}/v1/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": `${ANTHROPIC_API_KEY}`,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 5000,
      messages: [
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Anthropic HTTP ${res.status}`);
  }

  type AnthropicMessageResponse = {
    content?: Array<{ text?: string }>;
    usage?: Record<string, string | number>;
    [key: string]: unknown;
  };
  const json: AnthropicMessageResponse = await res.json();
  const content: string = json?.content?.[0]?.text ?? "";
  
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
    id: "anthropic-claude4-opus",
    name: "Claude 4 Opus",
    output: content,
    ms: endedAt - startedAt,
    usage: safeUsage,
  };
}

export const anthropicModule: LlmModule = {
  id: "anthropic-claude4-opus",
  name: "Claude 4 Opus",
  provider: "Anthropic",
  isAvailable: () => Boolean(ANTHROPIC_API_KEY),
  generate: callAnthropic,
};


