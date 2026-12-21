"use client";

import { useState } from "react";
import { studyMaterial } from "@planner/shared/mocks/study-mode";
import { Button, Card } from "@/components/ui";

/** Na Fase 1 estes botões ainda não funcionam. Cada um diz, de forma literal, quando entra. */
const ACTION_NOTICE: Record<string, string> = {
  Destacar: "Destacar trechos entra na Fase 4.",
  "Virar flashcard": "Os flashcards entram na Fase 5.",
  "Anotar à mão": "A anotação à mão entra na Fase 4.",
};

/** Material de estudo: texto grande, um trecho com marca-texto e as ações da página. */
export function StudyMaterial() {
  const [notice, setNotice] = useState("");

  return (
    <Card
      as="section"
      aria-label="Material"
      size="sm"
      padding="none"
      className="flex min-w-0 flex-[3_1_520px] flex-col gap-4 px-5 py-6 md:px-8 md:py-7"
    >
      <div className="text-muted flex flex-wrap items-center gap-2 text-[14px]">
        <span>{studyMaterial.sourceText}</span>
        <Button
          variant="secondary"
          size="sm"
          className="ml-auto"
          onClick={() => setNotice("Ouvir a página entra na Fase 5.")}
        >
          Ouvir a página
        </Button>
      </div>
      <h1 className="text-[28px] leading-tight font-semibold">{studyMaterial.title}</h1>
      <p className="text-ink-2 text-[18px] leading-[1.75]">
        {studyMaterial.before}
        <mark className="bg-hi text-on-hi rounded-[3px] px-[3px]">{studyMaterial.highlight}</mark>
        {studyMaterial.after}
      </p>
      <p className="text-ink-2 text-[18px] leading-[1.75]">{studyMaterial.continuation}</p>
      <div className="border-line flex flex-wrap gap-2.5 border-t pt-4">
        {studyMaterial.actions.map((action) => (
          <Button
            key={action}
            variant="secondary"
            onClick={() =>
              setNotice(ACTION_NOTICE[action] ?? "Este botão entra em uma fase futura.")
            }
          >
            {action}
          </Button>
        ))}
      </div>
      <p role="status" className="text-muted min-h-5 text-[14px]">
        {notice}
      </p>
    </Card>
  );
}
