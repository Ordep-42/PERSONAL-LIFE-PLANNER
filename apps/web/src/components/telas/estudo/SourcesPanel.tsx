"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import { useStudyStore } from "@/lib/store/study";

/** Fontes do caderno: a IA só responde com base nas fontes marcadas. */
export function SourcesPanel() {
  const sources = useStudyStore((s) => s.sources);
  const toggleSource = useStudyStore((s) => s.toggleSource);
  const [notice, setNotice] = useState(false);

  return (
    <Card
      as="section"
      aria-label="Fontes"
      size="sm"
      padding="sm"
      className="flex min-w-0 flex-[1_1_260px] flex-col gap-3 lg:max-w-[300px]"
    >
      <h2 className="text-[18px] font-semibold">Fontes do caderno</h2>
      <p className="text-muted text-[14px]">A IA só responde com base nestas fontes.</p>
      {sources.map((source) => (
        <label
          key={source.id}
          className="bg-surface-2 flex min-h-11 cursor-pointer items-start gap-2.5 rounded-[10px] p-2.5 text-[14px] leading-[1.4]"
        >
          <input
            type="checkbox"
            checked={source.selected}
            onChange={() => toggleSource(source.id)}
            className="mt-px size-[18px] shrink-0"
            style={{ accentColor: "var(--accent)" }}
          />
          <span className="min-w-0 flex-1">
            <strong className="block text-[15px] [overflow-wrap:anywhere]">{source.name}</strong>
            <span className="text-muted">{source.kind}</span>
          </span>
        </label>
      ))}
      <button
        type="button"
        onClick={() => setNotice(true)}
        className="border-hollow bg-surface text-ink min-h-11 rounded-full border border-dashed px-4 py-2 text-[15px]"
      >
        + Enviar arquivo (PDF, Word, .sdocx, áudio)
      </button>
      {notice ? (
        <p role="status" className="text-muted text-[14px]">
          O envio de arquivos entra na Fase 4.
        </p>
      ) : null}
    </Card>
  );
}
