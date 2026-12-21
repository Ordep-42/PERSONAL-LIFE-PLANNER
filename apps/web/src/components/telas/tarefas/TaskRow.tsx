import { Trash2 } from "lucide-react";
import type { PersonalTask } from "@planner/shared/schemas/workspace";
import { cn } from "@/lib/cn";
import { formatIsoDate, taskCategoryLabel } from "@/lib/personal-tasks";
import { PriorityChip } from "./PriorityChip";

type TaskRowProps = {
  task: PersonalTask;
  onToggle: () => void;
  /** Sem esta função, o botão de apagar não aparece (ex.: na Visão geral). */
  onDelete?: () => void;
  /** Mostra descrição, estimativa, projeto e etiquetas. */
  detailed?: boolean;
};

/** Uma linha de tarefa: caixa de marcar, título, categoria, data e prioridade. */
export function TaskRow({ task, onToggle, onDelete, detailed = false }: TaskRowProps) {
  const details: string[] = [];
  if (detailed) {
    details.push(
      task.estimateMinutes === null ? "Sem estimativa" : `Estimativa: ${task.estimateMinutes} min`,
    );
    if (task.project) details.push(`Projeto: ${task.project}`);
  }

  return (
    <li className="border-line flex items-start gap-2 border-t py-2.5 first:border-t-0">
      {/* A caixa tem 20px, mas o rótulo em volta ocupa 44px: é a área de toque. */}
      <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
        <input
          type="checkbox"
          checked={task.done}
          onChange={onToggle}
          aria-label={`Tarefa feita: ${task.title}`}
          className="accent-accent size-5 cursor-pointer"
        />
      </label>
      <div className="min-w-0 flex-1 py-2.5">
        <div
          className={cn(
            "text-base leading-snug font-medium break-words",
            task.done && "text-ink-2 line-through",
          )}
        >
          {task.title}
        </div>
        <div className="text-muted mt-1 font-mono text-[12px]">
          {taskCategoryLabel(task)} · {formatIsoDate(task.date)}
        </div>
        {/* No celular a prioridade fica embaixo do título, para o título não ficar espremido. */}
        <div className="mt-1.5 sm:hidden">
          <PriorityChip priority={task.priority} />
        </div>
        {detailed && task.description ? (
          <p className="text-ink-2 mt-1.5 text-[14px] leading-normal break-words">
            {task.description}
          </p>
        ) : null}
        {detailed ? (
          <div className="text-ink-2 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
            <span>{task.done ? "Concluída" : "Pendente"}</span>
            {details.map((text) => (
              <span key={text}>{text}</span>
            ))}
            {task.tags.map((tag) => (
              <span key={tag} className="bg-chip text-ink rounded-full px-2 py-0.5 text-[12px]">
                #{tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1 py-1.5">
        <span className="hidden sm:inline-flex">
          <PriorityChip priority={task.priority} />
        </span>
        {onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Apagar a tarefa ${task.title}`}
            className="text-ink-2 hover:bg-surface-2 grid size-11 place-items-center rounded-full"
          >
            <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </li>
  );
}
