import { LlmModule, LlmSuccessResult } from "@/types/llm";

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const GOOGLE_MODEL = process.env.GOOGLE_MODEL || "gemini-2.5-pro";
const GOOGLE_BASE_URL = process.env.GOOGLE_BASE_URL || "https://generativelanguage.googleapis.com";

async function callGoogle(prompt: string): Promise<LlmSuccessResult> {
  const startedAt = Date.now();
  const url = `${GOOGLE_BASE_URL}/v1beta/models/${GOOGLE_MODEL}:generateContent?key=${GOOGLE_API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Google HTTP ${res.status}`);
  }

  type GoogleGenerateContentResponse = {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    usage?: Record<string, string | number>;
    [key: string]: unknown;
  };
  const json: GoogleGenerateContentResponse = await res.json();
  const content: string = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  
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
    id: "google-gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    output: content,
    ms: endedAt - startedAt,
    usage: safeUsage,
  };
}

export const googleModule: LlmModule = {
  id: "google-gemini-2.5-pro",
  name: "Gemini 2.5 Pro",
  provider: "Google",
  isAvailable: () => Boolean(GOOGLE_API_KEY),
  generate: callGoogle,
};


