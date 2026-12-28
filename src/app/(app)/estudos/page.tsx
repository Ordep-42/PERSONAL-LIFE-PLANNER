"use client";

import { Check, Trash2 } from "lucide-react";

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
import { fmtDate } from "@/modules/core/utils";

export default function StudiesPage() {
  const { studies, query, openCreate, toggleStudy, remove } = usePlanner();
  const item = findNavItem("/estudos");
  const matches = (text: string) =>
    !query || text.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const visible = studies.filter((s) => matches(`${s.title} ${s.subject}`));

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel={item.addLabel}
        onAction={() => openCreate("study")}
      />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Sessões de estudo"
          sub={`${studies.filter((s) => s.done).length} concluídas de ${studies.length} sessões`}
        />
        {visible.map((s) => (
          <div
            key={s.id}
            className="flex items-center gap-3 border-b border-[var(--app-border)] py-3 last:border-b-0"
          >
            <button
              type="button"
              aria-label={
                s.done ? "Marcar sessão como pendente" : "Concluir sessão"
              }
              className={cx(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition",
                s.done
                  ? "border-[var(--app-primary)] bg-[var(--app-primary)] text-white"
                  : "border-[var(--app-border)] hover:border-[var(--app-primary)]",
              )}
              onClick={() => toggleStudy(s.id)}
            >
              {s.done ? <Check size={14} /> : null}
            </button>
            <div className="min-w-0 flex-1">
              <b
                className={cx(
                  "block truncate text-sm font-semibold text-[var(--app-text)]",
                  s.done && "text-[var(--app-muted)] line-through",
                )}
              >
                {s.title}
              </b>
              <span className="mt-0.5 block truncate text-xs text-[var(--app-muted)]">
                {s.subject} · {s.kind} · {s.minutes} minutos · {fmtDate(s.date)}
              </span>
            </div>
            <button
              type="button"
              className={iconButtonClass}
              aria-label="Excluir sessão"
              onClick={() => remove("studies", s.id)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {visible.length === 0 ? (
          <Empty text="Nenhuma sessão cadastrada." />
        ) : null}
      </section>
    </div>
  );
}
