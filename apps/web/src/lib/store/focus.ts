"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { focusBlock } from "@planner/shared/mocks/focus";
import {
  createFocusTimer,
  pauseFocus,
  resetFocus,
  setFocusDuration,
  startFocus,
  tickFocus,
  type FocusTimerState,
} from "@/lib/focus-timer";
import { registerPersistedStore } from "@/lib/store/persist";

type FocusStore = {
  timer: FocusTimerState;
  /** `now` = hora atual em ms (Date.now()). Quem chama é sempre um clique ou um effect. */
  start: (now: number) => void;
  pause: (now: number) => void;
  reset: () => void;
  setMinutes: (minutes: number) => void;
  tick: (now: number) => void;
};

/**
 * Store do cronômetro de foco. Fica fora da tela de propósito:
 * se a pessoa sair de /foco e voltar, o bloco continua contando certo.
 *
 * Ele também fica salvo no navegador (localStorage). Assim, se a página for recarregada
 * sem querer no meio de um bloco, o tempo não se perde: o cronômetro guarda a hora em que
 * o bloco termina (`endsAt`), então ao voltar ele mostra o tempo certo.
 */
export const useFocusStore = registerPersistedStore(
  create<FocusStore>()(
    persist(
      (set) => ({
        timer: createFocusTimer(focusBlock.totalSeconds, focusBlock.remainingSeconds),
        start: (now) => set((state) => ({ timer: startFocus(state.timer, now) })),
        pause: (now) => set((state) => ({ timer: pauseFocus(state.timer, now) })),
        reset: () => set((state) => ({ timer: resetFocus(state.timer) })),
        setMinutes: (minutes) => set({ timer: setFocusDuration(minutes) }),
        tick: (now) =>
          set((state) => {
            const next = tickFocus(state.timer, now);
            // Mesmo objeto = nada mudou = nenhuma tela precisa redesenhar.
            return next === state.timer ? state : { timer: next };
          }),
      }),
      {
        name: "planner:foco",
        skipHydration: true,
        partialize: (state) => ({ timer: state.timer }),
      },
    ),
  ),
);
