import { z } from "zod";

/**
 * Membro do grupo de estudo.
 * O "schema" (Zod) descreve o formato do dado e também valida.
 * O "type" (TypeScript) é tirado do schema, então os dois nunca ficam diferentes.
 */
export const memberStatusSchema = z.enum(["em-foco", "disponivel", "pausa", "nao-perturbe"]);
export type MemberStatus = z.infer<typeof memberStatusSchema>;

export const memberSchema = z.object({
  id: z.string(),
  /** Nome que aparece na tela. Nos dados de exemplo: "Gleydson", "[Amigo 1]"... */
  name: z.string().min(1),
  /** Iniciais do avatar. */
  initials: z.string().min(1).max(2),
  status: memberStatusSchema,
  /** Texto do status, do jeito que aparece na tela. Ex.: "Em foco até 11h30". */
  statusText: z.string(),
});
export type Member = z.infer<typeof memberSchema>;
