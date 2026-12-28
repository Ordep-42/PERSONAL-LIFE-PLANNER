import "server-only";

import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { tasks } from "@/db/schema";

import {
  type CreateTaskInput,
  createTaskSchema,
  type UpdateTaskInput,
  updateTaskSchema,
} from "./schema";

const uuidSchema = z.uuid();

export async function listTasks(userId: string) {
  const ownerId = uuidSchema.parse(userId);

  return db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, ownerId))
    .orderBy(tasks.date, tasks.createdAt);
}

export async function createTask(userId: string, input: CreateTaskInput) {
  const ownerId = uuidSchema.parse(userId);
  const data = createTaskSchema.parse(input);

  const [task] = await db
    .insert(tasks)
    .values({ ...data, userId: ownerId })
    .returning();

  if (!task) {
    throw new Error("Falha ao criar tarefa.");
  }

  return task;
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput,
) {
  const ownerId = uuidSchema.parse(userId);
  const id = uuidSchema.parse(taskId);
  const data = updateTaskSchema.parse(input);

  const [task] = await db
    .update(tasks)
    .set(data)
    .where(and(eq(tasks.id, id), eq(tasks.userId, ownerId)))
    .returning();

  return task ?? null;
}

export async function setTaskDone(
  userId: string,
  taskId: string,
  done: boolean,
) {
  return updateTask(userId, taskId, {
    done,
    status: done ? "done" : "todo",
  });
}

export async function deleteTask(userId: string, taskId: string) {
  const ownerId = uuidSchema.parse(userId);
  const id = uuidSchema.parse(taskId);

  const [task] = await db
    .delete(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, ownerId)))
    .returning({ id: tasks.id });

  return task ?? null;
}
