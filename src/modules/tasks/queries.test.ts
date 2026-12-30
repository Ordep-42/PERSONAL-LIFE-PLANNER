import { afterAll, beforeAll, describe, expect, test } from "bun:test";

import { inArray } from "drizzle-orm";

import { db, pool } from "@/db";
import { users } from "@/db/schema";

import {
  createTask,
  deleteTask,
  listTasks,
  setTaskDone,
  updateTask,
} from "./queries";

const suffix = crypto.randomUUID();
let userAId = "";
let userBId = "";

beforeAll(async () => {
  const [userA] = await db
    .insert(users)
    .values({ name: "Usuário A", email: `a-${suffix}@test.local` })
    .returning({ id: users.id });
  const [userB] = await db
    .insert(users)
    .values({ name: "Usuário B", email: `b-${suffix}@test.local` })
    .returning({ id: users.id });

  if (!userA || !userB) {
    throw new Error("Falha ao criar usuários do teste.");
  }

  userAId = userA.id;
  userBId = userB.id;
});

afterAll(async () => {
  await db.delete(users).where(inArray(users.id, [userAId, userBId]));
  await pool.end();
});

describe("queries de tarefas por usuário", () => {
  test("isola leitura, atualização e exclusão entre usuários", async () => {
    const task = await createTask(userAId, {
      title: "Tarefa privada de A",
      date: "2026-12-28",
      priority: "high",
    });

    expect(task.userId).toBe(userAId);
    expect(task.id).toMatch(/^[0-9a-f-]{36}$/);

    expect(await listTasks(userBId)).toEqual([]);
    expect((await listTasks(userAId)).map((item) => item.id)).toEqual([
      task.id,
    ]);

    expect(
      await updateTask(userBId, task.id, { title: "Invadida" }),
    ).toBeNull();
    expect(await setTaskDone(userBId, task.id, true)).toBeNull();
    expect(await deleteTask(userBId, task.id)).toBeNull();

    const untouched = await listTasks(userAId);
    expect(untouched).toHaveLength(1);
    expect(untouched[0]?.title).toBe("Tarefa privada de A");
    expect(untouched[0]?.done).toBe(false);

    const done = await setTaskDone(userAId, task.id, true);
    expect(done?.done).toBe(true);
    expect(done?.status).toBe("done");

    const updated = await updateTask(userAId, task.id, { title: "Renomeada" });
    expect(updated?.title).toBe("Renomeada");

    const removed = await deleteTask(userAId, task.id);
    expect(removed?.id).toBe(task.id);
    expect(await listTasks(userAId)).toEqual([]);
  });
});
