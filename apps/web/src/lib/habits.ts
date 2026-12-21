import type { Habit } from "@planner/shared/schemas/habit";

/**
 * Contas dos hábitos. Funções puras.
 * Regra do produto: não existe sequência (streak). Só contamos o total da semana.
 */

/** Quantos dias da semana o hábito foi feito. */
export function countHabitDays(checks: readonly boolean[]): number {
  return checks.filter(Boolean).length;
}

/** Total de marcações feitas na semana, somando todos os hábitos. */
export function totalHabitsDone(habits: readonly Pick<Habit, "checks">[]): number {
  return habits.reduce((sum, habit) => sum + countHabitDays(habit.checks), 0);
}

/** Total possível na semana: 7 dias por hábito. */
export function totalHabitsPossible(habits: readonly Pick<Habit, "checks">[]): number {
  return habits.reduce((sum, habit) => sum + habit.checks.length, 0);
}

/** Marca ou desmarca um dia e devolve uma lista NOVA (a original não muda). */
export function toggleHabitDay(checks: readonly boolean[], dayIndex: number): boolean[] {
  return checks.map((done, index) => (index === dayIndex ? !done : done));
}

/** Texto do chip de comparação com a semana passada. Ex.: "↑ 3 vs. semana passada". */
export function weekComparisonText(doneThisWeek: number, doneLastWeek: number): string {
  const difference = doneThisWeek - doneLastWeek;
  if (difference > 0) return `↑ ${difference} vs. semana passada`;
  if (difference < 0) return `↓ ${Math.abs(difference)} vs. semana passada`;
  return "igual à semana passada";
}
