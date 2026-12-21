import { reminderSchema, type Reminder } from "@planner/shared/schemas/workspace";
import { getHourMinute } from "@/lib/dates";
import { formatIsoDate, isoDateInSaoPaulo } from "@/lib/personal-tasks";

/**
 * Contas e textos dos lembretes (tela Notificações e Visão geral).
 * Funções puras: recebem a data, não leem o relógio.
 */

/** Data e hora no fuso de São Paulo, no formato AAAA-MM-DDTHH:MM. Ex.: "2026-12-21T14:05". */
export function localDateTimeInSaoPaulo(date: Date): string {
  const { hour, minute } = getHourMinute(date);
  const clock = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  return `${isoDateInSaoPaulo(date)}T${clock}`;
}

/** "2026-12-22T14:00" vira "22/12/2026 · 14h00". */
export function formatDue(due: string): string {
  const [date = "", time = ""] = due.split("T");
  const [hour = "", minute = ""] = time.split(":");
  return `${formatIsoDate(date)} · ${hour}h${minute}`;
}

/** Lembretes que ainda não foram feitos, do mais próximo para o mais distante. */
export function pendingReminders(reminders: readonly Reminder[]): Reminder[] {
  return reminders.filter((item) => !item.done).sort((a, b) => a.due.localeCompare(b.due));
}

/**
 * Lembretes que já venceram e ainda não foram avisados pelo navegador.
 * `nowLocal` no formato AAAA-MM-DDTHH:MM (o mesmo de `due`), então dá para comparar como texto.
 */
export function remindersToNotify(reminders: readonly Reminder[], nowLocal: string): Reminder[] {
  return reminders.filter((item) => !item.done && !item.notified && item.due <= nowLocal);
}

export type ReminderFormValues = { title: string; date: string; time: string };
export type ReminderFormField = keyof ReminderFormValues;

export type ReminderFormResult =
  | { ok: true; reminder: Reminder }
  | { ok: false; errors: Partial<Record<ReminderFormField, string>> };

/** Monta o lembrete a partir do formulário e valida com o schema Zod. */
export function buildReminder(values: ReminderFormValues, id: string): ReminderFormResult {
  const errors: Partial<Record<ReminderFormField, string>> = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) errors.date = "Escolha a data.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.time)) errors.time = "Escolha o horário.";

  const result = reminderSchema.safeParse({
    id,
    title: values.title.trim(),
    due: `${values.date}T${values.time}`,
    done: false,
    notified: false,
  });

  if (!result.success) {
    for (const issue of result.error.issues) {
      if (issue.path[0] === "title" && !errors.title) errors.title = issue.message;
    }
  }
  if (Object.keys(errors).length > 0 || !result.success) return { ok: false, errors };
  return { ok: true, reminder: result.data };
}
