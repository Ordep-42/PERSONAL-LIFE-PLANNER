"use client";

import { Check } from "lucide-react";

import { DeleteButton } from "@/components/app/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { cn } from "@/lib/utils";
import type { Task } from "@/modules/core/types";
import { fmtDate } from "@/modules/core/utils";
import {
  deleteRecordAction,
  setTaskDoneAction,
} from "@/modules/planner/actions";

const priorityTone: Record<string, string> = {
  alta: "bg-[var(--badge-high-bg)] text-[var(--badge-high-fg)]",
  média: "bg-[var(--badge-medium-bg)] text-[var(--badge-medium-fg)]",
  baixa: "bg-[var(--badge-low-bg)] text-[var(--badge-low-fg)]",
};

export function TaskItem({
  task,
  showProject = false,
  showDelete = true,
  showBorder = true,
}: {
  task: Pick<
    Task,
    "id" | "title" | "category" | "date" | "priority" | "done"
  > & {
    project?: string;
  };
  showProject?: boolean;
  showDelete?: boolean;
  showBorder?: boolean;
}) {
  const { run, pending } = useAction();

  return (
    <div
      className={cn(
        "flex items-center gap-3 pt-3",
        showBorder ? "border-b border-border pb-3 last:border-b-0" : "pb-1",
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled={pending}
        aria-label={
          task.done ? "Marcar como pendente" : "Marcar como concluída"
        }
        className={cn(
          "size-6 shrink-0 rounded-full p-0",
          task.done && "border-primary bg-primary text-primary-foreground",
        )}
        onClick={() => {
          void run(() => setTaskDoneAction(task.id, !task.done));
        }}
      >
        {task.done ? <Check className="size-3.5" /> : null}
      </Button>
      <div className="min-w-0 flex-1">
        <b
          className={cn(
            "block truncate text-sm font-semibold text-foreground",
            task.done && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </b>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
          {task.category} · {fmtDate(task.date)}
          {showProject && task.project ? ` · ${task.project}` : ""}
        </span>
      </div>
      <Badge
        variant="secondary"
        className={cn(
          "hidden shrink-0 sm:inline-flex",
          priorityTone[task.priority.toLowerCase()],
        )}
      >
        {task.priority}
      </Badge>
      {showDelete ? (
        <DeleteButton
          ariaLabel="Excluir tarefa"
          title="Excluir tarefa?"
          description={`A tarefa "${task.title}" será removida permanentemente.`}
          onConfirm={() => deleteRecordAction("tasks", task.id)}
        />
      ) : null}
    </div>
  );
}
