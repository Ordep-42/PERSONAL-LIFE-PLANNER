"use client";

import { Plus } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  PageTabs,
  StatusNotice,
} from "@/components/ui";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { TASK_TABS } from "./tabs";
import { TaskForm } from "./TaskForm";
import { TaskRow } from "./TaskRow";
import { useTaskActions } from "./useTaskActions";

/**
 * Tela Caixa de entrada (veio do app do grupo, V3): capturas rápidas.
 * A pessoa anota só o título (e uma descrição, se quiser), sem escolher categoria na hora.
 * A captura também aparece na tela Tarefas.
 */
export function InboxScreen() {
  const tasks = useWorkspaceStore((s) => s.tasks);
  const actions = useTaskActions();
  const captures = tasks.filter((task) => task.inbox);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Dia a dia"
        title="Caixa de entrada"
        description="Anote agora, sem escolher categoria. A captura fica aqui e também aparece em Tarefas."
        actions={
          <Button onClick={actions.openForm}>
            <Plus size={18} strokeWidth={2} aria-hidden="true" />
            Capturar
          </Button>
        }
      />
      <PageTabs label="Partes de Tarefas" tabs={TASK_TABS} />
      <StatusNotice message={actions.notice} />

      <Card as="section" aria-label="Capturas rápidas" padding="none" className="p-4 md:p-7">
        <div className="mb-3">
          <h2 className="text-[20px] font-semibold">Capturas rápidas</h2>
          <p className="text-muted mt-1 font-mono text-[12px]">
            {captures.length} {captures.length === 1 ? "captura" : "capturas"}
          </p>
        </div>
        {captures.length > 0 ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {captures.map((task) => (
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
          <EmptyState text="A caixa de entrada está vazia." />
        )}
      </Card>

      <Modal
        open={actions.formOpen}
        onOpenChange={actions.setFormOpen}
        eyebrow="Novo registro"
        title="Captura rápida"
        description="Escreva o título. A descrição é opcional."
      >
        <TaskForm
          key={actions.formKey}
          quick
          initialDate={actions.today}
          onCancel={() => actions.setFormOpen(false)}
          onSaved={(title) => {
            actions.setFormOpen(false);
            actions.setNotice(`Captura salva: ${title}.`);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={actions.toDelete !== null}
        onOpenChange={(open) => {
          if (!open) actions.closeDelete();
        }}
        title="Apagar esta captura?"
        description={`A captura "${actions.toDelete?.title ?? ""}" será apagada. Não dá para desfazer.`}
        confirmLabel="Apagar"
        onConfirm={actions.confirmDelete}
      />
    </PageShell>
  );
}
