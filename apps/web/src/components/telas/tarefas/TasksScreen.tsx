"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  PageTabs,
  SegmentedControl,
  StatusNotice,
  type SegmentOption,
} from "@/components/ui";
import { filterTasks, type TaskView } from "@/lib/personal-tasks";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { TASK_TABS } from "./tabs";
import { TaskForm } from "./TaskForm";
import { TaskRow } from "./TaskRow";
import { useTaskActions } from "./useTaskActions";

const VIEWS: readonly SegmentOption<TaskView>[] = [
  { value: "todas", label: "Todas" },
  { value: "pendentes", label: "Pendentes" },
  { value: "concluidas", label: "Concluídas" },
];

const EMPTY_TEXT: Record<TaskView, string> = {
  todas: "Nenhuma tarefa cadastrada.",
  pendentes: "Nenhuma tarefa pendente.",
  concluidas: "Nenhuma tarefa concluída.",
};

/**
 * Tela Tarefas (veio do app do grupo, V3): todas as tarefas pessoais, com filtro,
 * prioridade, estimativa, projeto e etiquetas. As capturas da Caixa de entrada também aparecem aqui.
 * Os dados ficam salvos no navegador (store `useWorkspaceStore`).
 */
export function TasksScreen() {
  const tasks = useWorkspaceStore((s) => s.tasks);
  const [view, setView] = useState<TaskView>("todas");
  const actions = useTaskActions();

  const pending = tasks.filter((task) => !task.done).length;
  const visible = filterTasks(tasks, view);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Dia a dia"
        title="Tarefas"
        description="Todas as suas tarefas pessoais. Ficam salvas neste navegador."
        actions={
          <Button onClick={actions.openForm}>
            <Plus size={18} strokeWidth={2} aria-hidden="true" />
            Nova tarefa
          </Button>
        }
      />
      <PageTabs label="Partes de Tarefas" tabs={TASK_TABS} />
      <StatusNotice message={actions.notice} />

      <Card as="section" aria-label="Todas as tarefas" padding="none" className="p-4 md:p-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold">Todas as tarefas</h2>
            <p className="text-muted mt-1 font-mono text-[12px]">
              {pending} {pending === 1 ? "pendente" : "pendentes"} · {tasks.length - pending}{" "}
              {tasks.length - pending === 1 ? "concluída" : "concluídas"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              label="Quais tarefas mostrar"
              options={VIEWS}
              value={view}
              onChange={setView}
            />
            <span className="text-muted font-mono text-[12px]" aria-live="polite">
              {visible.length} {visible.length === 1 ? "registro" : "registros"}
            </span>
          </div>
        </div>

        {visible.length > 0 ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {visible.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                detailed
                onToggle={() => actions.toggle(task)}
                onDelete={() => actions.askDelete(task)}
              />
            ))}
          </ul>
        ) : (
          <EmptyState text={EMPTY_TEXT[view]} />
        )}
      </Card>

      <Modal
        open={actions.formOpen}
        onOpenChange={actions.setFormOpen}
        eyebrow="Novo registro"
        title="Nova tarefa"
        description="Só o título e a data são obrigatórios."
      >
        <TaskForm
          key={actions.formKey}
          quick={false}
          initialDate={actions.today}
          onCancel={() => actions.setFormOpen(false)}
          onSaved={(title) => {
            actions.setFormOpen(false);
            actions.setNotice(`Tarefa salva: ${title}.`);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={actions.toDelete !== null}
        onOpenChange={(open) => {
          if (!open) actions.closeDelete();
        }}
        title="Apagar esta tarefa?"
        description={`A tarefa "${actions.toDelete?.title ?? ""}" será apagada. Não dá para desfazer.`}
        confirmLabel="Apagar"
        onConfirm={actions.confirmDelete}
      />
    </PageShell>
  );
}
