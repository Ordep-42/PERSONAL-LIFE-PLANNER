"use client";

import type { Course } from "@planner/shared/schemas/course";
import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

type CourseCardsProps = {
  courses: readonly Course[];
  selectedId: string;
  onSelect: (id: string) => void;
};

/*
 * No modo TDAH cada disciplina ganha uma cor própria nas bolinhas (cores por tipo, DESIGN.md
 * seção 4). Nos outros modos todas usam a cor escura padrão, como no protótipo.
 * As classes ficam escritas por extenso para o Tailwind conseguir encontrá-las.
 */
const TDAH_DOT = [
  "[[data-mode=tdah]_&]:bg-type-1",
  "[[data-mode=tdah]_&]:bg-type-2",
  "[[data-mode=tdah]_&]:bg-type-3",
] as const;

/**
 * Os cartões de disciplina funcionam como um grupo de opções (rádio):
 * Tab entra no grupo e as setas trocam a disciplina. A escolhida tem borda de 2px.
 */
export function CourseCards({ courses, selectedId, onSelect }: CourseCardsProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      next = (index + 1) % courses.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = (index - 1 + courses.length) % courses.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = courses.length - 1;
    else return;
    event.preventDefault();
    const course = courses[next];
    if (course) {
      onSelect(course.id);
      refs.current[next]?.focus();
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Disciplinas"
      className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-[18px]"
    >
      {courses.map((course, index) => {
        const selected = course.id === selectedId;
        const done = course.topics.filter((topic) => topic.studied).length;
        const total = course.topics.length;
        return (
          <button
            key={course.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(course.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "rounded-card bg-surface text-ink shadow-card flex flex-col gap-3 border-2 px-6 py-[22px] text-left",
              selected ? "border-ink" : "border-transparent",
            )}
          >
            <span className="flex w-full justify-between gap-2.5">
              <span className="label-mono">{course.where}</span>
              <span className="text-muted font-mono text-[12px]">
                {done}/{total} conteúdos
              </span>
            </span>
            <span className="text-[20px] leading-tight font-semibold">{course.name}</span>
            {/* Uma bolinha por conteúdo: cheia = estudado, vazada = falta estudar. */}
            <span aria-hidden="true" className="flex flex-wrap gap-1.5">
              {course.topics.map((topic) => (
                <span
                  key={topic.id}
                  className={cn(
                    "box-border size-3.5 rounded-full",
                    topic.studied
                      ? cn("bg-accent", TDAH_DOT[index % TDAH_DOT.length])
                      : "border-hollow border-[1.5px] bg-transparent",
                  )}
                />
              ))}
            </span>
            <span className="border-line flex w-full items-center justify-between gap-2.5 border-t pt-2.5 text-[14px]">
              <span>{course.nextAssessment.title}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 font-mono text-[12px] whitespace-nowrap",
                  course.nextAssessment.highlight ? "bg-hi text-on-hi" : "bg-chip text-ink",
                )}
              >
                {course.nextAssessment.dueText}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
