"use client";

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
import { useRouter } from "next/navigation";

import {
  Empty,
  Metric,
  PageHeading,
  PanelTitle,
  secondaryButtonClass,
  surfaceClass,
  TaskRow,
} from "@/components/ui";
import { usePlanner } from "@/modules/core/planner-context";
import { fmtDate, today } from "@/modules/core/utils";

export default function OverviewPage() {
  const router = useRouter();
  const {
    user,
    online,
    openTasks,
    doneTasks,
    percent,
    projects,
    goals,
    tasks,
    events,
    reminders,
    toggleTask,
  } = usePlanner();

  const upcoming = events
    .filter((e) => e.date >= today())
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 4);
  const pendingReminders = reminders.filter((r) => !r.done).slice(0, 4);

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
            <Sparkles size={14} /> SEU DIA, COM INTENÇÃO
          </div>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Olá, {user}.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            Você não precisa resolver tudo hoje. Precisa saber qual é o próximo
            passo.
          </p>
          <Link
            href="/tarefas"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[var(--app-primary)] transition hover:bg-white/90"
          >
            Revisar prioridades <ChevronRight size={15} />
          </Link>
        </div>
        <div className="pointer-events-none absolute -right-10 -bottom-20 hidden h-72 w-72 items-center justify-center rounded-full border-[28px] border-white/10 text-right sm:flex">
          <div className="absolute -top-10 -left-16 h-36 w-36 rounded-full bg-white/10" />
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

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-bold tracking-tight text-[var(--app-text)]">
            Seu panorama
          </h3>
          <p className="mt-1 text-sm text-[var(--app-muted)]">
            Indicadores do seu espaço pessoal.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-[var(--app-muted)]">
          <i
            className={
              online
                ? "h-2 w-2 rounded-full bg-emerald-500"
                : "h-2 w-2 rounded-full bg-amber-500"
            }
          />
          {online ? "ONLINE" : "OFFLINE · DADOS LOCAIS"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="Tarefas em aberto"
          value={openTasks.length}
          hint="Aguardando sua atenção"
          icon={ListChecks}
          tone="green"
        />
        <Metric
          label="Concluídas"
          value={doneTasks.length}
          hint={`${percent}% das tarefas registradas`}
          icon={CheckCheck}
          tone="lilac"
        />
        <Metric
          label="Projetos ativos"
          value={projects.length}
          hint="Frentes em andamento"
          icon={FolderOpen}
          tone="sand"
        />
        <Metric
          label="Metas acompanhadas"
          value={goals.length}
          hint="Objetivos em construção"
          icon={Target}
          tone="blue"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Prioridades"
            sub="O que merece sua atenção primeiro."
            action="Ver tarefas"
            click={() => router.push("/tarefas")}
          />
          {openTasks.slice(0, 5).map((t) => (
            <TaskRow key={t.id} task={t} toggle={() => toggleTask(t.id)} />
          ))}
          {openTasks.length === 0 ? (
            <Empty text="Nenhuma tarefa pendente." />
          ) : null}
        </section>

        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Progresso geral"
            sub="Uma visão do que já avançou."
          />
          <div className="flex items-center justify-center gap-8 py-4">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="47"
                  fill="none"
                  strokeWidth="9"
                  className="stroke-[var(--app-border)]"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="47"
                  fill="none"
                  strokeWidth="9"
                  strokeLinecap="round"
                  className="stroke-[var(--app-primary)]"
                  style={{
                    strokeDasharray: `${percent * 2.953} 295.3`,
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <b className="text-2xl font-bold text-[var(--app-text)]">
                  {percent}%
                </b>
                <span className="text-xs text-[var(--app-muted)]">
                  concluído
                </span>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-[var(--app-muted)]">
                <i className="h-2.5 w-2.5 rounded-full bg-[var(--app-primary)]" />
                Concluídas{" "}
                <b className="text-[var(--app-text)]">{doneTasks.length}</b>
              </div>
              <div className="flex items-center gap-2 text-[var(--app-muted)]">
                <i className="h-2.5 w-2.5 rounded-full bg-[var(--app-border)]" />
                Em aberto{" "}
                <b className="text-[var(--app-text)]">{openTasks.length}</b>
              </div>
              <div className="max-w-44 rounded-xl bg-[var(--app-surface-muted)] px-3 py-2 text-xs text-[var(--app-muted)]">
                <Zap size={14} className="mr-1 inline" />
                Progresso sustentável começa com clareza.
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Próximos compromissos"
            sub="O que está no seu horizonte."
            action="Abrir calendário"
            click={() => router.push("/calendario")}
          />
          {upcoming.map((e) => (
            <div
              key={e.id}
              className="flex items-start gap-3 border-b border-[var(--app-border)] py-3 last:border-b-0"
            >
              <div className="w-14 shrink-0 rounded-xl bg-[var(--app-surface-muted)] px-2 py-1.5 text-center text-xs font-bold text-[var(--app-primary-text)]">
                {e.time}
              </div>
              <div>
                <b className="block text-sm font-semibold text-[var(--app-text)]">
                  {e.title}
                </b>
                <span className="text-xs text-[var(--app-muted)]">
                  {fmtDate(e.date)} · {e.kind}
                </span>
              </div>
            </div>
          ))}
          {events.length === 0 ? (
            <Empty text="Nenhum compromisso cadastrado." />
          ) : null}
        </section>

        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Lembretes"
            sub="Itens que precisam da sua atenção."
            action="Ver central"
            click={() => router.push("/notificacoes")}
          />
          {pendingReminders.map((r) => (
            <div
              key={r.id}
              className="flex items-start gap-3 border-b border-[var(--app-border)] py-3 last:border-b-0"
            >
              <Bell
                size={16}
                className="mt-0.5 text-[var(--app-primary-text)]"
              />
              <div>
                <b className="block text-sm font-semibold text-[var(--app-text)]">
                  {r.title}
                </b>
                <span className="text-xs text-[var(--app-muted)]">
                  {new Date(r.due).toLocaleString("pt-BR")}
                </span>
              </div>
            </div>
          ))}
          {pendingReminders.length === 0 ? (
            <Empty text="Nenhum lembrete pendente." />
          ) : null}
        </section>
      </div>

      <section
        className={`${surfaceClass} p-5 text-sm text-[var(--app-muted)] sm:p-6`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            {tasks.length} tarefa(s) registradas · {events.length} evento(s) ·{" "}
            {projects.length} projeto(s)
          </span>
          <Link href="/calendario" className={secondaryButtonClass}>
            <CalendarDays size={15} /> Abrir calendário
          </Link>
        </div>
      </section>
    </div>
  );
}
