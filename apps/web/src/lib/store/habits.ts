"use client";

import { create } from "zustand";
import { habits as initialHabits, habitsWeek } from "@planner/shared/mocks/habits";
import type { Habit } from "@planner/shared/schemas/habit";
import { toggleHabitDay } from "@/lib/habits";

type HabitsState = {
  habits: Habit[];
  /** Marca ou desmarca o dia de hoje para um hábito. */
  toggleToday: (habitId: string) => void;
};

/** Store dos hábitos. Fica só na memória (Fase 1). */
export const useHabitsStore = create<HabitsState>()((set) => ({
  habits: initialHabits,
  toggleToday: (habitId) =>
    set((state) => ({
      habits: state.habits.map((habit) =>
        habit.id === habitId
          ? { ...habit, checks: toggleHabitDay(habit.checks, habitsWeek.todayIndex) }
          : habit,
      ),
    })),
}));
