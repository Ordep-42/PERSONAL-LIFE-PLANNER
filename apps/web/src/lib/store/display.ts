"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_CUSTOM_PALE,
  DEFAULT_CUSTOM_PRIMARY,
  DEFAULT_DENSITY,
  DEFAULT_FONT,
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  DEFAULT_SCHEME,
  DEFAULT_TEXT_SCALE,
  DISPLAY_STORAGE_KEY,
  TEXT_SCALE_MAX,
  TEXT_SCALE_MIN,
  type Density,
  type DisplayMode,
  type FontChoice,
  type Palette,
  type Scheme,
} from "@/lib/display-modes";
import { registerPersistedStore } from "@/lib/store/persist";

type DisplayState = {
  mode: DisplayMode;
  palette: Palette;
  /** Tema das paletas do grupo: claro, escuro ou igual ao do sistema. */
  scheme: Scheme;
  /** Cores da paleta "Personalizada", no formato "#rrggbb". */
  customPrimary: string;
  customPale: string;
  /** Tamanho do conteúdo, em porcentagem (100 = normal). */
  textScale: number;
  density: Density;
  font: FontChoice;
  /** Troca o modo de tela. A paleta escolhida fica guardada para quando voltar ao Calmo. */
  setMode: (mode: DisplayMode) => void;
  /** Escolher uma paleta coloca o usuário no modo Calmo (DESIGN.md 4.1). */
  setPalette: (palette: Palette) => void;
  setScheme: (scheme: Scheme) => void;
  /** Mudar uma cor personalizada já escolhe a paleta "Personalizada". */
  setCustomColors: (colors: { primary?: string; pale?: string }) => void;
  setTextScale: (percent: number) => void;
  setDensity: (density: Density) => void;
  setFont: (font: FontChoice) => void;
};

/**
 * Store do modo de tela e da aparência. Fica salvo no localStorage (fase 1).
 * Na fase 2 a escolha também vai para o perfil do usuário no banco.
 */
export const useDisplayStore = registerPersistedStore(
  create<DisplayState>()(
    persist(
      (set) => ({
        mode: DEFAULT_MODE,
        palette: DEFAULT_PALETTE,
        scheme: DEFAULT_SCHEME,
        customPrimary: DEFAULT_CUSTOM_PRIMARY,
        customPale: DEFAULT_CUSTOM_PALE,
        textScale: DEFAULT_TEXT_SCALE,
        density: DEFAULT_DENSITY,
        font: DEFAULT_FONT,
        setMode: (mode) => set({ mode }),
        setPalette: (palette) => set({ palette, mode: "calmo" }),
        setScheme: (scheme) => set({ scheme }),
        setCustomColors: ({ primary, pale }) =>
          set((state) => ({
            customPrimary: primary ?? state.customPrimary,
            customPale: pale ?? state.customPale,
            palette: "personalizada",
            mode: "calmo",
          })),
        setTextScale: (percent) =>
          set({ textScale: Math.min(TEXT_SCALE_MAX, Math.max(TEXT_SCALE_MIN, percent)) }),
        setDensity: (density) => set({ density }),
        setFont: (font) => set({ font }),
      }),
      {
        name: DISPLAY_STORAGE_KEY,
        skipHydration: true,
        partialize: (state) => ({
          mode: state.mode,
          palette: state.palette,
          scheme: state.scheme,
          customPrimary: state.customPrimary,
          customPale: state.customPale,
          textScale: state.textScale,
          density: state.density,
          font: state.font,
        }),
      },
    ),
  ),
);
