import { hash } from "bcryptjs";
import { count } from "drizzle-orm";

import { db, pool } from "./index";
import {
  events,
  folders,
  goals,
  habits,
  integrationSettings,
  notes,
  preferences,
  projects,
  studies,
  tasks,
  users,
} from "./schema";

if (process.env["NODE_ENV"] === "production") {
  throw new Error("A seed não pode ser executada em produção.");
}

const DEFAULT_FOLDERS = ["Geral", "Acadêmico", "Pesquisa", "Pessoal"] as const;

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function requireRow<T>(row: T | undefined, message: string): T {
  if (!row) {
    throw new Error(message);
  }
  return row;
}

async function seed() {
  const [existing] = await db.select({ value: count() }).from(users);
  if (existing && existing.value > 0) {
    process.stdout.write("Seed ignorada: já existem usuários no banco.\n");
    return;
  }

  const password = process.env["SEED_PASSWORD"] ?? "planner-dev";
  const larissaHash = await hash(password, 12);
  const pedroHash = await hash(password, 12);

  const larissaEmail = "larissa@planner.local";
  const pedroEmail = "pedro@planner.local";
  const date = today();

  await db.transaction(async (tx) => {
    const [larissa] = await tx
      .insert(users)
      .values({
        name: "Larissa",
        email: larissaEmail,
        passwordHash: larissaHash,
      })
      .returning({ id: users.id });
    const larissaId = requireRow(larissa, "Falha ao criar usuário Larissa.").id;

    const [pedro] = await tx
      .insert(users)
      .values({
        name: "Pedro",
        email: pedroEmail,
        passwordHash: pedroHash,
      })
      .returning({ id: users.id });
    const pedroId = requireRow(pedro, "Falha ao criar usuário Pedro.").id;

    await tx
      .insert(preferences)
      .values([{ userId: larissaId }, { userId: pedroId }]);
    await tx
      .insert(integrationSettings)
      .values([{ userId: larissaId }, { userId: pedroId }]);
    await tx
      .insert(folders)
      .values([
        ...DEFAULT_FOLDERS.map((name) => ({ userId: larissaId, name })),
        ...DEFAULT_FOLDERS.map((name) => ({ userId: pedroId, name })),
      ]);

    const [project] = await tx
      .insert(projects)
      .values({
        userId: larissaId,
        name: "Personal Life Planner",
        description: "Construção da plataforma pessoal integrada.",
        color: "#78977d",
        progress: 38,
        status: "in_progress",
        deadline: "2027-02-20",
      })
      .returning({ id: projects.id });
    const projectId = requireRow(project, "Falha ao criar projeto da seed.").id;

    await tx.insert(tasks).values([
      {
        userId: larissaId,
        title: "Revisar Geometria Analítica",
        description: "Vetores, retas, planos e produto misto.",
        category: "Universidade",
        date,
        priority: "high",
        done: false,
        status: "todo",
        tags: ["estudo"],
        estimate: 60,
        actual: 0,
      },
      {
        userId: larissaId,
        title: "Organizar referências da pesquisa",
        description: "Conferir artigos e atualizar bibliografia.",
        category: "Pesquisa",
        date,
        priority: "medium",
        done: false,
        status: "in_progress",
        tags: ["pesquisa"],
        estimate: 45,
        actual: 0,
      },
      {
        userId: larissaId,
        projectId,
        title: "Planejar a próxima semana",
        description: "Revisar compromissos e distribuir tarefas.",
        category: "Pessoal",
        date,
        priority: "low",
        done: true,
        status: "done",
        tags: [],
        estimate: 20,
        actual: 15,
      },
    ]);

    await tx.insert(notes).values({
      userId: larissaId,
      title: "Ideias da semana",
      body: "Priorizar as entregas importantes, reservar blocos de concentração e deixar espaço para imprevistos.",
      tag: "Planejamento",
      notebook: "Pessoal",
    });

    await tx.insert(goals).values({
      userId: larissaId,
      title: "Manter consistência nos estudos",
      why: "Quatro sessões de estudo por semana.",
      progress: 50,
      target: "4 sessões/semana",
    });

    await tx.insert(habits).values({
      userId: larissaId,
      name: "Planejar o dia",
      frequency: "daily",
      streak: 4,
      checked: false,
      target: 1,
      unit: "vez",
    });

    await tx.insert(studies).values({
      userId: larissaId,
      title: "Revisão de vetores",
      subject: "Geometria Analítica",
      kind: "Revisão",
      date,
      minutes: 45,
      done: true,
    });

    await tx.insert(events).values({
      userId: larissaId,
      title: "Bloco de estudo",
      date,
      startTime: "09:00",
      endTime: "10:00",
      kind: "Estudo",
      description: "",
      allDay: false,
      location: "",
      tags: [],
    });
  });

  process.stdout.write(
    `Seed concluída.\nContas de desenvolvimento:\n- ${larissaEmail}\n- ${pedroEmail}\nSenha: ${password}\n`,
  );
}

try {
  await seed();
} finally {
  await pool.end();
}
