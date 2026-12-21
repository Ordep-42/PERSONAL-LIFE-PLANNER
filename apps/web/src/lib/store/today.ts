"use client";

import { create } from "zustand";

type TodayState = {
  /** `true` depois que a pessoa clica em "Entendi" no aviso de mudança. */
  changeAcknowledged: boolean;
  acknowledgeChange: () => void;
};

/**
 * Store da tela Hoje. Fica só na memória (Fase 1): ao recarregar a página,
 * o aviso de mudança volta a aparecer.
 */
export const useTodayStore = create<TodayState>()((set) => ({
  changeAcknowledged: false,
  acknowledgeChange: () => set({ changeAcknowledged: true }),
}));
