"use client";

import { create } from "zustand";
import { routines as initialRoutines } from "@planner/shared/mocks/routines";
import type { Routine, RoutineChannel } from "@planner/shared/schemas/routine";

type RoutinesState = {
  routines: Routine[];
  /** Contador para criar ids novos (r5, r6...) sem usar números aleatórios. */
  nextNumber: number;
  /** Liga ou desliga um canal de aviso de uma demanda. */
  toggleChannel: (routineId: string, channel: RoutineChannel) => void;
  /** Acrescenta uma demanda no fim da lista e devolve o id criado. */
  addRoutine: (routine: Omit<Routine, "id">) => string;
};

/** Store das demandas fixas. Fica só na memória (Fase 1). */
export const useRoutinesStore = create<RoutinesState>()((set, get) => ({
  routines: initialRoutines,
  nextNumber: initialRoutines.length + 1,
  toggleChannel: (routineId, channel) =>
    set((state) => ({
      routines: state.routines.map((routine) => {
        if (routine.id !== routineId) return routine;
        const on = routine.channels.includes(channel);
        return {
          ...routine,
          channels: on
            ? routine.channels.filter((item) => item !== channel)
            : [...routine.channels, channel],
        };
      }),
    })),
  addRoutine: (routine) => {
    const id = `r${get().nextNumber}`;
    set((state) => ({
      routines: [...state.routines, { ...routine, id }],
      nextNumber: state.nextNumber + 1,
    }));
    return id;
  },
}));
