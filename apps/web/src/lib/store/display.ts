"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  DISPLAY_STORAGE_KEY,
  type DisplayMode,
  type Palette,
} from "@/lib/display-modes";
import { registerPersistedStore } from "@/lib/store/persist";

type DisplayState = {
  mode: DisplayMode;
  palette: Palette;
  /** Troca o modo de tela. A paleta escolhida fica guardada para quando voltar ao Calmo. */
  setMode: (mode: DisplayMode) => void;
  /** Escolher uma paleta coloca o usuário no modo Calmo (DESIGN.md 4.1). */
  setPalette: (palette: Palette) => void;
};

/**
 * Store do modo de tela. Fica salvo no localStorage (fase 1).
 * Na fase 2 a escolha também vai para o perfil do usuário no banco.
 */
export const useDisplayStore = registerPersistedStore(
  create<DisplayState>()(
    persist(
      (set) => ({
        mode: DEFAULT_MODE,
        palette: DEFAULT_PALETTE,
        setMode: (mode) => set({ mode }),
        setPalette: (palette) => set({ palette, mode: "calmo" }),
      }),
      {
        name: DISPLAY_STORAGE_KEY,
        skipHydration: true,
        partialize: (state) => ({ mode: state.mode, palette: state.palette }),
      },
    ),
  ),
);
