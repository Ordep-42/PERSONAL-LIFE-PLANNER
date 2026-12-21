import type {
  Routine,
  RoutineChannel,
  RoutineNotice,
  RoutineRepeat,
} from "@planner/shared/schemas/routine";
import { TIME_ZONE } from "@/lib/dates";

/**
 * Textos e contas das demandas fixas. Funções puras (só `localNowInSaoPaulo` recebe uma data).
 * Na Fase 6 isto vira agendamento de verdade (RRULE + fila de avisos).
 */

/** 0 = segunda ... 6 = domingo (mesma ordem do calendário do app). */
export const WEEKDAY_NAMES = [
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado",
  "domingo",
] as const;

export const CHANNEL_OPTIONS: ReadonlyArray<{ id: RoutineChannel; label: string }> = [
  { id: "app", label: "No app" },
  { id: "email", label: "E-mail" },
  { id: "whatsapp", label: "WhatsApp" },
];

export const REPEAT_OPTIONS: ReadonlyArray<{ value: RoutineRepeat; label: string }> = [
  { value: "mensal-dia-5", label: "Todo mês, dia 5" },
  { value: "semanal", label: "Toda semana" },
  { value: "dia-util", label: "Todo dia útil" },
];

export const NOTICE_OPTIONS: ReadonlyArray<{ value: RoutineNotice; label: string }> = [
  { value: "1-dia-e-1-hora", label: "1 dia antes e 1 hora antes" },
  { value: "1-hora", label: "Só 1 hora antes" },
  { value: "na-hora", label: "Só na hora" },
];

/** Texto do aviso na lista. Ex.: "Aviso 1 hora antes". */
export const NOTICE_TEXT: Record<RoutineNotice, string> = {
  "1-dia-e-1-hora": "1 dia antes e 1 hora antes",
  "1-hora": "1 hora antes",
  "na-hora": "na hora",
};

/** "09:00" vira "09h00". */
export function formatRoutineTime(time: string): string {
  return time.replace(":", "h");
}

/** Frase da repetição. Ex.: "Toda quarta, 19h00" ou "Todo mês, dia 5, 09h00". */
export function describeRecurrence(routine: Pick<Routine, "repeat" | "weekday" | "time">): string {
  const time = formatRoutineTime(routine.time);
  if (routine.repeat === "mensal-dia-5") return `Todo mês, dia 5, ${time}`;
  if (routine.repeat === "dia-util") return `Todo dia útil, ${time}`;
  if (routine.weekday === null) return `Toda semana, ${time}`;
  const name = WEEKDAY_NAMES[routine.weekday] ?? "semana";
  // "sábado" e "domingo" são palavras masculinas: "Todo sábado", "Todo domingo".
  const prefix = routine.weekday >= 5 ? "Todo" : "Toda";
  return `${prefix} ${name}, ${time}`;
}

/** Um momento no fuso de São Paulo, já separado em partes. */
export type LocalNow = {
  year: number;
  /** 1 = janeiro ... 12 = dezembro */
  month: number;
  day: number;
  /** 0 = segunda ... 6 = domingo */
  weekday: number;
  /** Minutos desde a meia-noite. */
  minutes: number;
};

const EN_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Converte uma data em "agora no fuso de São Paulo" (regra do CLAUDE.md, seção 6). */
export function localNowInSaoPaulo(date: Date): LocalNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "0";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: Math.max(0, EN_WEEKDAYS.indexOf(get("weekday"))),
    minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
  };
}

export type Occurrence = { day: number; month: number; weekday: number };

function toMinutes(time: string): number {
  const [hours = "0", minutes = "0"] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

/** Soma dias a uma data (ano, mês, dia) e devolve dia, mês e dia da semana. */
function addDays(now: LocalNow, days: number): Occurrence {
  const date = new Date(Date.UTC(now.year, now.month - 1, now.day + days));
  return {
    day: date.getUTCDate(),
    month: date.getUTCMonth() + 1,
    weekday: (date.getUTCDay() + 6) % 7,
  };
}

/**
 * Calcula a próxima vez de uma demanda fixa a partir de `now`.
 * (A regra de feriado ainda não entra na conta: ela chega na Fase 6.)
 */
export function nextOccurrence(
  routine: Pick<Routine, "repeat" | "weekday" | "time">,
  now: LocalNow,
): Occurrence {
  const stillToday = toMinutes(routine.time) > now.minutes;

  if (routine.repeat === "mensal-dia-5") {
    const thisMonth = now.day < 5 || (now.day === 5 && stillToday);
    const date = new Date(Date.UTC(now.year, now.month - 1 + (thisMonth ? 0 : 1), 5));
    return { day: 5, month: date.getUTCMonth() + 1, weekday: (date.getUTCDay() + 6) % 7 };
  }

  if (routine.repeat === "dia-util") {
    // Procura o primeiro dia de segunda a sexta, começando por hoje (se ainda der tempo).
    for (let offset = stillToday ? 0 : 1; offset < 8; offset++) {
      const candidate = addDays(now, offset);
      if (candidate.weekday <= 4) return candidate;
    }
    return addDays(now, 1);
  }

  const weekday = routine.weekday ?? now.weekday;
  let ahead = (weekday - now.weekday + 7) % 7;
  if (ahead === 0 && !stillToday) ahead = 7;
  return addDays(now, ahead);
}

/** "terça, 05/01" */
export function formatOccurrence(occurrence: Occurrence): string {
  const name = WEEKDAY_NAMES[occurrence.weekday] ?? "";
  const day = String(occurrence.day).padStart(2, "0");
  const month = String(occurrence.month).padStart(2, "0");
  return `${name}, ${day}/${month}`;
}
