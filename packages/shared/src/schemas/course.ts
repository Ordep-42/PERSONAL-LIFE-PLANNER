import { z } from "zod";

/**
 * Disciplina (tabela `Course` do ARQUITETURA.md) e seus conteúdos (`Topic`).
 * Na Fase 1 a disciplina também carrega a conversa de exemplo do tutor e as notas
 * dos simulados, porque ainda não existe banco nem IA.
 */

/** Um conteúdo da disciplina: estudado ou não. Vira uma bolinha no cartão. */
export const topicSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  studied: z.boolean(),
});
export type Topic = z.infer<typeof topicSchema>;

/** Conversa de exemplo do tutor (na Fase 5 vem da IA, com citação da fonte). */
export const tutorExampleSchema = z.object({
  question: z.string(),
  answer: z.string(),
  /** De onde a resposta saiu. Ex.: "Apostila cap. 3, p. 41". */
  citation: z.string(),
});
export type TutorExample = z.infer<typeof tutorExampleSchema>;

/** Resumo dos simulados da disciplina (tabela `QuizAttempt`, de forma resumida). */
export const quizSummarySchema = z.object({
  /** Última nota, do jeito que aparece na tela. Ex.: "7,5" ou "—". */
  lastScore: z.string(),
  /** Ex.: "20 questões · 14/12" ou "sem simulados". */
  info: z.string(),
  /** Notas dos últimos simulados, da mais antiga para a mais nova (0 a 10). */
  history: z.array(z.number().min(0).max(10)),
});
export type QuizSummary = z.infer<typeof quizSummarySchema>;

export const courseSchema = z.object({
  id: z.string(),
  /** Nome completo. Ex.: "Redes de Computadores". */
  name: z.string().min(1),
  /** Nome curto usado em "Tutor de Redes". */
  shortName: z.string().min(1),
  /** Onde é cursada. Ex.: "IMD · técnico". */
  where: z.string(),
  topics: z.array(topicSchema),
  /** Próxima avaliação, mostrada no rodapé do cartão. */
  nextAssessment: z.object({
    title: z.string(),
    /** Ex.: "em 30 dias". */
    dueText: z.string(),
    /** `true` = o chip do prazo aparece na cor de destaque. */
    highlight: z.boolean(),
  }),
  tutor: tutorExampleSchema,
  quiz: quizSummarySchema,
});
export type Course = z.infer<typeof courseSchema>;
