"use client";

import { Activity, Trash2 } from "lucide-react";

import {
  cx,
  Empty,
  iconButtonClass,
  PageHeading,
  PanelTitle,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function HabitsPage() {
  const { habits, openCreate, toggleHabit, remove } = usePlanner();
  const item = findNavItem("/habitos");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel={item.addLabel}
        onAction={() => openCreate("habit")}
      />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Seus hábitos"
          sub="Marque a execução e acompanhe a sequência."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {habits.map((h) => (
            <article
              key={h.id}
              className="flex flex-col rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-muted)]/50 p-4"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--app-accent)] text-[var(--app-primary)]">
                  <Activity size={18} />
                </span>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label="Excluir hábito"
                  onClick={() => remove("habits", h.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <h3 className="mt-3 text-base font-bold text-[var(--app-text)]">
                {h.name}
              </h3>
              <p className="mt-1 flex-1 text-xs text-[var(--app-muted)]">
                {h.frequency} · Meta: {h.target} {h.unit}
              </p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--app-muted)]">
                  Sequência: {h.streak} dias
                </span>
                <button
                  type="button"
                  className={cx(
                    "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                    h.checked
                      ? "bg-[var(--app-primary)] text-white"
                      : "border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-text)] hover:border-[var(--app-primary)]",
                  )}
                  onClick={() => toggleHabit(h.id)}
                >
                  {h.checked ? "Feito hoje" : "Marcar feito"}
                </button>
              </div>
            </article>
          ))}
        </div>
        {habits.length === 0 ? (
          <Empty text="Nenhum hábito cadastrado." />
        ) : null}
      </section>
    </div>
  );
}
