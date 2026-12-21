"use client";

import type { Course } from "@planner/shared/schemas/course";
import { useState, type FormEvent } from "react";
import { StatusNotice } from "@/components/telas/biblioteca/StatusNotice";
import { Button, Card, Chip } from "@/components/ui";

const TUTOR_NOTICE = "O tutor com IA entra na Fase 5. Por enquanto, esta conversa é um exemplo.";

const ACTIONS = ["Gerar resumo", "10 questões", "Simulado", "Flashcards"] as const;

type TutorPanelProps = { course: Course };

/**
 * Tutor da disciplina. Na Fase 1 a conversa é fixa (vem dos dados de exemplo) e os botões
 * só mostram um aviso: a IA de verdade entra na Fase 5.
 */
export function TutorPanel({ course }: TutorPanelProps) {
  const [question, setQuestion] = useState("");
  const [notice, setNotice] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(TUTOR_NOTICE);
  }

  return (
    <Card
      as="section"
      aria-label="Tutor da disciplina"
      className="flex min-w-0 flex-[3_1_520px] flex-col gap-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-[20px] font-semibold">Tutor de {course.shortName}</h2>
        <Chip mono className="text-ink px-2.5">
          conhece só os materiais desta disciplina
        </Chip>
      </div>

      <p className="bg-accent text-on-accent max-w-[80%] self-end rounded-[16px_16px_4px_16px] px-4 py-3 text-[15px] leading-[1.45]">
        <span className="visually-hidden">Você perguntou: </span>
        {course.tutor.question}
      </p>
      <p className="bg-surface-2 max-w-[92%] rounded-[16px_16px_16px_4px] px-4 py-3.5 text-[15px] leading-[1.6]">
        <span className="visually-hidden">O tutor respondeu: </span>
        {course.tutor.answer}{" "}
        <span className="bg-hi text-on-hi rounded-md px-[7px] py-px font-mono text-[11px]">
          <span className="visually-hidden">Fonte: </span>
          {course.tutor.citation}
        </span>
      </p>

      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((action) => (
          <Button
            key={action}
            variant="secondary"
            size="sm"
            onClick={() => setNotice(TUTOR_NOTICE)}
          >
            {action}
          </Button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <label htmlFor="pergunta-tutor" className="visually-hidden">
          Pergunta para o tutor
        </label>
        <input
          id="pergunta-tutor"
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={`Pergunte ou fale sobre ${course.shortName}…`}
          className="border-border bg-surface text-ink placeholder:text-muted min-h-12 min-w-0 flex-1 rounded-full border px-4 text-[15px]"
        />
        <button
          type="button"
          aria-label="Falar a pergunta"
          onClick={() => setNotice(TUTOR_NOTICE)}
          className="bg-cta text-on-cta flex size-12 shrink-0 items-center justify-center rounded-full"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
      </form>

      <StatusNotice message={notice} />
    </Card>
  );
}
