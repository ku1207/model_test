"use client";

import { useEffect, useState } from "react";
import type { ModelMeta, ModelId } from "@/types/llm";

interface Props {
  selected: ModelId[];
  onChange: (ids: ModelId[]) => void;
}

export default function ModelSelector({ selected: _selected, onChange }: Props) {
  const [models, setModels] = useState<ModelMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("/api/models")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        const modelList = data.models || [];
        setModels(modelList);
        // 사용 가능한 모든 모델을 자동 선택
        const availableModelIds = modelList
          .filter((m: ModelMeta) => m.available)
          .map((m: ModelMeta) => m.id as ModelId);
        onChange(availableModelIds);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [onChange]);

  if (loading) {
    return <div className="text-sm text-gray-500">모델 목록 불러오는 중…</div>;
  }

  if (!models.length) {
    return <div className="text-sm text-gray-500">사용 가능한 모델이 없습니다. 환경 변수를 설정하세요.</div>;
  }


  return (
    <div className="flex flex-wrap gap-2">
      {models.map((m) => (
        <div
          key={m.id}
          className={`px-3 py-1 rounded-full border text-sm ${
            m.available
              ? "bg-green-500 text-white border-green-500"
              : "bg-gray-300 text-gray-600 border-gray-300 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-700"
          }`}
          title={m.available ? `${m.provider} - 사용 중` : `${m.provider} (환경 변수 필요)`}
        >
          {m.name} {m.available ? "✓" : "✗"}
        </div>
      ))}
    </div>
  );
}


