import { LlmModule, LlmSuccessResult } from "@/types/llm";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5";
const OPENAI_REASONING_EFFORT = process.env.OPENAI_REASONING_EFFORT || "minimal";
const OPENAI_VERBOSITY = process.env.OPENAI_VERBOSITY || "medium";

async function callOpenAi(prompt: string): Promise<LlmSuccessResult> {
  const startedAt = Date.now();
  const res = await fetch(`${OPENAI_BASE_URL}/responses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: prompt,
      reasoning: {
        effort: OPENAI_REASONING_EFFORT
      },
      text: {
        verbosity: OPENAI_VERBOSITY
      }
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `OpenAI HTTP ${res.status}`);
  }

  type Gpt5OutputContentPart = { type?: string; text?: string };
  type Gpt5OutputItem = { type?: string; content?: Gpt5OutputContentPart[] };
  type GPT5Response = {
    choices?: Array<{ message?: { content?: string } }>;
    text?: string;
    content?: string;
    output?: Gpt5OutputItem[] | string;
    usage?: Record<string, number | string>;
    reasoning?: unknown;
    format?: unknown;
    verbosity?: unknown;
    [key: string]: unknown;
  };
  const json: GPT5Response = await res.json();
  
  // GPT-5 응답에서 텍스트 추출: output → content → text 경로
  let content = "";
  
  if (json.output && Array.isArray(json.output)) {
    const messageOutput = (json.output as Gpt5OutputItem[]).find((item) => item.type === "message");
    if (messageOutput?.content && Array.isArray(messageOutput.content)) {
      const textContent = messageOutput.content.find((part) => part.type === "output_text");
      if (textContent?.text && typeof textContent.text === "string") {
        content = textContent.text;
      }
    }
  }
  
  // 기존 형태도 지원 (호환성)
  if (!content) {
    if (typeof json.text === "string") {
      content = json.text;
    } else if (typeof json.content === "string") {
      content = json.content;
    } else if (json.choices?.[0]?.message?.content) {
      content = json.choices[0].message.content;
    } else {
      // 응답 전체를 문자열로 변환 (디버깅용)
      content = JSON.stringify(json, null, 2);
    }
  }
  const endedAt = Date.now();
  // usage 객체를 안전하게 처리
  const safeUsage = json.usage && typeof json.usage === 'object' 
    ? Object.fromEntries(
        Object.entries(json.usage).filter(([_, value]) => 
          typeof value === 'string' || typeof value === 'number'
        )
      )
    : undefined;

  return {
    id: "openai-gpt5",
    name: "OpenAI GPT-5",
    output: content,
    ms: endedAt - startedAt,
    usage: safeUsage,
  };
}

export const openaiModule: LlmModule = {
  id: "openai-gpt5",
  name: "OpenAI GPT-5",
  provider: "OpenAI",
  isAvailable: () => Boolean(OPENAI_API_KEY),
  generate: callOpenAi,
};


