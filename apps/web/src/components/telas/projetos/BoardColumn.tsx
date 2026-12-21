"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Column } from "@planner/shared/schemas/project";
import type { Task } from "@planner/shared/schemas/task";
import { cn } from "@/lib/cn";
import { SortableTaskCard } from "./SortableTaskCard";

type BoardColumnProps = {
  column: Column;
  tasks: readonly Task[];
};

/**
 * Uma coluna do quadro. A coluna inteira aceita cartões (useDroppable),
 * então dá para soltar um cartão mesmo quando ela está vazia.
 */
export function BoardColumn({ column, tasks }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const headingId = `coluna-${column.id}`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={cn(
        "bg-column rounded-card-sm flex flex-col gap-3 p-4",
        // Contorno enquanto um cartão está sobre a coluna (não depende só de cor: muda a borda).
        isOver ? "outline-ink outline-2 outline-dashed" : "outline-none",
      )}
    >
      <div className="flex items-center justify-between px-1">
        <h2 id={headingId} className="text-[17px] font-semibold">
          {column.name}
        </h2>
        <span className="text-muted text-[14px]">
          {tasks.length}
          <span className="visually-hidden"> {tasks.length === 1 ? "tarefa" : "tarefas"}</span>
        </span>
      </div>
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <ul className="m-0 flex min-h-11 list-none flex-col gap-3 p-0">
          {tasks.map((task) => (
            <SortableTaskCard key={task.id} task={task} />
          ))}
          {tasks.length === 0 ? (
            <li className="text-muted list-none px-1 text-[14px]">Nenhuma tarefa nesta coluna.</li>
          ) : null}
        </ul>
      </SortableContext>
    </section>
  );
}
