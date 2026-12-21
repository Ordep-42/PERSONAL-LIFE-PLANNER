"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import {
  calendarMonth,
  calendarNow,
  calendarWeek,
  monthDeadlines,
  monthMarks,
  todayAgenda,
  weekEvents,
} from "@planner/shared/mocks/calendar";
import type { CalendarEvent, MonthMark } from "@planner/shared/schemas/event";
import type { UserEvent } from "@planner/shared/schemas/workspace";
import { PageShell } from "@/components/layout/PageShell";
import {
  Button,
  Card,
  ConfirmDialog,
  PageHeader,
  SegmentedControl,
  StatusNotice,
} from "@/components/ui";
import {
  buildAgendaDays,
  countEventsByMonth,
  formatClockBR,
  formatShortDateBR,
  isInMonth,
  monthName,
  parseIsoDate,
  shiftMonth,
  type YearMonth,
} from "@/lib/calendar";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { AgendaView } from "./AgendaView";
import { CalendarAside } from "./CalendarAside";
import { MonthView } from "./MonthView";
import { NewEventDialog } from "./NewEventDialog";
import { PeriodNav } from "./PeriodNav";
import { UserEventsCard } from "./UserEventsCard";
import { WeekView } from "./WeekView";
import { YearView } from "./YearView";

type CalendarViewId = "semana" | "mes" | "agenda" | "ano";

const VIEW_OPTIONS = [
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mês" },
  { value: "agenda", label: "Agenda" },
  { value: "ano", label: "Ano" },
] as const;

const VIEW_REGION_LABEL: Record<CalendarViewId, string> = {
  semana: "Agenda da semana",
  mes: "Agenda do mês",
  agenda: "Lista do mês",
  ano: "Meses do ano",
};

/** O mês de "hoje" no exemplo da Fase 1 (dezembro de 2026). */
const TODAY_MONTH: YearMonth = { year: calendarMonth.year, month: calendarMonth.month };

/** Evento criado pela pessoa, no formato que a grade da semana desenha (branco com borda). */
function toWeekEvent(event: UserEvent): CalendarEvent {
  return {
    id: event.id,
    title: event.title,
    kind: "estudo",
    date: event.date,
    start: event.start,
    end: event.end,
  };
}

/**
 * Tela Calendário (DESIGN.md 5.2; referência: docs/prototipo/codigo/Calendario.dc.html).
 * Na Fase 1 a semana e o "agora" são os do exemplo (mocks/calendar.ts), como no protótipo.
 *
 * As visões Agenda e Ano e o botão "Novo evento" vieram do app do grupo (V3).
 * Os eventos criados ficam salvos no navegador (store do espaço pessoal, lista `events`).
 */
