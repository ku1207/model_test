export type ModelId =
  | "openai-gpt5"
  | "anthropic-claude4-opus"
  | "google-gemini-2.5-pro"
  | "grok-4";

export interface ModelMeta {
  id: ModelId;
  name: string;
  provider: string;
  description?: string;
  available: boolean;
}

export interface LlmRequest {
  prompt: string;
  modelId: ModelId;
}

export interface LlmSuccessResult {
  id: ModelId;
  name: string;
  output: string;
  ms: number;
  usage?: Record<string, number | string>;
}

export interface LlmErrorResult {
  id: ModelId;
  name: string;
  error: string;
  ms: number;
}

export type LlmResult = LlmSuccessResult | LlmErrorResult;

export interface LlmModule {
  id: ModelId;
  name: string;
  provider: string;
  isAvailable: () => boolean;
  generate: (prompt: string) => Promise<LlmSuccessResult>;
}


