"use client";

import { useState } from "react";
import PromptForm from "@/components/PromptForm";
import ResultsGrid from "@/components/ResultsGrid";
import type { LlmResult } from "@/types/llm";

export default function ClientPage() {
  const [results, setResults] = useState<LlmResult[]>([]);

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
      <h1 className="text-2xl font-bold">멀티 LLM 비교</h1>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        하나의 프롬프트를 여러 LLM에 동시에 보내고 결과를 비교합니다.
      </p>
      <PromptForm onResults={setResults} />
      <ResultsGrid results={results} />
    </div>
  );
}


