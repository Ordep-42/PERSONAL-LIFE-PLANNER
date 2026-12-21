"use client";

import { sampleAnnotations } from "@planner/shared/mocks/library";
import type {
  Annotation,
  AnnotationColor,
  AnnotationSurface,
  StrokeAnnotation,
  StrokePoint,
} from "@planner/shared/schemas/annotation";
import { create } from "zustand";
import { annotationKey, type AnnotationTool } from "@/lib/annotations";

/** Onde a anotação vai ficar: documento, superfície (PDF ou caderno) e página. */
export type PageRef = {
  documentId: string;
  surface: AnnotationSurface;
  page: number;
};

type NewStroke = PageRef & {
  kind: StrokeAnnotation["kind"];
  color: AnnotationColor;
  points: StrokePoint[];
};

type NewText = PageRef & {
  color: AnnotationColor;
  x: number;
  y: number;
  text: string;
  fontSize: number;
};

type AnnotationsState = {
  /** Anotações separadas por página. A chave vem de `annotationKey`. */
  byPage: Record<string, Annotation[]>;
  /** Contador para criar ids novos (não usamos números aleatórios). */
  nextId: number;
  /** Ferramenta e cor escolhidas na barra. */
  tool: AnnotationTool;
  color: AnnotationColor;
  setTool: (tool: AnnotationTool) => void;
  setColor: (color: AnnotationColor) => void;
  addStroke: (stroke: NewStroke) => void;
  addText: (note: NewText) => void;
  remove: (ref: PageRef, id: string) => void;
};

/** Agrupa as anotações de exemplo por página. */
function groupByPage(list: readonly Annotation[]): Record<string, Annotation[]> {
  const grouped: Record<string, Annotation[]> = {};
  for (const annotation of list) {
    const key = annotationKey(annotation.documentId, annotation.surface, annotation.page);
    (grouped[key] ??= []).push(annotation);
  }
  return grouped;
}

/** Lista vazia única, para o React não achar que a lista mudou a cada leitura. */
export const NO_ANNOTATIONS: readonly Annotation[] = [];

/**
 * Store das anotações do leitor. Fica só na memória (Fase 1): ao recarregar a página,
 * volta para as anotações de exemplo. O PDF original nunca é alterado.
 * Na Fase 4 isso passa a ser salvo no banco (tabela Annotation).
 */
export const useAnnotationsStore = create<AnnotationsState>()((set) => ({
  byPage: groupByPage(sampleAnnotations),
  nextId: 1,
  tool: "caneta",
  color: "preto",
  setTool: (tool) => set({ tool }),
  setColor: (color) => set({ color }),
  addStroke: (stroke) =>
    set((state) => {
      const key = annotationKey(stroke.documentId, stroke.surface, stroke.page);
      const annotation: Annotation = { ...stroke, id: `n-${state.nextId}` };
      return {
        nextId: state.nextId + 1,
        byPage: { ...state.byPage, [key]: [...(state.byPage[key] ?? []), annotation] },
      };
    }),
  addText: (note) =>
    set((state) => {
      const key = annotationKey(note.documentId, note.surface, note.page);
      const annotation: Annotation = { ...note, kind: "texto", id: `n-${state.nextId}` };
      return {
        nextId: state.nextId + 1,
        byPage: { ...state.byPage, [key]: [...(state.byPage[key] ?? []), annotation] },
      };
    }),
  remove: (ref, id) =>
    set((state) => {
      const key = annotationKey(ref.documentId, ref.surface, ref.page);
      const current = state.byPage[key];
      if (!current) return state;
      return { byPage: { ...state.byPage, [key]: current.filter((a) => a.id !== id) } };
    }),
}));
