"use client";

import { useState } from "react";
import type { PersonalTask } from "@planner/shared/schemas/workspace";
import { isoDateInSaoPaulo } from "@/lib/personal-tasks";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";

/**
 * Estado e ações que as telas Tarefas e Caixa de entrada têm em comum:
 * abrir a janela de criar, marcar como feita, pedir confirmação e apagar, e o aviso do que aconteceu.
 */
export function useTaskActions() {
  // Garante que os dados salvos no navegador foram carregados, mesmo se o código desta tela
  // chegar depois do layout raiz (ver lib/store/persist.ts).
  useRehydrateStore(useWorkspaceStore);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);

  const [formOpen, setFormOpen] = useState(false);
  /** Muda a cada abertura: faz o formulário começar vazio. */
  const [formKey, setFormKey] = useState(0);
  const [today, setToday] = useState("");
  const [toDelete, setToDelete] = useState<PersonalTask | null>(null);
  const [notice, setNotice] = useState("");

  return {
    formOpen,
    formKey,
    today,
    toDelete,
    notice,
    setFormOpen,
    setNotice,
    openForm: () => {
      // O relógio só é lido aqui, dentro do clique.
      setToday(isoDateInSaoPaulo(new Date()));
      setFormKey((key) => key + 1);
      setFormOpen(true);
    },
    toggle: (task: PersonalTask) => {
      update("tasks", task.id, { done: !task.done });
      setNotice(
        task.done
          ? `Tarefa marcada como pendente: ${task.title}.`
          : `Tarefa concluída: ${task.title}.`,
      );
    },
    askDelete: (task: PersonalTask) => setToDelete(task),
    closeDelete: () => setToDelete(null),
    confirmDelete: () => {
      if (!toDelete) return;
      remove("tasks", toDelete.id);
      setNotice(`Tarefa apagada: ${toDelete.title}.`);
      setToDelete(null);
    },
  };
}
