import { describe, expect, it } from "vitest";
import type { PersonalTask } from "@planner/shared/schemas/workspace";
import {
  buildTask,
  completionPercent,
  filterTasks,
  formatIsoDate,
  isoDateInSaoPaulo,
  parseTags,
  taskCategoryLabel,
  topPriorities,
  type TaskFormValues,
} from "./personal-tasks";

function task(patch: Partial<PersonalTask>): PersonalTask {
  return {
    id: "t",
    title: "Tarefa",
    description: "",
    inbox: false,
    category: "Mestrado",
    priority: "media",
    date: "2026-12-21",
    done: false,
    estimateMinutes: null,
    project: "",
    tags: [],
    ...patch,
  };
}

const form: TaskFormValues = {
  title: "Ler artigo",
  description: "",
  date: "2026-12-22",
  category: "Mestrado",
  priority: "alta",
  project: "",
  estimate: "",
  tags: "",
};

describe("isoDateInSaoPaulo", () => {
  it("usa o dia de São Paulo, não o do fuso UTC", () => {
    // 02h00 UTC do dia 22 ainda é 23h00 do dia 21 em São Paulo.
    expect(isoDateInSaoPaulo(new Date("2026-12-22T02:00:00Z"))).toBe("2026-12-21");
  });
});

describe("formatIsoDate", () => {
  it("escreve a data no formato brasileiro", () => {
    expect(formatIsoDate("2026-12-21")).toBe("21/12/2026");
  });
  it("devolve o texto quando não é uma data", () => {
    expect(formatIsoDate("amanhã")).toBe("amanhã");
  });
});

describe("filterTasks", () => {
  const tasks = [task({ id: "a" }), task({ id: "b", done: true })];
  it("separa pendentes e concluídas", () => {
    expect(filterTasks(tasks, "todas")).toHaveLength(2);
    expect(filterTasks(tasks, "pendentes").map((t) => t.id)).toEqual(["a"]);
    expect(filterTasks(tasks, "concluidas").map((t) => t.id)).toEqual(["b"]);
  });
});

describe("topPriorities", () => {
  it("põe a prioridade alta primeiro, depois a data mais próxima, e ignora as feitas", () => {
    const tasks = [
      task({ id: "baixa", priority: "baixa", date: "2026-12-20" }),
      task({ id: "alta-depois", priority: "alta", date: "2026-12-25" }),
      task({ id: "alta-antes", priority: "alta", date: "2026-12-21" }),
      task({ id: "feita", priority: "alta", done: true }),
    ];
    expect(topPriorities(tasks).map((t) => t.id)).toEqual(["alta-antes", "alta-depois", "baixa"]);
  });
  it("respeita o limite", () => {
    const tasks = Array.from({ length: 8 }, (_, index) => task({ id: `t${index}` }));
    expect(topPriorities(tasks)).toHaveLength(5);
  });
});

describe("completionPercent", () => {
  it("lista vazia dá 0", () => {
    expect(completionPercent([])).toBe(0);
  });
  it("arredonda para inteiro", () => {
    expect(completionPercent([{ done: true }, { done: false }, { done: false }])).toBe(33);
  });
});

describe("parseTags", () => {
  it("separa por vírgula, tira espaços, cerquilha e repetidos", () => {
    expect(parseTags(" escrita, #revisão ,, escrita ")).toEqual(["escrita", "revisão"]);
  });
});

describe("taskCategoryLabel", () => {
  it("mostra Caixa de entrada para captura rápida", () => {
    expect(taskCategoryLabel({ inbox: true, category: "" })).toBe("Caixa de entrada");
  });
  it("mostra Sem categoria quando está vazia", () => {
    expect(taskCategoryLabel({ inbox: false, category: " " })).toBe("Sem categoria");
  });
});

describe("buildTask", () => {
  it("monta a tarefa com etiquetas e estimativa", () => {
    const result = buildTask({ ...form, estimate: "45", tags: "a, b" }, "pt-9", false);
    expect(result).toEqual({
      ok: true,
      task: task({
        id: "pt-9",
        title: "Ler artigo",
        priority: "alta",
        date: "2026-12-22",
        estimateMinutes: 45,
        tags: ["a", "b"],
      }),
    });
  });
  it("captura rápida entra sem categoria e marcada como caixa de entrada", () => {
    const result = buildTask(form, "pt-9", true);
    expect(result.ok && result.task.inbox).toBe(true);
    expect(result.ok && result.task.category).toBe("");
  });
  it("recusa título vazio e data inválida", () => {
    const result = buildTask({ ...form, title: "  ", date: "" }, "pt-9", false);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.title).toBe("Escreva o título.");
      expect(result.errors.date).toBe("Use uma data válida.");
    }
  });
  it("recusa estimativa que não é número inteiro positivo", () => {
    const result = buildTask({ ...form, estimate: "1,5" }, "pt-9", false);
    expect(result).toEqual({
      ok: false,
      errors: { estimate: "Use um número inteiro de minutos, maior que zero." },
    });
  });
});
