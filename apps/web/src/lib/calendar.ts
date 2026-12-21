/**
 * Contas do Calendário. Funções puras: recebem os dados e devolvem o resultado,
 * sem ler o relógio e sem mexer na tela. Por isso são fáceis de testar.
 */

/** Altura de 1 hora na grade da semana, em pixels (DESIGN.md 5.2). */
export const HOUR_PX = 44;
/** A grade vai das 07h até as 21h (a última linha rotulada é 20h). */
export const START_HOUR = 7;
export const END_HOUR = 21;
/** Altura total da grade: 14 horas × 44px = 616px. */
export const GRID_HEIGHT = (END_HOUR - START_HOUR) * HOUR_PX;
/** Eventos com menos de 1h24 (84 min) mostram só o título em uma linha. */
export const SHORT_EVENT_MINUTES = 84;
/** Espaço de 4px entre um evento e o próximo. */
const EVENT_GAP_PX = 4;

/** "14:30" vira 870 (minutos desde a meia-noite). */
export function timeToMinutes(time: string): number {
  const [hours = "0", minutes = "0"] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

export function eventDurationMinutes(start: string, end: string): number {
  return timeToMinutes(end) - timeToMinutes(start);
}

/** Posição vertical (top) e altura de um evento na grade, em pixels. */
export function eventBox(start: string, end: string): { top: number; height: number } {
  const startMinutes = timeToMinutes(start);
  const top = ((startMinutes - START_HOUR * 60) / 60) * HOUR_PX;
  const height = (eventDurationMinutes(start, end) / 60) * HOUR_PX - EVENT_GAP_PX;
  return { top, height: Math.max(height, 0) };
}

export function isShortEvent(start: string, end: string): boolean {
  return eventDurationMinutes(start, end) < SHORT_EVENT_MINUTES;
}

/** "08:00–17:00" */
export function formatEventRange(start: string, end: string): string {
  return `${start}–${end}`;
}

/** "14:39" vira "14h39" (formato brasileiro do projeto). */
export function formatClockBR(time: string): string {
  return time.replace(":", "h");
}

/** O evento está acontecendo no momento `now`? O fim não conta (16:00 já acabou). */
export function isHappeningNow(
  event: { date: string; start: string; end: string },
  now: { date: string; time: string },
): boolean {
  if (event.date !== now.date) return false;
  const minutes = timeToMinutes(now.time);
  return minutes >= timeToMinutes(event.start) && minutes < timeToMinutes(event.end);
}

/**
 * Posição da "linha do agora" na grade, em pixels.
 * Devolve `null` quando a hora está fora da grade (antes das 07h ou depois das 21h).
 */
export function nowLineTop(time: string): number | null {
  const minutes = timeToMinutes(time);
  if (minutes < START_HOUR * 60 || minutes > END_HOUR * 60) return null;
  return ((minutes - START_HOUR * 60) / 60) * HOUR_PX;
}

/** Rótulos e posições das linhas de hora: 07h, 08h ... 20h. */
export function hourMarks(): Array<{ label: string; top: number }> {
  const marks: Array<{ label: string; top: number }> = [];
  for (let hour = START_HOUR; hour < END_HOUR; hour++) {
    marks.push({ label: `${String(hour).padStart(2, "0")}h`, top: (hour - START_HOUR) * HOUR_PX });
  }
  return marks;
}

/**
 * Células da visão Mês, com a semana começando na segunda-feira.
 * Cada célula é o número do dia ou `null` (espaço vazio antes do dia 1 e depois do último dia).
 * @param month 1 = janeiro ... 12 = dezembro
 */
export function buildMonthCells(year: number, month: number): Array<number | null> {
  // Date.UTC não lê o relógio: só faz a conta do calendário.
  const firstWeekdaySundayFirst = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leadingBlanks = (firstWeekdaySundayFirst + 6) % 7; // segunda = 0
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
