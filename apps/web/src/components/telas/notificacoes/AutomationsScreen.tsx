"use client";

import { Plus, Zap } from "lucide-react";
import { useState, type FormEvent } from "react";
import { automationSchema, type Automation } from "@planner/shared/schemas/workspace";
import { PageShell } from "@/components/layout/PageShell";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FIELD_CLASSES,
  FormField,
  PageHeader,
  PageTabs,
  StatusNotice,
  describedBy,
} from "@/components/ui";
import { AUTOMATION_RULE_TEXT, runAutomations } from "@/lib/automations";
import { isoDateInSaoPaulo } from "@/lib/personal-tasks";
import { localDateTimeInSaoPaulo } from "@/lib/reminders";
import { useRehydrateStore } from "@/lib/store/persist";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";
import { AutomationRow } from "./AutomationRow";
import { NOTIFICATION_TABS } from "./tabs";

/**
 * Tela Automações (veio do app do grupo, V3): regras simples que rodam neste navegador.
 * Só existe um modelo de regra: se houver tarefa com prazo hoje, criar um lembrete.
 * As regras só rodam quando a pessoa clica em "Executar regras agora".
 */
export function AutomationsScreen() {
  // Garante que os dados salvos no navegador foram carregados, mesmo se o código desta tela
  // chegar depois do layout raiz (ver lib/store/persist.ts).
  useRehydrateStore(useWorkspaceStore);
  const automations = useWorkspaceStore((s) => s.automations);
  const tasks = useWorkspaceStore((s) => s.tasks);
  const add = useWorkspaceStore((s) => s.add);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [toDelete, setToDelete] = useState<Automation | null>(null);
  const [notice, setNotice] = useState("");

  function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = automationSchema.safeParse({
      id: newId("au"),
      name: name.trim(),
      trigger: "tarefa-vence-hoje",
      action: "criar-lembrete",
      enabled: true,
    });
    if (!result.success) {
      setNameError(result.error.issues[0]?.message ?? "Escreva o nome da regra.");
      return;
    }
    add("automations", result.data);
    setName("");
    setNameError(undefined);
    setNotice(`Regra criada e ligada: ${result.data.name}.`);
  }

  function onRun() {
    // O relógio só é lido aqui, dentro do clique.
    const now = new Date();
    const run = runAutomations(automations, tasks, isoDateInSaoPaulo(now));
    const due = localDateTimeInSaoPaulo(now);
    for (const title of run.reminderTitles) {
      // `notified: true`: a pessoa acabou de ver o resultado aqui, não precisa de outro aviso.
      add("reminders", { id: newId("rm"), title, due, done: false, notified: true });
    }
    setNotice(run.message);
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Dia a dia"
        title="Automações"
        description="Regras simples que rodam neste navegador, quando você manda executar."
        actions={
          <Button variant="secondary" onClick={onRun}>
            <Zap size={18} strokeWidth={2} aria-hidden="true" />
            Executar regras agora
          </Button>
        }
      />
      <PageTabs label="Partes de Notificações" tabs={NOTIFICATION_TABS} />
      <StatusNotice message={notice} />

      <Card as="section" aria-label="Nova regra" size="sm" padding="sm">
        <form onSubmit={onCreate} noValidate className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-[1_1_280px]">
            <FormField
              htmlFor="regra-nome"
              label="Nome da nova regra"
              error={nameError}
              hint={`Modelo disponível: ${AUTOMATION_RULE_TEXT} Outros gatilhos e ações precisam do servidor, que entra na Fase 2.`}
            >
              <input
                id="regra-nome"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (nameError) setNameError(undefined);
                }}
                aria-invalid={nameError ? true : undefined}
                aria-describedby={describedBy("regra-nome", nameError, AUTOMATION_RULE_TEXT)}
                className={FIELD_CLASSES}
              />
            </FormField>
          </div>
          <Button type="submit" className="self-start sm:mt-[29px]">
            <Plus size={18} strokeWidth={2} aria-hidden="true" />
            Criar regra
          </Button>
        </form>
      </Card>

      <Card as="section" aria-label="Regras locais" padding="none" className="p-4 md:p-7">
        <div className="mb-3">
          <h2 className="text-[20px] font-semibold">Regras locais</h2>
          <p className="text-muted mt-1 font-mono text-[12px]">
            {automations.length} {automations.length === 1 ? "regra" : "regras"}
          </p>
        </div>
        {automations.length > 0 ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {automations.map((rule) => (
              <AutomationRow
                key={rule.id}
                rule={rule}
                onToggle={() => {
                  update("automations", rule.id, { enabled: !rule.enabled });
                  setNotice(
                    rule.enabled ? `Regra desligada: ${rule.name}.` : `Regra ligada: ${rule.name}.`,
                  );
                }}
                onDelete={() => setToDelete(rule)}
              />
            ))}
          </ul>
        ) : (
          <EmptyState text="Nenhuma regra cadastrada." />
        )}
      </Card>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title="Apagar esta regra?"
        description={`A regra "${toDelete?.name ?? ""}" será apagada. Não dá para desfazer.`}
        confirmLabel="Apagar"
        onConfirm={() => {
          if (!toDelete) return;
          remove("automations", toDelete.id);
          setNotice(`Regra apagada: ${toDelete.name}.`);
          setToDelete(null);
        }}
      />
    </PageShell>
  );
}
