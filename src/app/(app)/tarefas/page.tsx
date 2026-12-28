"use client";

import { useState } from "react";

import {
  cx,
  Empty,
  PageHeading,
  PanelTitle,
  surfaceClass,
  TaskRow,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function TasksPage() {
  const { tasks, openTasks, doneTasks, query, openCreate, toggleTask, remove } =
    usePlanner();
  const [taskView, setTaskView] = useState("Todas");
  const item = findNavItem("/tarefas");

  const matches = (text: string) =>
    !query || text.toLocaleLowerCase().includes(query.toLocaleLowerCase());

  const visibleTasks = tasks.filter(
    (t) =>
      (taskView === "Todas" ||
        (taskView === "Pendentes" && !t.done) ||
        (taskView === "Concluídas" && t.done)) &&
      matches(`${t.title} ${t.description} ${t.category} ${t.tags.join(" ")}`),
  );

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel={item.addLabel}
        onAction={() => openCreate("task")}
      />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Todas as tarefas"
          sub={`${openTasks.length} pendentes · ${doneTasks.length} concluídas`}
        />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-muted)] p-1">
            {["Todas", "Pendentes", "Concluídas"].map((view) => (
              <button
                key={view}
                type="button"
                className={cx(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  taskView === view
                    ? "bg-[var(--app-surface)] text-[var(--app-primary)] shadow-sm"
                    : "text-[var(--app-muted)] hover:text-[var(--app-text)]",
                )}
                onClick={() => setTaskView(view)}
              >
                {view}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-[var(--app-muted)]">
            {visibleTasks.length} registros
          </span>
        </div>

        {visibleTasks.map((t) => (
          <div
            key={t.id}
            className="border-b border-[var(--app-border)] pb-2 last:border-b-0"
          >
            <TaskRow
              task={t}
              toggle={() => toggleTask(t.id)}
              remove={() => remove("tasks", t.id)}
            />
            <div className="flex flex-wrap items-center gap-2 pt-1 pl-9 text-[11px] text-[var(--app-muted)]">
              <span>{t.status}</span>
              <span>·</span>
              <span>Estimativa: {t.estimate || "—"} min</span>
              {t.project ? (
                <>
                  <span>·</span>
                  <span>Projeto: {t.project}</span>
                </>
              ) : null}
              {t.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--app-surface-muted)] px-2 py-0.5 text-[var(--app-primary)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ))}
        {visibleTasks.length === 0 ? (
          <Empty text="Nenhuma tarefa encontrada." />
        ) : null}
      </section>
    </div>
  );
}
