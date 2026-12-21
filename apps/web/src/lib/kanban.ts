import type { Board, Column } from "@planner/shared/schemas/project";

/**
 * Contas do quadro de projetos. Funções puras: recebem o quadro e devolvem um quadro NOVO.
 * O quadro é um objeto { idDaColuna: [ids das tarefas, em ordem] }.
 */

/** Em qual coluna está este id? O id pode ser de uma tarefa ou da própria coluna. */
export function findColumnId(board: Board, id: string): string | null {
  if (id in board) return id;
  for (const [columnId, taskIds] of Object.entries(board)) {
    if (taskIds.includes(id)) return columnId;
  }
  return null;
}

/**
 * Move uma tarefa para a posição de outra tarefa (`overId` = id de tarefa)
 * ou para o fim de uma coluna (`overId` = id de coluna).
 * Serve tanto para trocar de coluna quanto para reordenar dentro da mesma coluna.
 */
export function moveTask(board: Board, taskId: string, overId: string): Board {
  const from = findColumnId(board, taskId);
  const to = findColumnId(board, overId);
  if (!from || !to || taskId === overId) return board;

  const fromIds = board[from] ?? [];
  const toIds = board[to] ?? [];

  if (from === to) {
    // Soltou em cima da própria coluna (e não de um cartão): não muda nada.
    if (overId === to) return board;
    const oldIndex = fromIds.indexOf(taskId);
    const newIndex = fromIds.indexOf(overId);
    if (oldIndex === newIndex) return board;
    const next = [...fromIds];
    next.splice(oldIndex, 1);
    next.splice(newIndex, 0, taskId);
    return { ...board, [from]: next };
  }

  const overIndex = toIds.indexOf(overId);
  const insertAt = overIndex >= 0 ? overIndex : toIds.length;
  const nextTo = [...toIds];
  nextTo.splice(insertAt, 0, taskId);
  return {
    ...board,
    [from]: fromIds.filter((id) => id !== taskId),
    [to]: nextTo,
  };
}

/** Progresso do ciclo: quantas tarefas estão em colunas "concluídas". */
export function cycleProgress(
  board: Board,
  columns: readonly Column[],
): { done: number; total: number; percent: number } {
  let done = 0;
  let total = 0;
  for (const column of columns) {
    const count = board[column.id]?.length ?? 0;
    total += count;
    if (column.isDone) done += count;
  }
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** "2 pomodoros", "1 pomodoro" ou "—" quando não há estimativa. */
export function formatEstimate(pomodoros: number | null): string {
  if (pomodoros === null) return "—";
  return pomodoros === 1 ? "1 pomodoro" : `${pomodoros} pomodoros`;
}
