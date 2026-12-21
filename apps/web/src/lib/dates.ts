/**
 * Datas no fuso America/Sao_Paulo e no formato brasileiro (regra do CLAUDE.md, seção 6).
 * Funções puras: recebem a data, não leem o relógio.
 */

export const TIME_ZONE = "America/Sao_Paulo";

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Sábado, 19 de dezembro" ou "Segunda-feira, 21 de dezembro" */
export function formatLongDate(date: Date): string {
  const weekday = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    timeZone: TIME_ZONE,
  }).format(date);
  const day = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: TIME_ZONE,
  }).format(date);
  return `${capitalize(weekday)}, ${day}`;
}

/** "20/12" */
export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: TIME_ZONE,
  }).format(date);
}

/** Hora e minuto no fuso de São Paulo. */
export function getHourMinute(date: Date): { hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIME_ZONE,
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0") % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return { hour, minute };
}

/** "14h00" */
export function formatTime(date: Date): string {
  const { hour, minute } = getHourMinute(date);
  return `${String(hour).padStart(2, "0")}h${String(minute).padStart(2, "0")}`;
}

/** "10:41" (usado no chip AGORA e em horários mono) */
export function formatClock(date: Date): string {
  const { hour, minute } = getHourMinute(date);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Segundos viram "18:42" (minutos:segundos). Usado nos cronômetros. */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
