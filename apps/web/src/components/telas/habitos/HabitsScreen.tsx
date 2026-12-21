"use client";

import { goals, habitsWeek } from "@planner/shared/mocks/habits";
import { PageShell } from "@/components/layout/PageShell";
import { PendingNotice, usePendingNotice } from "@/components/telas/hoje/PendingNotice";
import { Button, PageHeader } from "@/components/ui";
import { totalHabitsDone, totalHabitsPossible, weekComparisonText } from "@/lib/habits";
import { useHabitsStore } from "@/lib/store/habits";
import { GoalCard } from "./GoalCard";
import { HabitList } from "./HabitList";
import { WeekSummary } from "./WeekSummary";

/**
 * Tela Hábitos e objetivos (DESIGN.md 5.4; referência: docs/prototipo/codigo/Habitos.dc.html).
 * Na Fase 1 a semana é a do exemplo (semana 51, hoje é domingo), como no protótipo.
 */
export function HabitsScreen() {
  const habits = useHabitsStore((s) => s.habits);
  const toggleToday = useHabitsStore((s) => s.toggleToday);
  const pending = usePendingNotice();

  const done = totalHabitsDone(habits);
  const total = totalHabitsPossible(habits);

  return (
    <PageShell>
      <PageHeader
        eyebrow={habitsWeek.label}
        title="Hábitos e objetivos"
        actions={
          <>
            <Button variant="secondary" className="text-[14px]" onClick={() => pending.announce()}>
              + Objetivo
            </Button>
            <Button className="text-[14px] font-medium" onClick={() => pending.announce()}>
              + Hábito
            </Button>
          </>
        }
      />
      <PendingNotice message={pending.message} className="-mt-3" />

      <WeekSummary
        done={done}
        total={total}
        comparison={weekComparisonText(done, habitsWeek.lastWeekTotal)}
      />

      <div className="flex flex-wrap items-start gap-6">
        <HabitList habits={habits} todayIndex={habitsWeek.todayIndex} onToggleToday={toggleToday} />
        <section aria-label="Objetivos" className="flex min-w-0 flex-[2_1_380px] flex-col gap-4">
          <h2 className="visually-hidden">Objetivos</h2>
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </section>
      </div>
    </PageShell>
  );
}
