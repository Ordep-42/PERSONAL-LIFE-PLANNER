import { describe, expect, it } from "vitest";
import type { Activity } from "@planner/shared/schemas/activity";
import { filterActivities, groupActivitiesByDay } from "./history";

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
