"use client";

import type { LlmResult } from "@/types/llm";
import ModelCard from "./ModelCard";

interface Props {
  results: LlmResult[];
}

export default function ResultsGrid({ results }: Props) {
  if (!results.length) return null;
  return (
    <div className="flex flex-col gap-4">
      {results.map((r) => (
        <ModelCard key={r.id} result={r} />
      ))}
    </div>
  );
}


