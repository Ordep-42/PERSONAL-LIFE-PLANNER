"use client";

import { defaultCourseId } from "@planner/shared/mocks/academic";
import { create } from "zustand";

type AcademicState = {
  /** Disciplina escolhida nos cartões do topo. */
  selectedCourseId: string;
  selectCourse: (id: string) => void;
};

/** Store da tela Acadêmico (em memória: ao recarregar, volta para o exemplo). */
export const useAcademicStore = create<AcademicState>()((set) => ({
  selectedCourseId: defaultCourseId,
  selectCourse: (id) => set({ selectedCourseId: id }),
}));
