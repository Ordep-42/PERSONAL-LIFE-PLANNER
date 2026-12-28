import Link from "next/link";

import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { TaskDialog } from "@/components/app/task-dialog";
import { TaskItem } from "@/components/app/task-item";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getTasksForUser } from "@/modules/planner/queries";

type TaskFilter = "todas" | "pendentes" | "concluidas";

const FILTERS: ReadonlyArray<{ value: TaskFilter; label: string }> = [
  { value: "todas", label: "Todas" },
  { value: "pendentes", label: "Pendentes" },
  { value: "concluidas", label: "Concluídas" },
];

const PRIORITY_RANK: Record<string, number> = {
  Alta: 0,
  Média: 1,
  Baixa: 2,
};

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter: TaskFilter =
    status === "pendentes" || status === "concluidas" ? status : "todas";

  const userId = await requireUserId();
  const { tasks, projects } = await getTasksForUser(userId);
  const item = findNavItem("/tarefas");
  const openCount = tasks.filter((task) => !task.done).length;
  const doneCount = tasks.length - openCount;
  const sortedTasks = [...tasks].sort(
    (a, b) =>
      (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3) ||
      a.date.localeCompare(b.date),
  );
  const visible = sortedTasks.filter((task) => {
    if (filter === "pendentes") {
      return !task.done;
    }
    if (filter === "concluidas") {
      return task.done;
    }
    return true;
  });

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<TaskDialog projects={projects} />}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Todas as tarefas
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {openCount} pendentes · {doneCount} concluídas
            </p>
          </div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-border bg-muted p-1">
              {FILTERS.map((option) => {
                const active = filter === option.value;
                const href =
                  option.value === "todas"
                    ? "/tarefas"
                    : `/tarefas?status=${option.value}`;
                return (
                  <Button
                    key={option.value}
                    asChild
                    size="sm"
                    variant={active ? "secondary" : "ghost"}
                    className="rounded-full"
                  >
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                    >
                      {option.label}
                    </Link>
                  </Button>
                );
              })}
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {visible.length} registros
            </span>
          </div>

          {visible.map((task) => (
            <div
              key={task.id}
              className="border-b border-border last:border-b-0"
            >
              <TaskItem task={task} showProject showBorder={false} />
              <div className="flex flex-wrap items-center gap-2 pb-3 pl-9 text-[11px] text-muted-foreground">
                <span>{task.status}</span>
                <span>·</span>
                <span>Estimativa: {task.estimate || "—"} min</span>
                {task.project ? (
                  <>
                    <span>·</span>
                    <span>Projeto: {task.project}</span>
                  </>
                ) : null}
                {task.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
          {visible.length === 0 ? (
            <EmptyState text="Nenhuma tarefa encontrada." />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
