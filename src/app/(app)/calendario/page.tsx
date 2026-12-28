"use client";

import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  cx,
  iconButtonClass,
  PageHeading,
  surfaceClass,
} from "@/components/ui";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";
import { fmtDate, today } from "@/modules/core/utils";

type CalendarMode = "Mês" | "Semana" | "Agenda" | "Ano";

export default function CalendarPage() {
  const { tasks, events, openCreate, remove } = usePlanner();
  const [month, setMonth] = useState(new Date());
  const [calendarMode, setCalendarMode] = useState<CalendarMode>("Mês");
  const item = findNavItem("/calendario");

  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const userEvents = events.filter((e) => e.date.startsWith(monthPrefix));
  const firstDay =
    (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
  const maxDay = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();

  const shiftMonth = (delta: number) => {
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  };

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel={item.addLabel}
        onAction={() => openCreate("event")}
      />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[var(--app-text)] capitalize">
              {month.toLocaleDateString("pt-BR", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
              Eventos e prazos registrados no seu calendário.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-muted)] p-1">
              {(["Mês", "Semana", "Agenda", "Ano"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={cx(
                    "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                    calendarMode === mode
                      ? "bg-[var(--app-surface)] text-[var(--app-primary-text)] shadow-sm"
                      : "text-[var(--app-muted)] hover:text-[var(--app-text)]",
                  )}
                  onClick={() => setCalendarMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] p-1">
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--app-muted)] hover:bg-[var(--app-surface-muted)]"
                aria-label="Mês anterior"
                onClick={() => shiftMonth(-1)}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--app-text)] hover:bg-[var(--app-surface-muted)]"
                onClick={() => setMonth(new Date())}
              >
                Hoje
              </button>
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--app-muted)] hover:bg-[var(--app-surface-muted)]"
                aria-label="Próximo mês"
                onClick={() => shiftMonth(1)}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>

        {calendarMode === "Mês" ? (
          <div className="mt-6 grid grid-cols-7 gap-1.5">
            {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map((day) => (
              <div
                key={day}
                className="pb-1 text-center text-[10px] font-semibold tracking-[0.12em] text-[var(--app-muted)]"
              >
                {day}
              </div>
            ))}
            {Array.from({ length: 42 }, (_, i) => {
              const dt = i - firstDay + 1;
              const valid = dt > 0 && dt <= maxDay;
              const ds = valid
                ? `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(dt).padStart(2, "0")}`
                : "";
              const ev = events.filter((e) => e.date === ds);
              const ts = tasks.filter((t) => t.date === ds);
              return (
                <div
                  key={valid ? ds : `empty-${dt}`}
                  className={cx(
                    "min-h-20 rounded-xl border p-1.5 sm:min-h-24",
                    valid
                      ? "border-[var(--app-border)] bg-[var(--app-surface)]"
                      : "border-transparent bg-[var(--app-surface-muted)]/30",
                    ds === today() &&
                      "border-[var(--app-primary)] ring-1 ring-[var(--app-primary)]/30",
                  )}
                >
                  <span className="block text-xs font-semibold text-[var(--app-muted)]">
                    {valid ? dt : ""}
                  </span>
                  <div className="mt-1 space-y-1">
                    {ev.slice(0, 3).map((e) => (
                      <small
                        key={e.id}
                        title={e.title}
                        className="block truncate rounded-md bg-[var(--app-accent)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--app-primary-text)]"
                      >
                        {e.time} {e.title}
                      </small>
                    ))}
                    {ts.slice(0, 2).map((t) => (
                      <small
                        key={t.id}
                        className="block truncate rounded-md bg-[var(--app-surface-muted)] px-1.5 py-0.5 text-[10px] text-[var(--app-muted)]"
                      >
                        {t.title}
                      </small>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : calendarMode === "Ano" ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }, (_, i) => {
              const monthDate = new Date(month.getFullYear(), i, 1);
              const count = events.filter(
                (e) => Number(e.date.slice(5, 7)) === monthDate.getMonth() + 1,
              ).length;
              return (
                <button
                  key={monthDate.toISOString()}
                  type="button"
                  className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 text-left transition hover:border-[var(--app-primary)]/40 hover:bg-[var(--app-surface-muted)]"
                  onClick={() => {
                    setMonth(monthDate);
                    setCalendarMode("Mês");
                  }}
                >
                  <b className="block text-sm font-semibold text-[var(--app-text)] capitalize">
                    {monthDate.toLocaleDateString("pt-BR", { month: "long" })}
                  </b>
                  <span className="mt-1 block text-xs text-[var(--app-muted)]">
                    {count} eventos
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 space-y-2">
            {(calendarMode === "Semana"
              ? Array.from({ length: 7 }, (_, i) => {
                  const d = new Date(
                    month.getFullYear(),
                    month.getMonth(),
                    month.getDate() - ((month.getDay() + 6) % 7) + i,
                  );
                  return d.toLocaleDateString("en-CA");
                })
              : Array.from({ length: 30 }, (_, i) => {
                  const d = new Date(
                    month.getFullYear(),
                    month.getMonth(),
                    i + 1,
                  );
                  return d.toLocaleDateString("en-CA");
                })
            ).map((ds) => (
              <div
                key={ds}
                className="flex flex-wrap items-start gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3"
              >
                <b className="w-32 shrink-0 text-xs font-semibold text-[var(--app-muted)]">
                  {fmtDate(ds)}
                </b>
                <div className="flex flex-1 flex-wrap gap-2 text-xs">
                  {events
                    .filter((e) => e.date === ds)
                    .map((e) => (
                      <span
                        key={e.id}
                        className="rounded-full bg-[var(--app-accent)] px-2.5 py-1 font-medium text-[var(--app-primary-text)]"
                      >
                        {e.time} · {e.title}
                      </span>
                    ))}
                  {tasks
                    .filter((t) => t.date === ds && !t.done)
                    .map((t) => (
                      <span
                        key={t.id}
                        className="rounded-full bg-[var(--app-surface-muted)] px-2.5 py-1 text-[var(--app-muted)]"
                      >
                        • {t.title}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 border-t border-[var(--app-border)] pt-4">
          <h4 className="mb-3 text-sm font-bold text-[var(--app-text)]">
            Eventos e tarefas do período
          </h4>
          <div className="space-y-2">
            {userEvents.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--app-border)] p-3 text-sm"
              >
                <b className="text-xs font-semibold text-[var(--app-primary-text)]">
                  {fmtDate(e.date)} · {e.time}
                </b>
                <span className="flex-1 font-medium text-[var(--app-text)]">
                  {e.title}
                </span>
                <small className="text-xs text-[var(--app-muted)]">
                  {e.kind}
                </small>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label="Excluir evento"
                  onClick={() => remove("events", e.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {userEvents.length === 0 ? (
              <p className="text-sm text-[var(--app-muted)]">
                Nenhum evento neste período.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
