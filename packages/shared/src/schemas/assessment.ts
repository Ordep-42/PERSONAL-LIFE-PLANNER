import { z } from "zod";

/** Avaliação ou prazo acadêmico (tabela `Assessment` do ARQUITETURA.md). */
export const assessmentSchema = z.object({
  id: z.string(),
  /** Disciplina ligada, quando houver. */
  courseId: z.string().optional(),
  title: z.string().min(1),
  /** Data no formato ISO (AAAA-MM-DD). */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Data do jeito que aparece na tela, formato brasileiro. Ex.: "29/12". */
  dateText: z.string(),
  /** De onde vem. Ex.: "mestrado", "uninter", "imd". */
  origin: z.string(),
});
export type Assessment = z.infer<typeof assessmentSchema>;
