"use client";

import { useState } from "react";
import type { ModelId, LlmResult } from "@/types/llm";
import ModelSelector from "./ModelSelector";

interface Props {
  onResults: (results: LlmResult[]) => void;
}

export default function PromptForm({ onResults }: Props) {
  const [prompt, setPrompt] = useState("");
  const [selectedModels, setSelectedModels] = useState<ModelId[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/llm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, models: [] }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "API Error");
      }
      onResults(json.results as LlmResult[]);
    } catch (err: unknown) {
      const message = typeof err === "object" && err !== null && "message" in err ? String((err as { message: unknown }).message) : "요청 중 오류가 발생했습니다.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      <label className="text-sm font-medium">프롬프트</label>
      <textarea
        className="w-full h-32 p-3 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-black/30 outline-none"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="하나의 프롬프트를 입력하세요"
        required
      />

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">사용할 모델 (모든 모델에서 동시 실행)</span>
        <ModelSelector selected={selectedModels} onChange={setSelectedModels} />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-black text-white dark:bg-white dark:text-black disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "요청 중…" : "실행"}
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </form>
  );
}


