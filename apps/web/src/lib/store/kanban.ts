"use client";

import { create } from "zustand";
import { dissertationBoard } from "@planner/shared/mocks/kanban";
import type { Board } from "@planner/shared/schemas/project";
import { moveTask } from "@/lib/kanban";

type KanbanState = {
  /** Para cada coluna, a lista ordenada dos ids das tarefas. */
  board: Board;
  /** Move a tarefa para a posição de outra tarefa ou para o fim de uma coluna. */
  move: (taskId: string, overId: string) => void;
  /** Troca o quadro inteiro (usado para desfazer um arraste cancelado com Esc). */
  setBoard: (board: Board) => void;
};

/**
 * Store do quadro de projetos. Fica só na memória (Fase 1): ao recarregar,
 * volta aos dados de exemplo. Na Fase 2 a nova posição é salva no banco.
 */
export const useKanbanStore = create<KanbanState>()((set) => ({
  board: dissertationBoard,
  move: (taskId, overId) => set((state) => ({ board: moveTask(state.board, taskId, overId) })),
  setBoard: (board) => set({ board }),
}));
