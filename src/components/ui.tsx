"use client";

import { Check, ChevronRight, Inbox, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import type { Task } from "@/modules/core/types";
import { fmtDate } from "@/modules/core/utils";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const surfaceClass =
  "rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-sm";
export const inputClass =
  "w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3.5 py-2.5 text-sm text-[var(--app-text)] outline-none transition placeholder:text-[var(--app-muted)] focus:border-[var(--app-primary)] focus:ring-2 focus:ring-[var(--app-primary)]/20";
export const selectClass = inputClass;
export const textareaClass = `${inputClass} min-h-24 resize-y`;
export const labelClass =
  "flex flex-col gap-1.5 text-xs font-semibold tracking-wide text-[var(--app-muted)]";
export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[var(--app-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50";
export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--app-text)] transition hover:bg-[var(--app-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50";
export const iconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--app-muted)] transition hover:bg-[var(--app-surface-muted)] hover:text-[var(--app-text)]";
export const mutedClass = "text-[var(--app-muted)]";

export function Surface({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx(surfaceClass, "p-5 sm:p-6", className)}>
      {children}
    </section>
  );
}

export function PanelTitle({
  title,
  sub,
  action,
  click,
}: {
  title: string;
  sub: string;
  action?: string;
  click?: () => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-base font-bold tracking-tight text-[var(--app-text)]">
          {title}
        </h3>
        <p className="mt-1 text-sm text-[var(--app-muted)]">{sub}</p>
      </div>
      {action ? (
        <button
          type="button"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--app-primary-text)] transition hover:opacity-75"
          onClick={click}
        >
          {action}
          <ChevronRight size={15} />
        </button>
      ) : null}
    </div>
  );
}

const metricTone: Record<string, string> = {
  green: "bg-[var(--badge-green-bg)] text-[var(--badge-green-fg)]",
  lilac: "bg-[var(--badge-lilac-bg)] text-[var(--badge-lilac-fg)]",
  sand: "bg-[var(--badge-sand-bg)] text-[var(--badge-sand-fg)]",
  blue: "bg-[var(--badge-blue-bg)] text-[var(--badge-blue-fg)]",
};

export function Metric({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className={cx(surfaceClass, "p-5")}>
      <div className="flex items-start justify-between gap-4">
        <span className="text-sm font-medium text-[var(--app-muted)]">
          {label}
        </span>
        <span
          className={cx(
            "flex h-9 w-9 items-center justify-center rounded-xl",
            metricTone[tone] ?? metricTone["green"],
          )}
        >
          <Icon size={17} />
        </span>
      </div>
      <strong className="mt-4 block text-3xl font-bold tracking-tight text-[var(--app-text)]">
        {String(value).padStart(2, "0")}
      </strong>
      <small className="mt-1 block text-xs text-[var(--app-muted)]">
        {hint}
      </small>
    </div>
  );
}

const priorityTone: Record<string, string> = {
  alta: "bg-[var(--badge-high-bg)] text-[var(--badge-high-fg)]",
  média: "bg-[var(--badge-medium-bg)] text-[var(--badge-medium-fg)]",
  baixa: "bg-[var(--badge-low-bg)] text-[var(--badge-low-fg)]",
};

export function TaskRow({
  task,
  toggle,
  remove,
}: {
  task: Task;
  toggle: () => void;
  remove?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[var(--app-border)] py-3 last:border-b-0">
      <button
        type="button"
        aria-label={
          task.done ? "Marcar como pendente" : "Marcar como concluída"
        }
        className={cx(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition",
          task.done
            ? "border-[var(--app-primary)] bg-[var(--app-primary)] text-white"
            : "border-[var(--app-border)] bg-transparent hover:border-[var(--app-primary)]",
        )}
        onClick={toggle}
      >
        {task.done ? <Check size={13} /> : null}
      </button>
      <div className="min-w-0 flex-1">
        <b
          className={cx(
            "block truncate text-sm font-semibold text-[var(--app-text)]",
            task.done && "text-[var(--app-muted)] line-through",
          )}
        >
          {task.title}
        </b>
        <span className="mt-0.5 block truncate text-xs text-[var(--app-muted)]">
          {task.category} · {fmtDate(task.date)}
        </span>
      </div>
      <span
        className={cx(
          "hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex",
          priorityTone[task.priority.toLowerCase()] ??
            "bg-[var(--app-surface-muted)] text-[var(--app-muted)]",
        )}
      >
        {task.priority}
      </span>
      {remove ? (
        <button
          type="button"
          className={iconButtonClass}
          aria-label="Excluir tarefa"
          onClick={remove}
        >
          <Trash2 size={14} />
        </button>
      ) : null}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--app-border)] px-6 py-10 text-center text-sm text-[var(--app-muted)]">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--app-surface-muted)]">
        <Inbox size={20} />
      </span>
      {text}
    </div>
  );
}

export function PageHeading({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    setDateLabel(
      new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    );
  }, []);

  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="min-h-4 text-xs font-semibold tracking-[0.16em] text-[var(--app-muted)] uppercase">
          {dateLabel}
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--app-text)] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--app-muted)]">
          {description}
        </p>
      </div>
      {actionLabel && onAction ? (
        <button type="button" className={primaryButtonClass} onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={label}
      />
      <span className="relative h-6 w-11 rounded-full bg-[var(--app-border)] transition peer-checked:bg-[var(--app-primary)] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
    </label>
  );
}
