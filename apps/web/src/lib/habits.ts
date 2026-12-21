import type { Habit } from "@planner/shared/schemas/habit";
import {
  HABIT_FREQUENCY_LABEL,
  personalGoalSchema,
  userHabitSchema,
  type HabitFrequency,
  type PersonalGoal,
  type UserHabit,
} from "@planner/shared/schemas/workspace";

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

/**
 * Hábito criado pela pessoa no formato que a lista da tela usa.
 * No lugar do "quando" aparece a frequência escolhida. Ex.: "Todo dia".
 */
export function userHabitToHabit(habit: UserHabit): Habit {
  return {
    id: habit.id,
    name: habit.name,
    when: HABIT_FREQUENCY_LABEL[habit.frequency],
    checks: habit.checks,
  };
}

export type BuildResult<T, F extends string> =
  { ok: true; value: T } | { ok: false; errors: Partial<Record<F, string>> };

/** Monta um hábito novo (semana toda desmarcada) e valida com o schema Zod. */
export function buildUserHabit(
  name: string,
  frequency: HabitFrequency,
  id: string,
): BuildResult<UserHabit, "name"> {
  const result = userHabitSchema.safeParse({
    id,
    name: name.trim(),
    frequency,
    checks: [false, false, false, false, false, false, false],
  });
  if (result.success) return { ok: true, value: result.data };
  return { ok: false, errors: { name: result.error.issues[0]?.message ?? "Escreva o nome." } };
}

export type GoalFormValues = { title: string; why: string; target: string };

/** Monta uma meta nova (progresso 0%) e valida com o schema Zod. */
export function buildPersonalGoal(
  values: GoalFormValues,
  id: string,
): BuildResult<PersonalGoal, "title"> {
  const result = personalGoalSchema.safeParse({
    id,
    title: values.title.trim(),
    why: values.why.trim(),
    target: values.target.trim() || "A definir",
    progress: 0,
  });
  if (result.success) return { ok: true, value: result.data };
  return { ok: false, errors: { title: result.error.issues[0]?.message ?? "Escreva o título." } };
}
