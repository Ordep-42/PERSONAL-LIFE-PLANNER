"use client";

import { CheckCheck, FolderOpen, ListChecks, Target } from "lucide-react";
import { useState } from "react";
import { goals as exampleGoals } from "@planner/shared/mocks/habits";
import { dissertationProject } from "@planner/shared/mocks/kanban";
import { PageShell } from "@/components/layout/PageShell";
import { ReminderNotifier } from "@/components/telas/notificacoes/ReminderNotifier";
import { TaskRow } from "@/components/telas/tarefas/TaskRow";
import { Card, EmptyState, PageHeader, StatusNotice } from "@/components/ui";
import { useNow } from "@/lib/hooks/useNow";
import {
  completionPercent,
  formatIsoDate,
  isoDateInSaoPaulo,
  topPriorities,
} from "@/lib/personal-tasks";
import { formatDue, pendingReminders } from "@/lib/reminders";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { MetricCard } from "./MetricCard";
import { NetworkStatus } from "./NetworkStatus";
import { PanelTitle } from "./PanelTitle";
import { ProgressDonut } from "./ProgressDonut";

/** Projetos de exemplo que já existem no quadro (tela Projetos). */
const EXAMPLE_PROJECTS = [dissertationProject];

/**
 * Tela Visão geral (veio do app do grupo, V3): um resumo do espaço pessoal.
 * Mostra os indicadores, as prioridades, o progresso das tarefas, os próximos compromissos
 * e os lembretes. Tudo vem do que está salvo no navegador (store `useWorkspaceStore`).
 */
export function OverviewScreen() {
  // Garante que os dados salvos no navegador foram carregados, mesmo se o código desta tela
  // chegar depois do layout raiz (ver lib/store/persist.ts).
  useRehydrateStore(useWorkspaceStore);
  const tasks = useWorkspaceStore((s) => s.tasks);
  const events = useWorkspaceStore((s) => s.events);
  const reminders = useWorkspaceStore((s) => s.reminders);
  const projects = useWorkspaceStore((s) => s.projects);
  const goals = useWorkspaceStore((s) => s.goals);
  const update = useWorkspaceStore((s) => s.update);
  const [notice, setNotice] = useState("");

  // `null` até a tela aparecer no navegador (regra do projeto: não ler o relógio ao desenhar).
  const now = useNow(60_000);
  const today = now ? isoDateInSaoPaulo(now) : null;

  const open = tasks.filter((task) => !task.done).length;
  const done = tasks.length - open;
  const percent = completionPercent(tasks);
  const priorities = topPriorities(tasks);
  const upcoming = today
    ? events
        .filter((event) => event.date >= today)
        .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`))
        .slice(0, 4)
    : [];
  const nextReminders = pendingReminders(reminders).slice(0, 4);
  const projectCount = EXAMPLE_PROJECTS.length + projects.length;
  const goalCount = exampleGoals.length + goals.length;

  return (
    <PageShell>
      <ReminderNotifier />
      <PageHeader
        eyebrow="Dia a dia"
        title="Visão geral"
        description="Resumo do seu espaço: tarefas, projetos, metas, compromissos e lembretes."
        actions={<NetworkStatus />}
      />
      <StatusNotice message={notice} />

      <section aria-label="Indicadores">
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-4 p-0">
          <MetricCard
            label="Tarefas em aberto"
            value={open}
            hint="Ainda não concluídas."
            icon={ListChecks}
          />
          <MetricCard
            label="Concluídas"
            value={done}
            hint={`${percent}% das tarefas registradas.`}
            icon={CheckCheck}
          />
          <MetricCard
            label="Projetos ativos"
            value={projectCount}
            hint="Do quadro e os criados por você."
            icon={FolderOpen}
          />
          <MetricCard
            label="Metas acompanhadas"
            value={goalCount}
            hint="Objetivos e metas em Hábitos e objetivos."
            icon={Target}
          />
        </ul>
      </section>

      <div className="flex flex-wrap items-start gap-6">
        <Card
          as="section"
          aria-label="Prioridades"
          padding="none"
          className="min-w-0 flex-[3_1_480px] p-4 md:p-7"
        >
          <PanelTitle
            title="Prioridades"
            sub="As tarefas pendentes mais importantes, até 5."
            link={{ href: "/tarefas", label: "Ver tarefas" }}
          />
          {priorities.length > 0 ? (
            <ul className="m-0 flex list-none flex-col p-0">
              {priorities.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => {
                    update("tasks", task.id, { done: true });
                    setNotice(`Tarefa concluída: ${task.title}.`);
                  }}
                />
              ))}
            </ul>
          ) : (
            <EmptyState text="Nenhuma tarefa pendente." />
          )}
        </Card>

        <Card
          as="section"
          aria-label="Progresso geral"
          padding="none"
          className="min-w-0 flex-[2_1_320px] p-4 md:p-7"
        >
          <PanelTitle title="Progresso geral" sub="Parte das tarefas que já foi concluída." />
          <div className="mt-4">
            <ProgressDonut percent={percent} done={done} open={open} />
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <Card
          as="section"
          aria-label="Próximos compromissos"
          padding="none"
          className="min-w-0 flex-[1_1_360px] p-4 md:p-7"
        >
          <PanelTitle
            title="Próximos compromissos"
            sub="Eventos que você criou, de hoje em diante."
            link={{ href: "/calendario", label: "Abrir calendário" }}
          />
          {upcoming.length > 0 ? (
            <ul className="m-0 flex list-none flex-col p-0">
              {upcoming.map((event) => (
                <li
                  key={event.id}
                  className="border-line flex items-baseline gap-4 border-t py-3 first:border-t-0"
                >
                  <span className="w-14 shrink-0 font-mono text-[13px]">
                    {event.start.replace(":", "h")}
                  </span>
                  <div className="min-w-0">
                    <div className="text-base font-medium break-words">{event.title}</div>
                    <div className="text-muted mt-1 font-mono text-[12px]">
                      {formatIsoDate(event.date)}
                      {event.kind ? ` · ${event.kind}` : ""}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              text={
                today
                  ? "Nenhum compromisso criado de hoje em diante."
                  : "Carregando a data de hoje."
              }
            />
          )}
        </Card>

        <Card
          as="section"
          aria-label="Lembretes"
          padding="none"
          className="min-w-0 flex-[1_1_360px] p-4 md:p-7"
        >
          <PanelTitle
            title="Lembretes"
            sub="Os próximos lembretes pendentes, até 4."
            link={{ href: "/notificacoes", label: "Ver lembretes" }}
          />
          {nextReminders.length > 0 ? (
            <ul className="m-0 flex list-none flex-col p-0">
              {nextReminders.map((reminder) => (
                <li key={reminder.id} className="border-line border-t py-3 first:border-t-0">
                  <div className="text-base font-medium break-words">{reminder.title}</div>
                  <div className="text-muted mt-1 font-mono text-[12px]">
                    {formatDue(reminder.due)}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState text="Nenhum lembrete pendente." />
          )}
        </Card>
      </div>
    </PageShell>
  );
}
