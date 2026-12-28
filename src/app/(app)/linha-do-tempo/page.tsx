"use client";

import {
  PageHeading,
  PanelTitle,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";
import { fmtDate, today } from "@/modules/core/utils";

export default function TimelinePage() {
  const { events, tasks, studies, notes } = usePlanner();
  const item = findNavItem("/linha-do-tempo");
  const entries = [
    ...events.map((e) => ({
      key: `event-${e.id}`,
      date: e.date,
      title: e.title,
      detail: `Evento · ${e.kind}`,
    })),
    ...tasks
      .filter((t) => t.done)
      .map((t) => ({
        key: `task-${t.id}`,
        date: t.date,
        title: t.title,
        detail: "Tarefa concluída",
      })),
    ...studies.map((s) => ({
      key: `study-${s.id}`,
      date: s.date,
      title: s.title,
      detail: `Estudo · ${s.subject} · ${s.minutes} min`,
    })),
    ...notes.map((n) => ({
      key: `note-${n.id}`,
      date: today(),
      title: n.title,
      detail: `Nota · ${n.notebook}`,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Histórico pessoal"
          sub="Eventos, tarefas concluídas, sessões e notas em ordem cronológica."
        />
        <div className="relative space-y-5 border-l border-[var(--app-border)] pl-5">
          {entries.map((entry) => (
            <div key={entry.key} className="relative">
              <i className="absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full border-2 border-[var(--app-surface)] bg-[var(--app-primary)]" />
              <small className="block text-xs text-[var(--app-muted)]">
                {fmtDate(entry.date)} · {entry.detail}
              </small>
              <b className="mt-0.5 block text-sm font-semibold text-[var(--app-text)]">
                {entry.title}
              </b>
            </div>
          ))}
          {entries.length === 0 ? (
            <p className="text-sm text-[var(--app-muted)]">
              Nenhum registro cronológico ainda.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
