import type { Task } from "@planner/shared/schemas/task";
import { cn } from "@/lib/cn";
import { formatEstimate } from "@/lib/kanban";

type TaskCardProps = {
  task: Task;
  /** `true` na cópia que acompanha o ponteiro durante o arraste. */
  overlay?: boolean;
};

const CHIP = "rounded-full px-2.5 py-[3px] whitespace-nowrap";

/** O cartão de uma tarefa: título, o próximo passo e as etiquetas (tipo, estimativa, origem). */
export function TaskCard({ task, overlay = false }: TaskCardProps) {
  return (
    <div
      className={cn(
        "border-card-border bg-surface shadow-card rounded-inner flex flex-col gap-2.5 border p-4",
        overlay && "cursor-grabbing",
      )}
    >
      <div className="text-base leading-[1.35] font-semibold">{task.title}</div>
      <div className="text-ink-2 text-[14px] leading-[1.45]">Próximo passo: {task.nextStep}</div>
      <div className="flex flex-wrap gap-2 text-[13px]">
        <span className={cn(CHIP, "bg-chip text-ink")}>{task.tag}</span>
        <span className={cn(CHIP, "bg-bg text-ink-2")}>
          {formatEstimate(task.estimatePomodoros)}
        </span>
        <span className={cn(CHIP, "bg-bg text-ink-2")}>{task.source}</span>
      </div>
    </div>
  );
}
