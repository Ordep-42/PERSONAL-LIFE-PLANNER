import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import type { z } from "zod";

import { tasks } from "@/db/schema";

const taskRefinements = {
  title: (schema: z.ZodString) => schema.trim().min(1).max(200),
  description: (schema: z.ZodString) => schema.max(5000),
  category: (schema: z.ZodString) => schema.trim().min(1).max(80),
  date: (schema: z.ZodString) =>
    schema.regex(
      /^\d{4}-\d{2}-\d{2}$/,
      "Data deve estar no formato YYYY-MM-DD.",
    ),
  estimate: (schema: z.ZodNumber) => schema.min(0).max(100_000),
  actual: (schema: z.ZodNumber) => schema.min(0).max(100_000),
  tags: (schema: z.ZodArray<z.ZodString>) =>
    schema
      .max(20)
      .refine(
        (tags) =>
          tags.every((tag) => tag.trim().length > 0 && tag.length <= 50),
        "Cada etiqueta deve ter entre 1 e 50 caracteres.",
      ),
};

const readOnlyFields = {
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const createTaskSchema = createInsertSchema(tasks, taskRefinements)
  .omit({
    ...readOnlyFields,
    done: true,
    status: true,
  })
  .partial({
    description: true,
    category: true,
    tags: true,
    estimate: true,
    actual: true,
  });

export const updateTaskSchema = createUpdateSchema(tasks, taskRefinements).omit(
  readOnlyFields,
);

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
