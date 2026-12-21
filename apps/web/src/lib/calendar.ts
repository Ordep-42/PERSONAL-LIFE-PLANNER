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

/** Menor pedaço da grade que um evento ocupa: meia hora. */
const MIN_BOX_MINUTES = 30;

/**
 * Posição vertical (top) e altura de um evento na grade, em pixels.
 * A grade só vai das 07h às 21h. Um evento criado pela pessoa pode começar antes ou
 * terminar depois: nesse caso a caixa é cortada na borda da grade (o horário escrito
 * dentro dela continua o verdadeiro).
 */
export function eventBox(start: string, end: string): { top: number; height: number } {
  const gridStart = START_HOUR * 60;
  const gridEnd = END_HOUR * 60;
  const startMinutes = Math.min(
    Math.max(timeToMinutes(start), gridStart),
    gridEnd - MIN_BOX_MINUTES,
  );
  const endMinutes = Math.min(
    Math.max(timeToMinutes(end), startMinutes + MIN_BOX_MINUTES),
    gridEnd,
  );
  const top = ((startMinutes - gridStart) / 60) * HOUR_PX;
  const height = ((endMinutes - startMinutes) / 60) * HOUR_PX - EVENT_GAP_PX;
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

/* ---------- Mês, ano e agenda (visões que vieram do app do grupo) ---------- */

/** Um mês do calendário. `month`: 1 = janeiro ... 12 = dezembro. */
export type YearMonth = { year: number; month: number };

const MONTH_NAMES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
] as const;

const WEEKDAY_NAMES = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
] as const;

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Nome do mês em minúsculas. Ex.: 12 vira "dezembro". */
export function monthWord(month: number): string {
  return MONTH_NAMES[month - 1] ?? "";
}

/** "Dezembro de 2026" */
export function monthName({ year, month }: YearMonth): string {
  return `${capitalize(monthWord(month))} de ${year}`;
}

/** Anda `delta` meses para frente (positivo) ou para trás (negativo). */
export function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (((index % 12) + 12) % 12) + 1 };
}

/** "2026-12-21" vira { year: 2026, month: 12, day: 21 }. */
export function parseIsoDate(date: string): { year: number; month: number; day: number } {
  const [year = "0", month = "0", day = "0"] = date.split("-");
  return { year: Number(year), month: Number(month), day: Number(day) };
}

/** A data (AAAA-MM-DD) cai neste mês? */
export function isInMonth(date: string, { year, month }: YearMonth): boolean {
  const parsed = parseIsoDate(date);
  return parsed.year === year && parsed.month === month;
}

/** "2026-12-21" vira "21/12". */
export function formatShortDateBR(date: string): string {
  const { month, day } = parseIsoDate(date);
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}`;
}

/** "2026-12-21" vira "Segunda-feira, 21 de dezembro". */
export function formatDayLabelBR(date: string): string {
  const { year, month, day } = parseIsoDate(date);
  // Date.UTC não lê o relógio: só descobre o dia da semana daquela data.
  const weekday = WEEKDAY_NAMES[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] ?? "";
  return `${capitalize(weekday)}, ${day} de ${monthWord(month)}`;
}

/** Quantos eventos existem em cada mês do ano. Devolve 12 números (janeiro a dezembro). */
export function countEventsByMonth(dates: readonly string[], year: number): number[] {
  const counts = Array.from({ length: 12 }, () => 0);
  for (const date of dates) {
    const parsed = parseIsoDate(date);
    if (parsed.year === year && parsed.month >= 1 && parsed.month <= 12) {
      counts[parsed.month - 1] = (counts[parsed.month - 1] ?? 0) + 1;
    }
  }
  return counts;
}

/** "Nenhum evento", "1 evento", "3 eventos". */
export function eventCountText(count: number): string {
  if (count === 0) return "Nenhum evento";
  return count === 1 ? "1 evento" : `${count} eventos`;
}

/**
 * Recuo de cada evento de um dia na grade da semana. Um evento que começa enquanto
 * outro ainda não acabou ganha recuo (1, 2 ou 3), para não esconder o de baixo.
 * Devolve os eventos em ordem de início (os mais recuados ficam por cima).
 */
export function layoutDayEvents<T extends { start: string; end: string }>(
  events: readonly T[],
): Array<{ event: T; indent: number }> {
  const sorted = [...events].sort(
    (a, b) =>
      timeToMinutes(a.start) - timeToMinutes(b.start) ||
      timeToMinutes(b.end) - timeToMinutes(a.end),
  );
  const placed: Array<{ event: T; indent: number }> = [];
  for (const event of sorted) {
    const start = timeToMinutes(event.start);
    const overlapping = placed.filter((other) => timeToMinutes(other.event.end) > start);
    const indent = Math.min(
      overlapping.reduce((max, other) => Math.max(max, other.indent + 1), 0),
      3,
    );
    placed.push({ event, indent });
  }
  return placed;
}

/** Linha de evento na visão Agenda. */
export type AgendaEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  /** Local ou tipo, quando existir. */
  detail: string;
  /** `true` = criado pela pessoa (pode ser apagado). */
  userCreated: boolean;
};

export type AgendaDay = {
  date: string;
  label: string;
  events: AgendaEvent[];
  tasks: Array<{ id: string; title: string }>;
};

/**
 * Dias de um mês que têm evento ou tarefa pendente, em ordem.
 * Dias sem nada não entram na lista.
 */
export function buildAgendaDays(
  shown: YearMonth,
  events: ReadonlyArray<AgendaEvent & { date: string }>,
  tasks: ReadonlyArray<{ id: string; title: string; date: string }>,
): AgendaDay[] {
  const byDate = new Map<string, AgendaDay>();
  const dayOf = (date: string): AgendaDay => {
    let day = byDate.get(date);
    if (!day) {
      day = { date, label: formatDayLabelBR(date), events: [], tasks: [] };
      byDate.set(date, day);
    }
    return day;
  };
  for (const { date, ...event } of events) {
    if (isInMonth(date, shown)) dayOf(date).events.push(event);
  }
  for (const { date, ...task } of tasks) {
    if (isInMonth(date, shown)) dayOf(date).tasks.push(task);
  }
  const days = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  for (const day of days) {
    day.events.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  }
  return days;
}
