"use client";

import { useState, type FormEvent } from "react";
import { sourceActions, sourceAnswer } from "@planner/shared/mocks/study";
import { Button, Card, Chip } from "@/components/ui";
import { MicIcon } from "@/components/telas/modo-estudo/MicIcon";

const AI_NOTICE = "As respostas com IA entram na Fase 5.";

/**
 * Painel "Pergunte às suas fontes". Na Fase 1 é só o desenho: a conversa é um exemplo fixo
 * e qualquer botão mostra o aviso de que a IA entra na Fase 5.
 */
export function AskSources() {
  const [question, setQuestion] = useState("");
  const [notice, setNotice] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(true);
  }

  return (
    <Card size="sm" padding="sm" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-[18px] font-semibold">Pergunte às suas fontes</h2>
        <Chip>IA open source</Chip>
      </div>
      <p className="bg-chip max-w-[85%] self-end rounded-[12px_12px_4px_12px] px-3.5 py-3 text-[15px] leading-[1.45]">
        {sourceAnswer.question}
      </p>
      <p className="bg-surface-2 max-w-[92%] rounded-[12px_12px_12px_4px] px-3.5 py-3 text-[15px] leading-[1.55]">
        {sourceAnswer.answer}{" "}
        {sourceAnswer.citations.map((citation) => (
          <span key={citation.id}>
            <span className="bg-chip text-ink rounded-md px-[7px] py-px text-[13px]">
              {citation.label}
            </span>{" "}
          </span>
        ))}
      </p>
      <div className="flex flex-wrap gap-2">
        {sourceActions.map((action) => (
          <Button key={action} variant="secondary" size="sm" onClick={() => setNotice(true)}>
            {action}
          </Button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-1.5">
        <label htmlFor="pergunta-fontes" className="text-muted text-[14px]">
          Sua pergunta
        </label>
        <span className="flex gap-2">
          <input
            id="pergunta-fontes"
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Escreva ou fale…"
            className="border-border bg-surface text-ink placeholder:text-muted min-h-11 min-w-0 flex-1 rounded-full border px-4 text-[15px]"
          />
          <button
            type="button"
            aria-label="Falar a pergunta"
            onClick={() => setNotice(true)}
            className="bg-accent text-on-accent flex size-11 shrink-0 items-center justify-center rounded-full border-0"
          >
            <MicIcon />
          </button>
        </span>
      </form>
      {notice ? (
        <p role="status" className="text-muted text-[14px]">
          {AI_NOTICE}
        </p>
      ) : null}
    </Card>
  );
}
