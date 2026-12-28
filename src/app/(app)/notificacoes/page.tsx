"use client";

import { Check, Plus, Trash2 } from "lucide-react";

import {
  Empty,
  iconButtonClass,
  PageHeading,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function NotificationsPage() {
  const { reminders, openCreate, toggleReminder, remove, notify } =
    usePlanner();
  const item = findNavItem("/notificacoes");

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      notify("Este navegador não oferece notificações.");
      return;
    }
    const permission = await Notification.requestPermission();
    notify(
      permission === "granted"
        ? "Permissão concedida."
        : "Permissão não concedida.",
    );
  };

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel="Novo lembrete"
        onAction={() => openCreate("reminder")}
      />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[var(--app-text)]">
              Central de notificações
            </h3>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
              Alertas e lembretes deste perfil.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border)] px-3 py-1.5 text-xs font-semibold text-[var(--app-primary)] hover:bg-[var(--app-surface-muted)]"
            onClick={() => openCreate("reminder")}
          >
            <Plus size={14} /> Novo lembrete
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--app-surface-muted)] p-3">
          <button
            type="button"
            className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--app-text)] transition hover:border-[var(--app-primary)]"
            onClick={() => {
              void requestPermission();
            }}
          >
            Permitir notificações do navegador
          </button>
          <span className="flex-1 text-xs text-[var(--app-muted)]">
            Notificações futuras dependem de o aplicativo estar aberto; push em
            segundo plano requer servidor.
          </span>
        </div>

        <div className="mt-4">
          {reminders.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 border-b border-[var(--app-border)] py-3 last:border-b-0"
            >
              <button
                type="button"
                aria-label={
                  r.done ? "Marcar lembrete como pendente" : "Concluir lembrete"
                }
                className={
                  r.done
                    ? "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--app-primary)] text-white"
                    : "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--app-border)] hover:border-[var(--app-primary)]"
                }
                onClick={() => toggleReminder(r.id)}
              >
                {r.done ? <Check size={14} /> : null}
              </button>
              <div className="min-w-0 flex-1">
                <b
                  className={
                    r.done
                      ? "block truncate text-sm font-semibold text-[var(--app-muted)] line-through"
                      : "block truncate text-sm font-semibold text-[var(--app-text)]"
                  }
                >
                  {r.title}
                </b>
                <span className="text-xs text-[var(--app-muted)]">
                  {new Date(r.due).toLocaleString("pt-BR")}
                </span>
              </div>
              <button
                type="button"
                className={iconButtonClass}
                aria-label="Excluir lembrete"
                onClick={() => remove("reminders", r.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          {reminders.length === 0 ? (
            <Empty text="Nenhum lembrete cadastrado." />
          ) : null}
        </div>
      </section>
    </div>
  );
}
