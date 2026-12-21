import type { Board, Column } from "@planner/shared/schemas/project";
import type { Task } from "@planner/shared/schemas/task";
import { Card } from "@/components/ui";
import { formatEstimate } from "@/lib/kanban";

type TaskListViewProps = {
  columns: readonly Column[];
  tasks: readonly Task[];
  board: Board;
};

/** Visão Lista: as mesmas tarefas do quadro, em lista simples, agrupadas pela coluna. */
export function TaskListView({ columns, tasks, board }: TaskListViewProps) {
  const taskById = new Map(tasks.map((task) => [task.id, task]));

  return (
    <Card as="section" aria-label="Lista de tarefas" className="flex flex-col gap-6">
      {columns.map((column) => {
        const ids = board[column.id] ?? [];
        return (
          <div key={column.id}>
            <h2 className="flex items-baseline gap-2 text-[17px] font-semibold">
              {column.name}
              <span className="text-muted text-[14px] font-normal">{ids.length}</span>
            </h2>
            {ids.length === 0 ? (
              <p className="text-muted mt-2 text-[14px]">Nenhuma tarefa nesta coluna.</p>
            ) : (
              <ul className="m-0 mt-2 flex list-none flex-col p-0">
                {ids.map((id) => {
                  const task = taskById.get(id);
                  if (!task) return null;
                  return (
                    <li
                      key={id}
                      className="border-line flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t py-3"
                    >
                      <span className="min-w-0 flex-[1_1_240px] text-base font-semibold">
                        {task.title}
                      </span>
                      <span className="text-ink-2 min-w-0 flex-[2_1_240px] text-[14px]">
                        Próximo passo: {task.nextStep}
                      </span>
                      <span className="text-muted text-[13px] whitespace-nowrap">
                        {task.tag} · {formatEstimate(task.estimatePomodoros)} · {task.source}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </Card>
  );
}
