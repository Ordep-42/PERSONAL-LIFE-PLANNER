"use client";

import { useState } from "react";
import { studyModeAnswer } from "@planner/shared/mocks/study-mode";
import { Button, Card, Chip } from "@/components/ui";
import { MicIcon } from "./MicIcon";
import { MicPanel } from "./MicPanel";

/** Assistente de estudo: uma pergunta falada de exemplo, a resposta com citação e o microfone. */
export function StudyAssistant() {
  const [notice, setNotice] = useState("");

  return (
    <Card size="sm" padding="none" className="flex flex-col gap-3.5 p-[22px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold">Assistente de estudo</h2>
        <Chip>IA open source · servidor de vocês</Chip>
      </div>
      <p className="bg-chip flex max-w-[88%] items-start gap-2 self-end rounded-[12px_12px_4px_12px] px-3.5 py-3 text-[15px] leading-[1.45]">
        {studyModeAnswer.spoken ? (
          <span className="mt-0.5 shrink-0">
            <MicIcon size={16} />
            <span className="visually-hidden">Pergunta falada: </span>
          </span>
        ) : null}
        {studyModeAnswer.question}
      </p>
      <p className="bg-surface-2 max-w-[94%] rounded-[12px_12px_12px_4px] px-3.5 py-3 text-[15px] leading-[1.55]">
        {studyModeAnswer.answer}{" "}
        {studyModeAnswer.citations.map((citation) => (
          <span
            key={citation.id}
            className="bg-chip text-ink rounded-md px-[7px] py-px text-[13px]"
          >
            {citation.label}
          </span>
        ))}
      </p>
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setNotice("Ouvir a resposta entra na Fase 5.")}
      >
        Ouvir a resposta
      </Button>
      {notice ? (
        <p role="status" className="text-muted text-[14px]">
          {notice}
        </p>
      ) : null}
      <MicPanel />
    </Card>
  );
}
