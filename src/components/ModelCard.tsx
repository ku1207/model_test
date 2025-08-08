"use client";

import { LlmResult } from "@/types/llm";

interface Props {
  result: LlmResult;
}

export default function ModelCard({ result }: Props) {
  const isError = "error" in result;
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 bg-white dark:bg-black/30 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold">{result.name}</div>
        <div className="text-xs text-gray-500">{result.ms} ms</div>
      </div>
      {isError ? (
        <div className="text-red-600 text-sm whitespace-pre-wrap">{"error" in result ? result.error : ""}</div>
      ) : (
        <>
          <div className="text-sm whitespace-pre-wrap leading-6">{"output" in result ? result.output : ""}</div>
          {"usage" in result && result.usage && (
            <div className="mt-2 text-xs text-gray-500 border-t pt-2">
              Usage: {JSON.stringify(result.usage)}
            </div>
          )}
        </>
      )}
    </div>
  );
}


