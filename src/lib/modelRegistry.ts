import { ModelMeta, ModelId, LlmModule } from "@/types/llm";
import { openaiModule } from "@/lib/models/openai";
import { anthropicModule } from "@/lib/models/anthropic";
import { googleModule } from "@/lib/models/google";
import { grokModule } from "@/lib/models/grok";

const modules: LlmModule[] = [
  openaiModule,
  anthropicModule,
  googleModule,
  grokModule,
];

export function getAllModelMetas(): ModelMeta[] {
  return modules.map((m) => ({
    id: m.id,
    name: m.name,
    provider: m.provider,
    available: m.isAvailable(),
  }));
}

export function getAvailableModelMetas(): ModelMeta[] {
  return getAllModelMetas().filter((m) => m.available);
}

export function getModuleById(id: ModelId): LlmModule | undefined {
  return modules.find((m) => m.id === id);
}


