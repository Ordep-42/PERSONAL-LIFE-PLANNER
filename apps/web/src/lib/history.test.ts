import { describe, expect, it } from "vitest";
import type { Activity } from "@planner/shared/schemas/activity";
import {
  filterActivities,
  groupActivitiesByDay,
  mergeHistory,
  workspaceHistoryItems,
} from "./history";

const item = (id: string, day: string, kind: Activity["kind"]): Activity => ({
  id,
  day,
  dayLabel: `Dia ${day}`,
  time: "10:00",
  kind,
  text: `Atividade ${id}`,
  area: "Foco",
});

const list: Activity[] = [
  item("1", "2026-12-20", "estudo"),
  item("2", "2026-12-20", "foco"),
  item("3", "2026-12-19", "tarefa"),
  item("4", "2026-12-19", "foco"),
];

describe("histórico", () => {
  it('"tudo" não tira nada', () => {
    expect(filterActivities(list, "tudo")).toHaveLength(4);
  });

  it("filtra por tipo", () => {
    expect(filterActivities(list, "foco").map((a) => a.id)).toEqual(["2", "4"]);
  });

  it("agrupa por dia mantendo a ordem", () => {
    const groups = groupActivitiesByDay(list);
    expect(groups.map((g) => g.day)).toEqual(["2026-12-20", "2026-12-19"]);
    expect(groups[0]?.items.map((a) => a.id)).toEqual(["1", "2"]);
  });

  it("dia sem atividade do tipo some da lista", () => {
    const groups = groupActivitiesByDay(filterActivities(list, "tarefa"));
    expect(groups).toHaveLength(1);
    expect(groups[0]?.day).toBe("2026-12-19");
  });

  it("lista vazia não tem grupos", () => {
    expect(groupActivitiesByDay(filterActivities(list, "habito"))).toEqual([]);
  });
});

describe("histórico · registros do espaço pessoal", () => {
  const extra = workspaceHistoryItems({
    tasks: [
      {
        id: "t1",
        title: "Renovar o livro",
        description: "",
        inbox: false,
        category: "",
        priority: "media",
        date: "2026-12-18",
        done: true,
        estimateMinutes: null,
        project: "",
        tags: [],
      },
      {
        id: "t2",
        title: "Pendente",
        description: "",
        inbox: false,
        category: "",
        priority: "media",
        date: "2026-12-18",
        done: false,
        estimateMinutes: null,
        project: "",
        tags: [],
      },
    ],
    studySessions: [
      {
        id: "s1",
        title: "Revisar transporte",
        subject: "Redes",
        kind: "Revisão",
        date: "2026-12-19",
        minutes: 45,
        done: true,
      },
    ],
    events: [
      {
        id: "e1",
        title: "Orientação",
        description: "",
        date: "2026-12-20",
        start: "09:00",
        end: "10:00",
        location: "",
        kind: "Reunião",
      },
    ],
    notes: [
      { id: "n1", title: "Fichamento", body: "", notebook: "", tag: "", updatedAt: "2026-12-21" },
    ],
  });

  it("só tarefas concluídas entram; sessões, eventos e notas entram todos", () => {
    expect(extra.map((item) => item.id)).toEqual([
      "ws-tarefa-t1",
      "ws-sessao-s1",
      "ws-evento-e1",
      "ws-nota-n1",
    ]);
    expect(extra[0]?.text).toBe('Concluiu a tarefa "Renovar o livro"');
    expect(extra[2]).toMatchObject({ kind: "evento", time: "09:00", area: "Reunião" });
    expect(extra[3]?.area).toBe("Estudo e notas");
  });

  it("junta com as atividades antigas, do dia mais novo para o mais antigo", () => {
    const merged = mergeHistory(list, extra);
    expect(merged.map((item) => item.id)).toEqual([
      "ws-nota-n1",
      "1",
      "2",
      "ws-evento-e1",
      "3",
      "4",
      "ws-sessao-s1",
      "ws-tarefa-t1",
    ]);
  });

  it("o dia que já tinha título mantém o título; os outros ganham a data por extenso", () => {
    const groups = groupActivitiesByDay(mergeHistory(list, extra));
    expect(groups.map((group) => group.dayLabel)).toEqual([
      "Segunda-feira, 21 de dezembro",
      "Dia 2026-12-20",
      "Dia 2026-12-19",
      "Sexta-feira, 18 de dezembro",
    ]);
  });

  it('o filtro "evento" mostra só os eventos criados', () => {
    expect(filterActivities(mergeHistory(list, extra), "evento").map((a) => a.id)).toEqual([
      "ws-evento-e1",
    ]);
  });
});
