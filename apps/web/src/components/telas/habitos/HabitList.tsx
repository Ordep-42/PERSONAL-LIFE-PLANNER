import type { Habit } from "@planner/shared/schemas/habit";
import { Card } from "@/components/ui";
import { HabitRow } from "./HabitRow";

type HabitListProps = {
  habits: readonly Habit[];
  todayIndex: number;
  onToggleToday: (habitId: string) => void;
  /** Ids dos hábitos criados pela pessoa (os únicos que podem ser apagados). */
  deletableIds?: ReadonlySet<string>;
  onDelete?: (habit: Habit) => void;
};

const WEEK_LETTERS = ["S", "T", "Q", "Q", "S", "S", "D"];

/** Cartão "Hábitos": cabeçalho com os dias da semana e uma linha por hábito. */
export function HabitList({
  habits,
  todayIndex,
  onToggleToday,
  deletableIds,
  onDelete,
}: HabitListProps) {
  const hasDelete = habits.some((habit) => deletableIds?.has(habit.id));
  return (
    <Card
      as="section"
      aria-label="Hábitos"
      padding="none"
      className="min-w-0 flex-[3_1_560px] px-4 py-6 md:px-7"
    >
      <div className="mb-2 flex items-center gap-3">
        <h2 className="flex-1 text-[20px] font-semibold">Hábitos</h2>
        {/* As letras só aparecem quando a linha cabe inteira (no celular a linha quebra). */}
        <div
          aria-hidden="true"
          className="text-muted hidden grid-cols-[repeat(7,28px)] gap-2 text-center font-mono text-[11px] sm:grid"
        >
          {WEEK_LETTERS.map((letter, index) => (
            <span key={`${letter}-${index}`}>{letter}</span>
          ))}
        </div>
        <span className="hidden w-14 sm:block" />
        {hasDelete ? <span className="hidden w-11 sm:block" /> : null}
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {habits.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            todayIndex={todayIndex}
            onToggleToday={() => onToggleToday(habit.id)}
            onDelete={onDelete && deletableIds?.has(habit.id) ? () => onDelete(habit) : undefined}
            reserveDelete={hasDelete}
          />
        ))}
      </ul>
    </Card>
  );
}
