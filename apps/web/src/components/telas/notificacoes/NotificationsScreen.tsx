"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import type { Reminder } from "@planner/shared/schemas/workspace";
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
import { isoDateInSaoPaulo } from "@/lib/personal-tasks";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { PermissionCard } from "./PermissionCard";
import { ReminderForm } from "./ReminderForm";
import { ReminderNotifier } from "./ReminderNotifier";
import { ReminderRow } from "./ReminderRow";
import { NOTIFICATION_TABS } from "./tabs";

/**
 * Tela Notificações (veio do app do grupo, V3): a central de lembretes.
 * Os lembretes ficam salvos no navegador. O aviso do navegador só acontece com o app aberto.
 */
export function NotificationsScreen() {
  // Garante que os dados salvos no navegador foram carregados, mesmo se o código desta tela
  // chegar depois do layout raiz (ver lib/store/persist.ts).
  useRehydrateStore(useWorkspaceStore);
  const reminders = useWorkspaceStore((s) => s.reminders);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);

  const [formOpen, setFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [today, setToday] = useState("");
  const [toDelete, setToDelete] = useState<Reminder | null>(null);
  const [notice, setNotice] = useState("");

  const pending = reminders.filter((item) => !item.done).length;
  // Do mais próximo para o mais distante. Os feitos continuam na lista, riscados.
  const sorted = [...reminders].sort((a, b) => a.due.localeCompare(b.due));

  function openForm() {
    // O relógio só é lido aqui, dentro do clique.
    setToday(isoDateInSaoPaulo(new Date()));
    setFormKey((key) => key + 1);
    setFormOpen(true);
  }

  return (
    <PageShell>
      <ReminderNotifier />
      <PageHeader
        eyebrow="Dia a dia"
        title="Notificações"
        description="Seus lembretes. Ficam salvos neste navegador."
        actions={
          <Button onClick={openForm}>
            <Plus size={18} strokeWidth={2} aria-hidden="true" />
            Novo lembrete
          </Button>
        }
      />
      <PageTabs label="Partes de Notificações" tabs={NOTIFICATION_TABS} />
      <StatusNotice message={notice} />

      <PermissionCard />

      <Card as="section" aria-label="Lembretes" padding="none" className="p-4 md:p-7">
        <div className="mb-3">
          <h2 className="text-[20px] font-semibold">Lembretes</h2>
          <p className="text-muted mt-1 font-mono text-[12px]">
            {pending} {pending === 1 ? "pendente" : "pendentes"} · {reminders.length - pending}{" "}
            {reminders.length - pending === 1 ? "feito" : "feitos"}
          </p>
        </div>
        {sorted.length > 0 ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {sorted.map((reminder) => (
              <ReminderRow
                key={reminder.id}
                reminder={reminder}
                onToggle={() => {
                  update("reminders", reminder.id, { done: !reminder.done });
                  setNotice(
                    reminder.done
                      ? `Lembrete marcado como pendente: ${reminder.title}.`
                      : `Lembrete feito: ${reminder.title}.`,
                  );
                }}
                onDelete={() => setToDelete(reminder)}
              />
            ))}
          </ul>
        ) : (
          <EmptyState text="Nenhum lembrete cadastrado." />
        )}
      </Card>

      <Modal
        open={formOpen}
        onOpenChange={setFormOpen}
        eyebrow="Novo registro"
        title="Novo lembrete"
        description="Escreva o título e escolha a data e o horário."
      >
        <ReminderForm
          key={formKey}
          initialDate={today}
          onCancel={() => setFormOpen(false)}
          onSaved={(title) => {
            setFormOpen(false);
            setNotice(`Lembrete salvo: ${title}.`);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title="Apagar este lembrete?"
        description={`O lembrete "${toDelete?.title ?? ""}" será apagado. Não dá para desfazer.`}
        confirmLabel="Apagar"
        onConfirm={() => {
          if (!toDelete) return;
          remove("reminders", toDelete.id);
          setNotice(`Lembrete apagado: ${toDelete.title}.`);
          setToDelete(null);
        }}
      />
    </PageShell>
  );
}
