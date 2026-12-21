"use client";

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
import { PageShell } from "@/components/layout/PageShell";
import { PendingNotice, usePendingNotice } from "@/components/telas/hoje/PendingNotice";
import { Button, Card, PageHeader, SegmentedControl } from "@/components/ui";
import { CalendarAside } from "./CalendarAside";
import { MonthView } from "./MonthView";
import { WeekView } from "./WeekView";

type CalendarViewId = "semana" | "mes";

const VIEW_OPTIONS = [
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mês" },
] as const;

/**
 * Tela Calendário (DESIGN.md 5.2; referência: docs/prototipo/codigo/Calendario.dc.html).
 * Na Fase 1 a semana e o "agora" são os do exemplo (mocks/calendar.ts), como no protótipo.
 */
export function CalendarScreen() {
  const [view, setView] = useState<CalendarViewId>("semana");
  const pending = usePendingNotice();

  return (
    <PageShell>
      <PageHeader
        eyebrow={calendarWeek.label}
        title="Calendário"
        actions={
          <>
            <SegmentedControl
              label="Visualização do calendário"
              options={VIEW_OPTIONS}
              value={view}
              onChange={setView}
            />
            <Button className="text-[14px] font-medium" onClick={() => pending.announce()}>
              + Novo evento
            </Button>
          </>
        }
      />
      <PendingNotice message={pending.message} className="-mt-3" />

      <div className="flex flex-wrap items-start gap-6">
        {/* tabIndex=0: quem usa teclado consegue rolar a agenda para os lados com as setas. */}
        <Card
          as="section"
          aria-label={view === "semana" ? "Agenda da semana" : "Agenda do mês"}
          padding="sm"
          tabIndex={0}
          className="min-w-0 flex-[3_1_640px] overflow-x-auto"
        >
          {view === "semana" ? (
            <WeekView days={calendarWeek.days} events={weekEvents} now={calendarNow} />
          ) : (
            <MonthView
              year={calendarMonth.year}
              month={calendarMonth.month}
              name={calendarMonth.name}
              today={calendarMonth.today}
              marks={monthMarks}
            />
          )}
        </Card>

        <CalendarAside
          todayLabel={calendarWeek.todayLabel}
          agenda={todayAgenda}
          deadlines={monthDeadlines}
        />
      </div>
    </PageShell>
  );
}
