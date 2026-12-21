import { z } from "zod";
import { clockTimeSchema } from "./event";

/** Por onde o aviso chega. */
export const routineChannelSchema = z.enum(["app", "email", "whatsapp"]);
export type RoutineChannel = z.infer<typeof routineChannelSchema>;

/** Como a demanda se repete (as 3 opções do formulário do protótipo). */
export const routineRepeatSchema = z.enum(["mensal-dia-5", "semanal", "dia-util"]);
export type RoutineRepeat = z.infer<typeof routineRepeatSchema>;

/** Com quanto tempo de antecedência avisar. */
export const routineNoticeSchema = z.enum(["1-dia-e-1-hora", "1-hora", "na-hora"]);
export type RoutineNotice = z.infer<typeof routineNoticeSchema>;

/**
 * Demanda fixa: algo que se repete sempre no mesmo dia e hora.
 * Na Fase 6 a repetição vira uma regra RRULE e os avisos passam a ser enviados de verdade.
 */
export const routineSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  repeat: routineRepeatSchema,
  /** Dia da semana quando a repetição é semanal: 0 = segunda ... 6 = domingo. */
  weekday: z.number().int().min(0).max(6).nullable(),
  time: clockTimeSchema,
  notice: routineNoticeSchema,
  /** Se cair em feriado, avisar no dia útil anterior. */
  holidayRule: z.boolean(),
  channels: z.array(routineChannelSchema),
  /** Texto da próxima vez. Ex.: "quarta, 23/12". */
  nextText: z.string(),
});
export type Routine = z.infer<typeof routineSchema>;

/** O que o formulário "Nova demanda fixa" envia. As mensagens aparecem embaixo do campo. */
export const routineFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Escreva o que é a demanda, com pelo menos 3 letras.")
    .max(80, "Use no máximo 80 letras."),
  repeat: routineRepeatSchema,
  time: clockTimeSchema,
  notice: routineNoticeSchema,
  holidayRule: z.boolean(),
});
export type RoutineForm = z.infer<typeof routineFormSchema>;
