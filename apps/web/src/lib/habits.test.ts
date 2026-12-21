import { describe, expect, it } from "vitest";
import { habits } from "@planner/shared/mocks/habits";
import {
  countHabitDays,
  toggleHabitDay,
  totalHabitsDone,
  totalHabitsPossible,
  weekComparisonText,
} from "./habits";

describe("total de hábitos da semana", () => {
  it("conta os dias feitos de um hábito", () => {
    expect(countHabitDays([true, true, false, true, true, true, true])).toBe(6);
    expect(countHabitDays([false, false, false, false, false, false, false])).toBe(0);
  });

  it("os dados de exemplo somam 23 de 35, como no protótipo", () => {
    expect(totalHabitsDone(habits)).toBe(23);
    expect(totalHabitsPossible(habits)).toBe(35);
  });

  it("marcar hoje aumenta o total em 1 e desmarcar volta ao valor anterior", () => {
    const before = [true, false, true, true, false, true, false];
    const marked = toggleHabitDay(before, 6);
    expect(countHabitDays(marked)).toBe(countHabitDays(before) + 1);
    expect(toggleHabitDay(marked, 6)).toEqual(before);
  });

  it("não altera a lista original", () => {
    const before = [false, false, false, false, false, false, false];
    toggleHabitDay(before, 0);
    expect(before[0]).toBe(false);
  });

  it("perder um dia não zera nada: os outros dias continuam contando", () => {
    const week = [true, true, false, true, true, true, false];
    expect(countHabitDays(week)).toBe(5);
  });

  it("compara com a semana passada", () => {
    expect(weekComparisonText(23, 20)).toBe("↑ 3 vs. semana passada");
    expect(weekComparisonText(20, 20)).toBe("igual à semana passada");
    expect(weekComparisonText(18, 20)).toBe("↓ 2 vs. semana passada");
  });
});
