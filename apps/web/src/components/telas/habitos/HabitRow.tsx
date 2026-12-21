import { Trash2 } from "lucide-react";
import type { Habit } from "@planner/shared/schemas/habit";
import { DotRow, type DotState } from "@/components/ui";
import { cn } from "@/lib/cn";
import { countHabitDays } from "@/lib/habits";

type HabitRowProps = {
  habit: Habit;
  /** Posição de hoje na semana: 0 = segunda ... 6 = domingo. */
  todayIndex: number;
  onToggleToday: () => void;
  /** Só os hábitos criados pela pessoa podem ser apagados. */
  onDelete?: () => void;
  /** `true` quando alguma linha da lista tem o botão de apagar: reserva o espaço para alinhar. */
  reserveDelete?: boolean;
};

/** Uma linha de hábito: nome, quando, as 7 bolinhas da semana e o botão "N/7" que marca hoje. */
export function HabitRow({
  habit,
  todayIndex,
  onToggleToday,
  onDelete,
  reserveDelete = false,
}: HabitRowProps) {
  const count = countHabitDays(habit.checks);
  const doneToday = habit.checks[todayIndex] === true;

  // feito = cheia; não feito = vazada; hoje ainda não feito = borda preta de 2px.
  const dots: DotState[] = habit.checks.map((done, index) => {
    if (index === todayIndex) return done ? "today-done" : "today";
    return done ? "done" : "empty";
  });

  return (
    <li className="border-line flex flex-wrap items-center gap-x-3 gap-y-2 border-t py-3.5">
      <div className="min-w-0 flex-[1_1_160px]">
        <div className="text-base font-medium">{habit.name}</div>
        <div className="text-muted mt-[3px] font-mono text-[12px]">{habit.when}</div>
      </div>
      {/* Bolinhas de 18px com 18px de espaço: alinham com as letras S T Q Q S S D do cabeçalho. */}
      <DotRow
        dots={dots}
        size={18}
        gap={18}
        className="px-[5px]"
        ariaLabel={`${habit.name}: ${count} de 7 dias feitos nesta semana.`}
      />
      <button
        type="button"
        onClick={onToggleToday}
        aria-pressed={doneToday}
        aria-label={`Marcar ${habit.name} hoje. ${count} de 7 dias feitos.`}
        className={cn(
          "min-h-11 w-14 rounded-full border font-mono text-[12px]",
          doneToday ? "bg-hi text-on-hi border-transparent" : "bg-surface text-ink border-border",
        )}
      >
        {count}/7
      </button>
      {onDelete ? (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Apagar o hábito ${habit.name}`}
          className="text-ink-2 hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
        >
          <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : reserveDelete ? (
        <span aria-hidden="true" className="hidden size-11 shrink-0 sm:block" />
      ) : null}
    </li>
  );
}
