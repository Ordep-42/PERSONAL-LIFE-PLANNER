import { z } from "zod";

/** Pergunta de quiz do fim do bloco de estudo. No banco (Fase 5) alimenta `QuizAttempt`. */
export const quizOptionSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
});
export type QuizOption = z.infer<typeof quizOptionSchema>;

export const quizQuestionSchema = z.object({
  id: z.string(),
  question: z.string().min(1),
  options: z.array(quizOptionSchema).min(2),
  /** `id` da opção certa. */
  correctOptionId: z.string(),
  /** Explicação mostrada quando a pessoa acerta. */
  feedbackRight: z.string(),
  /** Explicação mostrada quando a pessoa erra. */
  feedbackWrong: z.string(),
});
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
