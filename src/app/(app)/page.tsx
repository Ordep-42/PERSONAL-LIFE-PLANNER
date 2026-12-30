import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  FolderOpen,
  ListChecks,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/app/empty-state";
import { MetricCard } from "@/components/app/metric-card";
import { PageHeading } from "@/components/app/page-heading";
import { TaskItem } from "@/components/app/task-item";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/modules/auth/session";
import { fmtDate } from "@/modules/core/utils";
import { getDashboardData } from "@/modules/planner/queries";

export default async function OverviewPage() {
  const user = await requireUser();
  const dashboard = await getDashboardData(user.id);
  const { taskStats } = dashboard;
  const openTasks = dashboard.openTasks;
  const openCount = taskStats.total - taskStats.done;
  const percent = taskStats.total
    ? Math.round((taskStats.done / taskStats.total) * 100)
    : 0;
  const upcoming = dashboard.upcomingEvents;
  const pendingReminders = dashboard.pendingReminders;

  return (
    <div className="space-y-6">
      <PageHeading
        title="Seu espaço, em equilíbrio."
        description="Um panorama integrado da sua organização pessoal."
      />

      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-sm sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, var(--app-primary), var(--app-primary-strong))",
        }}
      >
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase">
            <Sparkles className="size-3.5" /> SEU DIA, COM INTENÇÃO
          </div>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Olá, {user.name}.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            Você não precisa resolver tudo hoje. Precisa saber qual é o próximo
            passo.
          </p>
          <Link
            href="/tarefas"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-white/90"
          >
            Revisar prioridades <ChevronRight className="size-4" />
          </Link>
        </div>
        <div className="pointer-events-none absolute -right-10 -bottom-20 hidden size-72 items-center justify-center rounded-full border-[28px] border-white/10 text-right sm:flex">
          <div className="absolute -top-10 -left-16 size-36 rounded-full bg-white/10" />
          <div className="relative text-[11px] leading-relaxed font-semibold tracking-[0.2em] text-white/60">
            MAKE ROOM
            <br />
            <b className="text-base text-white/80">
              FOR WHAT
              <br />
              MATTERS.
            </b>
          </div>
        </div>
        <span className="absolute top-4 right-5 text-[10px] font-semibold tracking-[0.2em] text-white/40">
          PLANNER / 03
        </span>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Tarefas em aberto"
          value={openCount}
          hint="Aguardando sua atenção"
          icon={ListChecks}
          tone="green"
        />
        <MetricCard
          label="Concluídas"
          value={taskStats.done}
          hint={`${percent}% das tarefas registradas`}
          icon={CheckCheck}
          tone="lilac"
        />
        <MetricCard
          label="Projetos ativos"
          value={dashboard.projectCount}
          hint="Frentes em andamento"
          icon={FolderOpen}
          tone="sand"
        />
        <MetricCard
          label="Metas acompanhadas"
          value={dashboard.goalCount}
          hint="Objetivos em construção"
          icon={Target}
          tone="blue"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  Prioridades
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  O que merece sua atenção primeiro.
                </p>
              </div>
              <Button variant="link" size="sm" asChild>
                <Link href="/tarefas">
                  Ver tarefas <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
            {openTasks.slice(0, 5).map((task) => (
              <TaskItem key={task.id} task={task} showDelete={false} />
            ))}
            {openTasks.length === 0 ? (
              <EmptyState text="Nenhuma tarefa pendente." />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Progresso geral
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Uma visão do que já avançou.
            </p>
            <div className="flex items-center justify-center gap-8 py-4">
              <div className="relative size-36">
                <svg viewBox="0 0 120 120" className="size-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="47"
                    fill="none"
                    strokeWidth="9"
                    className="stroke-border"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="47"
                    fill="none"
                    strokeWidth="9"
                    strokeLinecap="round"
                    className="stroke-primary"
                    style={{ strokeDasharray: `${percent * 2.953} 295.3` }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <b className="text-2xl font-bold text-foreground">
                    {percent}%
                  </b>
                  <span className="text-xs text-muted-foreground">
                    concluído
                  </span>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <i className="size-2.5 rounded-full bg-primary" />
                  Concluídas <b className="text-foreground">{taskStats.done}</b>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <i className="size-2.5 rounded-full bg-border" />
                  Em aberto <b className="text-foreground">{openCount}</b>
                </div>
                <div className="max-w-44 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                  <Zap className="mr-1 inline size-3.5" />
                  Progresso sustentável começa com clareza.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  Próximos compromissos
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  O que está no seu horizonte.
                </p>
              </div>
              <Button variant="link" size="sm" asChild>
                <Link href="/calendario">
                  Abrir calendário <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
            {upcoming.map((event) => (
              <div
                key={event.id}
                className="flex items-start gap-3 border-b border-border py-3 last:border-b-0"
              >
                <div className="w-14 shrink-0 rounded-xl bg-muted px-2 py-1.5 text-center text-xs font-bold text-accent-foreground">
                  {event.time}
                </div>
                <div>
                  <b className="block text-sm font-semibold text-foreground">
                    {event.title}
                  </b>
                  <span className="text-xs text-muted-foreground">
                    {fmtDate(event.date)} · {event.kind}
                  </span>
                </div>
              </div>
            ))}
            {upcoming.length === 0 ? (
              <EmptyState text="Nenhum compromisso cadastrado." />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  Lembretes
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Itens que precisam da sua atenção.
                </p>
              </div>
              <Button variant="link" size="sm" asChild>
                <Link href="/notificacoes">
                  Ver central <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
            {pendingReminders.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-start gap-3 border-b border-border py-3 last:border-b-0"
              >
                <Bell className="mt-0.5 size-4 text-accent-foreground" />
                <div>
                  <b className="block text-sm font-semibold text-foreground">
                    {reminder.title}
                  </b>
                  <span className="text-xs text-muted-foreground">
                    {new Date(reminder.due).toLocaleString("pt-BR")}
                  </span>
                </div>
              </div>
            ))}
            {pendingReminders.length === 0 ? (
              <EmptyState text="Nenhum lembrete pendente." />
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm text-muted-foreground sm:p-6">
          <span>
            {taskStats.total} tarefa(s) registradas · {dashboard.eventCount}{" "}
            evento(s) · {dashboard.projectCount} projeto(s)
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href="/calendario">
              <CalendarDays className="size-4" /> Abrir calendário
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
