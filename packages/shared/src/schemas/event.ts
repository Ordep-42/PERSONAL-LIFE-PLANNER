import { z } from "zod";

/** Hora no formato 24h "HH:MM". Ex.: "14:00". */
export const clockTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato 00:00, por exemplo 09:00.");

/**
 * Tipo do evento no calendário:
 * - aula: preto com texto branco;
 * - estudo: branco com borda;
 * - fixa: vem de uma demanda fixa, aparece tracejado.
 * ("Acontecendo agora" não é um tipo: é calculado pelo horário.)
 */
export const eventKindSchema = z.enum(["aula", "estudo", "fixa"]);
export type EventKind = z.infer<typeof eventKindSchema>;

export const eventSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  kind: eventKindSchema,
  /** Dia no formato AAAA-MM-DD. */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start: clockTimeSchema,
  end: clockTimeSchema,
});
export type CalendarEvent = z.infer<typeof eventSchema>;

/** Marcação de um dia na visão Mês: prazo (preto), evento (neutro) ou agora (destaque). */
export const monthMarkSchema = z.object({
  day: z.number().int().min(1).max(31),
  title: z.string(),
  tone: z.enum(["prazo", "evento", "agora"]),
});
export type MonthMark = z.infer<typeof monthMarkSchema>;

/** Linha da lista "Hoje" na coluna direita do Calendário. */
export const agendaItemSchema = z.object({
  id: z.string(),
  time: clockTimeSchema,
  title: z.string(),
  tag: z.enum(["fixa", "agora"]),
});
export type AgendaItem = z.infer<typeof agendaItemSchema>;

/** Bloco do "Roteiro do dia" (tela Hoje). */
export const dayBlockSchema = z.object({
  id: z.string(),
  /** Horário já no formato da tela. Ex.: "08h00". */
  time: z.string(),
  title: z.string(),
  detail: z.string(),
  /** Texto do chip. Ex.: "Feito", "Agora", "Pausa". */
  tag: z.string(),
  /** feito = já passou; agora = bloco atual; depois = ainda vai acontecer. */
  state: z.enum(["feito", "agora", "depois"]),
});
export type DayBlock = z.infer<typeof dayBlockSchema>;
