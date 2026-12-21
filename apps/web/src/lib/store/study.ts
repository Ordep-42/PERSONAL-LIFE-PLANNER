"use client";

import { create } from "zustand";
import type { StudySource } from "@planner/shared/schemas/note";
import { audioSummary, studySources } from "@planner/shared/mocks/study";

type StudyStore = {
  /** Fontes do caderno e se cada uma está marcada. */
  sources: StudySource[];
  toggleSource: (id: string) => void;
  /** Resumo em áudio: só o desenho muda na Fase 1 (não toca som). */
  audioPlaying: boolean;
  toggleAudio: () => void;
  audioSpeed: string;
  setAudioSpeed: (speed: string) => void;
  /** Modo estudo: microfone ligado ou não. */
  micOn: boolean;
  toggleMic: () => void;
  /** Modo estudo: resposta escolhida em cada pergunta do quiz (id da pergunta → id da opção). */
  quizAnswers: Record<string, string>;
  answerQuiz: (questionId: string, optionId: string) => void;
};

/** Store das telas Estudo e notas e Modo estudo (em memória). */
export const useStudyStore = create<StudyStore>()((set) => ({
  sources: studySources,
  toggleSource: (id) =>
    set((state) => ({
      sources: state.sources.map((source) =>
        source.id === id ? { ...source, selected: !source.selected } : source,
      ),
    })),
  audioPlaying: false,
  toggleAudio: () => set((state) => ({ audioPlaying: !state.audioPlaying })),
  audioSpeed: audioSummary.defaultSpeed,
  setAudioSpeed: (audioSpeed) => set({ audioSpeed }),
  micOn: false,
  toggleMic: () => set((state) => ({ micOn: !state.micOn })),
  quizAnswers: {},
  answerQuiz: (questionId, optionId) =>
    set((state) => ({ quizAnswers: { ...state.quizAnswers, [questionId]: optionId } })),
}));
