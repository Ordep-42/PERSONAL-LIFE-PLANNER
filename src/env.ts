import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z
      .url("DATABASE_URL deve ser uma URL válida.")
      .refine(
        (value) =>
          value.startsWith("postgres://") || value.startsWith("postgresql://"),
        "DATABASE_URL deve usar o protocolo postgres:// ou postgresql://.",
      ),
    AUTH_SECRET: z
      .string("AUTH_SECRET é obrigatória.")
      .min(32, "AUTH_SECRET deve ter pelo menos 32 caracteres."),
  },
  client: {},
  runtimeEnv: {
    DATABASE_URL: process.env["DATABASE_URL"],
    AUTH_SECRET: process.env["AUTH_SECRET"],
  },
  emptyStringAsUndefined: true,
});
