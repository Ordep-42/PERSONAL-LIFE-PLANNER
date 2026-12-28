"use client";

import { Target, Trash2 } from "lucide-react";

import {
  Empty,
  iconButtonClass,
  PageHeading,
  PanelTitle,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function GoalsPage() {
  const { goals, openCreate, updateGoalProgress, remove } = usePlanner();
  const item = findNavItem("/metas");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel={item.addLabel}
        onAction={() => openCreate("goal")}
      />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Objetivos em acompanhamento"
          sub="Atualize o progresso conforme avançar."
        />
        <div className="space-y-4">
          {goals.map((g) => (
            <div
              key={g.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--app-border)] p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--app-accent)] text-[var(--app-primary)]">
                <Target size={18} />
              </div>
              <div className="min-w-48 flex-1">
                <b className="block text-sm font-semibold text-[var(--app-text)]">
                  {g.title}
                </b>
                <span className="text-xs text-[var(--app-muted)]">{g.why}</span>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--app-surface-muted)]">
                  <i
                    className="block h-full rounded-full bg-[var(--app-primary)]"
                    style={{ width: `${g.progress}%` }}
                  />
                </div>
                <small className="mt-1 block text-[11px] text-[var(--app-muted)]">
                  {g.target}
                </small>
              </div>
              <strong className="w-12 text-right text-lg font-bold text-[var(--app-text)]">
                {g.progress}%
              </strong>
              <input
                aria-label="Progresso"
                type="range"
                min="0"
                max="100"
                value={g.progress}
                className="w-32"
                onChange={(e) =>
                  updateGoalProgress(g.id, Number(e.target.value))
                }
              />
              <button
                type="button"
                className={iconButtonClass}
                aria-label="Excluir meta"
                onClick={() => remove("goals", g.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        {goals.length === 0 ? <Empty text="Nenhuma meta cadastrada." /> : null}
      </section>
    </div>
  );
}
