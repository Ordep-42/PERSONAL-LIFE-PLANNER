"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useRef, useState } from "react";
import type { Board, Column } from "@planner/shared/schemas/project";
import type { Task } from "@planner/shared/schemas/task";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { findColumnId } from "@/lib/kanban";
import { useKanbanStore } from "@/lib/store/kanban";
import { BoardColumn } from "./BoardColumn";
import { TaskCard } from "./TaskCard";

type BoardViewProps = {
  columns: readonly Column[];
  tasks: readonly Task[];
};

/** Instruções lidas pelo leitor de tela quando o foco chega em um cartão. */
const INSTRUCTIONS =
  "Para pegar o cartão, aperte Espaço. Com o cartão pego, use as setas para mover. Aperte Espaço de novo para soltar ou Esc para cancelar.";

/**
 * Quadro com arrastar e soltar (dnd-kit).
 * - Mouse: arraste o cartão (começa depois de mover 6px, para um clique simples não arrastar).
 * - Dedo: segure o cartão por 0,2 segundo e arraste (assim a página ainda rola normalmente).
 * - Teclado: Tab, Espaço, setas, Espaço. Esc cancela.
 */
export function BoardView({ columns, tasks }: BoardViewProps) {
  const board = useKanbanStore((s) => s.board);
  const move = useKanbanStore((s) => s.move);
  const setBoard = useKanbanStore((s) => s.setBoard);
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(null);
  // Guarda como o quadro estava antes do arraste, para desfazer se a pessoa cancelar com Esc.
  const boardBeforeDrag = useRef<Board | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const taskById = new Map(tasks.map((task) => [task.id, task]));
  const columnById = new Map(columns.map((column) => [column.id, column]));
  const activeTask = activeId ? taskById.get(activeId) : undefined;

  /** Frase "na coluna X, posição N de M" para o cartão `taskId`, olhando o quadro atual. */
  function describePlace(taskId: UniqueIdentifier, overId: UniqueIdentifier): string {
    const current = useKanbanStore.getState().board;
    const columnId = findColumnId(current, String(overId));
    if (!columnId) return "";
    const ids = current[columnId] ?? [];
    const overIndex = ids.indexOf(String(overId));
    const ownIndex = ids.indexOf(String(taskId));
    const index = overIndex >= 0 ? overIndex : ownIndex >= 0 ? ownIndex : ids.length;
    const total = Math.max(ids.length, 1);
    const name = columnById.get(columnId)?.name ?? "";
    return `na coluna ${name}, posição ${Math.min(index + 1, total)} de ${total}`;
  }

  function titleOf(id: UniqueIdentifier): string {
    return taskById.get(String(id))?.title ?? "";
  }

  // Mensagens em português para o leitor de tela (o padrão do dnd-kit é em inglês).
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      `Você pegou o cartão ${titleOf(active.id)}. Ele está ${describePlace(active.id, active.id)}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `O cartão ${titleOf(active.id)} está ${describePlace(active.id, over.id)}.`
        : `O cartão ${titleOf(active.id)} não está sobre nenhuma coluna.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `Você soltou o cartão ${titleOf(active.id)} ${describePlace(active.id, active.id)}.`
        : `O cartão ${titleOf(active.id)} voltou para o lugar de antes.`,
    onDragCancel: ({ active }) =>
      `Movimento cancelado. O cartão ${titleOf(active.id)} voltou para o lugar de antes.`,
  };

  function onDragStart(event: DragStartEvent) {
    boardBeforeDrag.current = useKanbanStore.getState().board;
    setActiveId(String(event.active.id));
  }

  // Enquanto arrasta: se o cartão passou para OUTRA coluna, já muda de coluna (os outros abrem espaço).
  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;
    const current = useKanbanStore.getState().board;
    const from = findColumnId(current, String(active.id));
    const to = findColumnId(current, String(over.id));
    if (from && to && from !== to) move(String(active.id), String(over.id));
  }

  // Ao soltar: acerta a ordem dentro da coluna. Soltar fora de qualquer coluna desfaz o movimento.
  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over) move(String(active.id), String(over.id));
    else if (boardBeforeDrag.current) setBoard(boardBeforeDrag.current);
    boardBeforeDrag.current = null;
    setActiveId(null);
  }

  function onDragCancel() {
    if (boardBeforeDrag.current) setBoard(boardBeforeDrag.current);
    boardBeforeDrag.current = null;
    setActiveId(null);
  }

  return (
    <DndContext
      // O id fixo mantém iguais os ids gerados no servidor e no navegador.
      id="quadro-projetos"
      sensors={sensors}
      collisionDetection={closestCorners}
      accessibility={{ announcements, screenReaderInstructions: { draggable: INSTRUCTIONS } }}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] items-start gap-[18px]">
        {columns.map((column) => {
          const columnTasks = (board[column.id] ?? [])
            .map((id) => taskById.get(id))
            .filter((task): task is Task => task !== undefined);
          return <BoardColumn key={column.id} column={column} tasks={columnTasks} />;
        })}
      </div>
      {/* A cópia do cartão que acompanha o ponteiro. Sem animação de "soltar" quando o movimento está desligado. */}
      <DragOverlay dropAnimation={reduced ? null : undefined}>
        {activeTask ? <TaskCard task={activeTask} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