export function CalendarScreen() {
  // Carrega do navegador o que a pessoa já salvou. É preciso pedir aqui porque o código desta
  // tela pode chegar depois do layout raiz, que é quem carrega os stores do app inteiro.
  useRehydrateStore(useWorkspaceStore);

  const [view, setView] = useState<CalendarViewId>("semana");
  /** Mês mostrado nas visões Mês e Agenda (e o ano mostrado na visão Ano). */
  const [shown, setShown] = useState<YearMonth>(TODAY_MONTH);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const userEvents = useWorkspaceStore((s) => s.events);
  const tasks = useWorkspaceStore((s) => s.tasks);
  const add = useWorkspaceStore((s) => s.add);
  const remove = useWorkspaceStore((s) => s.remove);

  const isTodayMonth = shown.year === TODAY_MONTH.year && shown.month === TODAY_MONTH.month;
  const pendingTasks = tasks.filter((task) => !task.done && !task.inbox);
  const deleteTarget = userEvents.find((event) => event.id === deleteId) ?? null;

  // Semana: os eventos de exemplo mais os criados pela pessoa que caem nesta semana.
  const weekDates = new Set(calendarWeek.days.map((day) => day.date));
  const allWeekEvents = [
    ...weekEvents,
    ...userEvents.filter((event) => weekDates.has(event.date)).map(toWeekEvent),
  ];

  // Mês: marcações de exemplo (só em dezembro de 2026), eventos criados e tarefas pendentes.
  const marks: MonthMark[] = [
    ...(isTodayMonth ? monthMarks : []),
    ...userEvents
      .filter((event) => isInMonth(event.date, shown))
      .map((event) => ({
        day: parseIsoDate(event.date).day,
        title: `${formatClockBR(event.start)} ${event.title}`,
        tone: "evento" as const,
      })),
    ...pendingTasks
      .filter((task) => isInMonth(task.date, shown))
      .map((task) => ({
        day: parseIsoDate(task.date).day,
        title: task.title,
        tone: "prazo" as const,
      })),
  ];

  // Agenda: tudo do mês mostrado, em lista.
  const agendaDays = buildAgendaDays(
    shown,
    [
      ...weekEvents.map((event) => ({
        id: event.id,
        date: event.date,
        title: event.title,
        start: event.start,
        end: event.end,
        detail: event.kind === "fixa" ? "Demanda fixa" : "",
        userCreated: false,
      })),
      ...userEvents.map((event) => ({
        id: event.id,
        date: event.date,
        title: event.title,
        start: event.start,
        end: event.end,
        detail: [event.kind, event.location].filter(Boolean).join(" · "),
        userCreated: true,
      })),
    ],
    pendingTasks,
  );

  // Ano: quantos eventos cada mês tem.
  const yearCounts = countEventsByMonth(
    [...weekEvents, ...userEvents].map((event) => event.date),
    shown.year,
  );

  const eyebrow =
    view === "semana"
      ? calendarWeek.label
      : view === "ano"
        ? `Ano de ${shown.year}`
        : monthName(shown);

  function saveEvent(event: UserEvent) {
    add("events", event);
    setNotice(
      `Evento salvo: ${event.title}, ${formatShortDateBR(event.date)}, das ${formatClockBR(event.start)} às ${formatClockBR(event.end)}.`,
    );
  }

  function deleteEvent() {
    if (!deleteTarget) return;
    remove("events", deleteTarget.id);
    setNotice(`Evento apagado: ${deleteTarget.title}.`);
    setDeleteId(null);
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow={eyebrow}
        title="Calendário"
        actions={
          <>
            <SegmentedControl
              label="Visualização do calendário"
              options={VIEW_OPTIONS}
              value={view}
              onChange={setView}
            />
            <Button className="text-[14px] font-medium" onClick={() => setDialogOpen(true)}>
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              Novo evento
            </Button>
          </>
        }
      />
      <StatusNotice message={notice} className={notice ? "-mt-3 self-start" : undefined} />

      <div className="flex flex-wrap items-start gap-6">
        {/* tabIndex=0: quem usa teclado consegue rolar a agenda para os lados com as setas. */}
        <Card
          as="section"
          aria-label={VIEW_REGION_LABEL[view]}
          padding="sm"
          tabIndex={0}
          className="min-w-0 flex-[3_1_640px] overflow-x-auto"
        >
          {view === "semana" ? (
            <WeekView days={calendarWeek.days} events={allWeekEvents} now={calendarNow} />
          ) : null}

          {view === "mes" || view === "agenda" ? (
            <PeriodNav
              label={monthName(shown)}
              previousLabel="Mês anterior"
              nextLabel="Próximo mês"
              onPrevious={() => setShown(shiftMonth(shown, -1))}
              onNext={() => setShown(shiftMonth(shown, 1))}
              backLabel={isTodayMonth ? null : "Voltar para o mês de hoje"}
              onBack={() => setShown(TODAY_MONTH)}
            />
          ) : null}

          {view === "mes" ? (
            <MonthView
              year={shown.year}
              month={shown.month}
              name={monthName(shown)}
              today={isTodayMonth ? calendarMonth.today : null}
              marks={marks}
            />
          ) : null}

          {view === "agenda" ? (
            <AgendaView days={agendaDays} today={calendarNow.date} onAskDelete={setDeleteId} />
          ) : null}

          {view === "ano" ? (
            <>
              <PeriodNav
                label={String(shown.year)}
                previousLabel="Ano anterior"
                nextLabel="Próximo ano"
                onPrevious={() => setShown({ ...shown, year: shown.year - 1 })}
                onNext={() => setShown({ ...shown, year: shown.year + 1 })}
                backLabel={shown.year === TODAY_MONTH.year ? null : "Voltar para o ano de hoje"}
                onBack={() => setShown(TODAY_MONTH)}
              />
              <YearView
                year={shown.year}
                counts={yearCounts}
                currentMonth={shown.year === TODAY_MONTH.year ? TODAY_MONTH.month : null}
                onPickMonth={(month) => {
                  setShown({ year: shown.year, month });
                  setView("mes");
                }}
              />
            </>
          ) : null}
        </Card>

        <CalendarAside
          todayLabel={calendarWeek.todayLabel}
          agenda={todayAgenda}
          deadlines={monthDeadlines}
        >
          <UserEventsCard events={userEvents} onAskDelete={setDeleteId} />
        </CalendarAside>
      </div>

      <NewEventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        // A data sugerida é o "hoje" que a tela mostra (o exemplo da Fase 1).
        defaultDate={calendarNow.date}
        onSave={saveEvent}
      />
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Apagar este evento?"
        description={
          deleteTarget
            ? `O evento "${deleteTarget.title}", de ${formatShortDateBR(deleteTarget.date)}, será apagado. Não dá para desfazer.`
            : ""
        }
        confirmLabel="Apagar evento"
        onConfirm={deleteEvent}
      />
    </PageShell>
  );
}
