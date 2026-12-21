import { describe, expect, it } from "vitest";
import type { Automation, PersonalTask } from "@planner/shared/schemas/workspace";
import { runAutomations } from "./automations";

function rule(patch: Partial<Automation>): Automation {
  return {
    id: "au",
    name: "Avisar",
    trigger: "tarefa-vence-hoje",
    action: "criar-lembrete",
    enabled: true,
    ...patch,
  };
}

function task(patch: Partial<PersonalTask>): PersonalTask {
  return {
    id: "t",
    title: "Tarefa",
    description: "",
    inbox: false,
    category: "",
    priority: "media",
    date: "2026-12-21",
    done: false,
    estimateMinutes: null,
    project: "",
    tags: [],
    ...patch,
  };
}

const today = "2026-12-21";

describe("runAutomations", () => {
  it("avisa quando não há regras", () => {
    expect(runAutomations([], [task({})], today)).toEqual({
      reminderTitles: [],
      message: "Não há regras. Crie uma regra antes de executar.",
    });
  });

  it("não cria nada quando todas as regras estão desligadas", () => {
    const run = runAutomations([rule({ enabled: false })], [task({})], today);
    expect(run.reminderTitles).toEqual([]);
    expect(run.message).toBe("Nenhuma regra está ligada. Nenhum lembrete foi criado.");
  });

  it("não cria nada quando nenhuma tarefa pendente vence hoje", () => {
    const tasks = [task({ date: "2026-12-22" }), task({ done: true })];
    const run = runAutomations([rule({})], tasks, today);
    expect(run.reminderTitles).toEqual([]);
    expect(run.message).toBe("Nenhuma tarefa pendente vence hoje. Nenhum lembrete foi criado.");
  });

  it("cria um lembrete por regra ligada, com a quantidade de tarefas", () => {
    const rules = [
      rule({ id: "a", name: "Regra A" }),
      rule({ id: "b", name: "Regra B", enabled: false }),
    ];
    const tasks = [task({ id: "1" }), task({ id: "2" })];
    expect(runAutomations(rules, tasks, today)).toEqual({
      reminderTitles: ["Regra A: 2 tarefas vencem hoje"],
      message: "1 regra executada. 1 lembrete criado em Notificações.",
    });
  });

  it("usa o singular com uma tarefa", () => {
    const run = runAutomations([rule({ name: "Regra A" })], [task({})], today);
    expect(run.reminderTitles).toEqual(["Regra A: 1 tarefa vence hoje"]);
  });
});
