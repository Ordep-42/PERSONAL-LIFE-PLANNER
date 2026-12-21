import { describe, expect, it } from "vitest";
import { buildPersonalGoal, buildUserHabit, userHabitToHabit } from "./habits";

describe("hábitos e metas criados pela pessoa", () => {
  it("o hábito novo começa com a semana desmarcada", () => {
    expect(buildUserHabit(" Beber água ", "diario", "uh-1")).toEqual({
      ok: true,
      value: {
        id: "uh-1",
        name: "Beber água",
        frequency: "diario",
        checks: [false, false, false, false, false, false, false],
      },
    });
  });

  it("recusa hábito sem nome", () => {
    expect(buildUserHabit("  ", "semanal", "uh-1")).toEqual({
      ok: false,
      errors: { name: "Escreva o nome do hábito." },
    });
  });

  it("mostra a frequência no lugar do horário", () => {
    const habit = userHabitToHabit({
      id: "uh-1",
      name: "Beber água",
      frequency: "dias-uteis",
      checks: [true, false, false, false, false, false, false],
    });
    expect(habit.when).toBe("Dias úteis");
    expect(habit.checks[0]).toBe(true);
  });

  it("a meta nova começa em 0% e sem indicador vira 'A definir'", () => {
    expect(buildPersonalGoal({ title: "Ler 12 artigos", why: "", target: " " }, "pg-9")).toEqual({
      ok: true,
      value: { id: "pg-9", title: "Ler 12 artigos", why: "", target: "A definir", progress: 0 },
    });
  });

  it("recusa meta sem título", () => {
    expect(buildPersonalGoal({ title: "", why: "x", target: "y" }, "pg-9")).toEqual({
      ok: false,
      errors: { title: "Escreva o título." },
    });
  });
});
