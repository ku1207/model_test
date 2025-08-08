import { NextRequest, NextResponse } from "next/server";
import { getModuleById, getAvailableModelMetas } from "@/lib/modelRegistry";
import { LlmResult, ModelId } from "@/types/llm";

export async function POST(req: NextRequest) {
  try {
    const { prompt, models } = (await req.json()) as {
      prompt?: string;
      models?: ModelId[];
    };

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "prompt is required" },
        { status: 400 }
      );
    }

    const available = getAvailableModelMetas();
    const targetIds: ModelId[] = Array.isArray(models) && models.length > 0
      ? models
      : (available.map((m) => m.id) as ModelId[]);

    const tasks = targetIds.map(async (id) => {
      const llmModule = getModuleById(id);
      const started = Date.now();
      if (!llmModule) {
        const ended = Date.now();
        return { id, name: id, error: "Module not found", ms: ended - started } as LlmResult;
      }
      if (!llmModule.isAvailable()) {
        const ended = Date.now();
        return { id, name: llmModule.name, error: "Model not available", ms: ended - started } as LlmResult;
      }
      try {
        const res = await llmModule.generate(prompt);
        return res as LlmResult;
      } catch (err: unknown) {
        const ended = Date.now();
        const message = typeof err === "object" && err !== null && "message" in err ? String((err as { message: unknown }).message) : "Unknown error";
        return { id, name: llmModule.name, error: message, ms: ended - started } as LlmResult;
      }
    });

    const results = await Promise.all(tasks);
    return NextResponse.json({ results });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: typeof error === "object" && error !== null && "message" in error ? String((error as { message: unknown }).message) : "Unexpected error" },
      { status: 500 }
    );
  }
}


