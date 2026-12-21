"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@planner/shared/schemas/task";
import { cn } from "@/lib/cn";
import { TaskCard } from "./TaskCard";

type SortableTaskCardProps = { task: Task };

/**
 * Cartão que pode ser arrastado (mouse ou dedo) e movido pelo teclado:
 * Tab chega no cartão, Espaço pega, as setas movem, Espaço solta e Esc cancela.
 * O `useSortable` (dnd-kit) cuida disso e entrega os atributos de acessibilidade.
 */
export function SortableTaskCard({ task }: SortableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    attributes: { roleDescription: "cartão que pode ser movido" },
  });

  return (
    <li className="list-none">
      <div
        ref={setNodeRef}
        // O dnd-kit calcula o deslocamento do cartão enquanto os outros abrem espaço.
        style={{ transform: CSS.Transform.toString(transform), transition }}
        className={cn(
          "rounded-inner cursor-grab touch-manipulation",
          // O cartão original fica apagado enquanto a cópia acompanha o ponteiro.
          isDragging && "opacity-40",
        )}
        {...attributes}
        {...listeners}
      >
        <TaskCard task={task} />
      </div>
    </li>
  );
}
