import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { PageHeading } from "@/components/app/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import {
  addDays,
  calendarHref,
  type CalendarView,
  dateFromString,
  daysInMonth,
  firstWeekdayOffset,
  getCalendarRange,
  navigationDates,
  parseCalendarView,
  parseDateParam,
  startOfWeek,
  toDateString,
} from "@/modules/core/calendar";
import { findNavItem } from "@/modules/core/navigation";
import { fmtDate, today } from "@/modules/core/utils";
import { getCalendarData } from "@/modules/planner/queries";

import { EventDialog } from "./event-dialog";

const VIEWS: ReadonlyArray<{ value: CalendarView; label: string }> = [
  { value: "mes", label: "Mês" },
  { value: "semana", label: "Semana" },
  { value: "agenda", label: "Agenda" },
  { value: "ano", label: "Ano" },
];

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; date?: string }>;
}) {
  const params = await searchParams;
  const view = parseCalendarView(params.view);
  const anchorString = parseDateParam(params.date);
  const anchorDate = dateFromString(anchorString);
  const range = getCalendarRange(view, anchorDate);
  const userId = await requireUserId();
  const { events, tasks, kinds } = await getCalendarData(
    userId,
    range.from,
    range.to,
  );
  const item = findNavItem("/calendario");
  const nav = navigationDates(view, anchorDate);
  const previousHref = calendarHref(view, nav.previous);
  const nextHref = calendarHref(view, nav.next);
  const todayHref = calendarHref(view);

  const title =
    view === "ano"
      ? String(anchorDate.getFullYear())
      : view === "semana"
        ? `${fmtDate(range.from)} – ${fmtDate(range.to)}`
        : anchorDate.toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric",
          });

  const maxDay = daysInMonth(anchorDate);
  const firstDay = firstWeekdayOffset(anchorDate);

  const dayList =
    view === "semana"
      ? Array.from({ length: 7 }, (_, index) =>
          toDateString(addDays(startOfWeek(anchorDate), index)),
        )
      : view === "agenda"
        ? Array.from({ length: maxDay }, (_, index) =>
            toDateString(
              new Date(
                anchorDate.getFullYear(),
                anchorDate.getMonth(),
                index + 1,
              ),
            ),
          )
        : [];

  type Entry = {
    key: string;
    kind: "event" | "task";
    id: string;
    date: string;
    time: string;
    title: string;
    detail: string;
    done: boolean;
  };

  const entries: Entry[] = [
    ...events.map((event) => ({
      key: `event-${event.id}`,
      kind: "event" as const,
      id: event.id,
      date: event.date,
      time: event.time,
      title: event.title,
      detail: event.kind,
      done: false,
    })),
    ...tasks.map((task) => ({
      key: `task-${task.id}`,
      kind: "task" as const,
      id: task.id,
      date: task.date,
      time: "",
      title: task.title,
      detail: `Tarefa · ${task.category}`,
      done: task.done,
    })),
  ].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.time.localeCompare(b.time) ||
      a.title.localeCompare(b.title),
  );

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<EventDialog kinds={kinds} />}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-foreground capitalize">
                {title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Eventos e prazos registrados no seu calendário.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-full border border-border bg-muted p-1">
                {VIEWS.map((option) => (
                  <Button
                    key={option.value}
                    asChild
                    size="sm"
                    variant={view === option.value ? "secondary" : "ghost"}
                    className="rounded-full"
                  >
                    <Link
                      href={calendarHref(option.value, anchorString)}
                      aria-current={view === option.value ? "page" : undefined}
                    >
                      {option.label}
                    </Link>
                  </Button>
                ))}
              </div>
              <div className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full"
                  aria-label="Período anterior"
                  asChild
                >
                  <Link href={previousHref}>
                    <ChevronLeft className="size-4" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  asChild
                >
                  <Link href={todayHref}>Hoje</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full"
                  aria-label="Próximo período"
                  asChild
                >
                  <Link href={nextHref}>
                    <ChevronRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {view === "mes" ? (
            <div className="mt-6 grid grid-cols-7 gap-1.5">
              {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map((day) => (
                <div
                  key={day}
                  className="pb-1 text-center text-[10px] font-semibold tracking-[0.12em] text-muted-foreground"
                >
                  {day}
                </div>
              ))}
              {Array.from({ length: 42 }, (_, index) => {
                const dayNumber = index - firstDay + 1;
                const valid = dayNumber > 0 && dayNumber <= maxDay;
                const ds = valid
                  ? toDateString(
                      new Date(
                        anchorDate.getFullYear(),
                        anchorDate.getMonth(),
                        dayNumber,
                      ),
                    )
                  : "";
                const dayEvents = valid
                  ? events.filter((event) => event.date === ds)
                  : [];
                const dayTasks = valid
                  ? tasks.filter((task) => task.date === ds)
                  : [];
                return (
                  <div
                    key={valid ? ds : `empty-${index}`}
                    className={
                      valid
                        ? `min-h-20 rounded-xl border p-1.5 sm:min-h-24 ${
                            ds === today()
                              ? "border-primary bg-card ring-1 ring-primary/30"
                              : "border-border bg-card"
                          }`
                        : "min-h-20 rounded-xl border border-transparent bg-muted/30 p-1.5 sm:min-h-24"
                    }
                  >
                    <span className="block text-xs font-semibold text-muted-foreground">
                      {valid ? dayNumber : ""}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <small
                          key={event.id}
                          title={event.title}
                          className="block truncate rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground"
                        >
                          {event.time} {event.title}
                        </small>
                      ))}
                      {dayTasks.slice(0, 2).map((task) => (
                        <small
                          key={task.id}
                          title={task.title}
                          className={
                            task.done
                              ? "block truncate rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground line-through"
                              : "block truncate rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                          }
                        >
                          {task.title}
                        </small>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : view === "ano" ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 12 }, (_, index) => {
                const monthDate = new Date(anchorDate.getFullYear(), index, 1);
                const prefix = toDateString(monthDate).slice(0, 7);
                const eventCount = events.filter((event) =>
                  event.date.startsWith(prefix),
                ).length;
                const taskCount = tasks.filter((task) =>
                  task.date.startsWith(prefix),
                ).length;
                return (
                  <Link
                    key={prefix}
                    href={calendarHref("mes", toDateString(monthDate))}
                    className="rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary/40 hover:bg-muted"
                  >
                    <b className="block text-sm font-semibold text-foreground capitalize">
                      {monthDate.toLocaleDateString("pt-BR", {
                        month: "long",
                      })}
                    </b>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {eventCount} {eventCount === 1 ? "evento" : "eventos"},{" "}
                      {taskCount} {taskCount === 1 ? "tarefa" : "tarefas"}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 space-y-2">
              {dayList.map((ds) => (
                <div
                  key={ds}
                  className="flex flex-wrap items-start gap-3 rounded-2xl border border-border bg-card p-3"
                >
                  <b className="w-32 shrink-0 text-xs font-semibold text-muted-foreground">
                    {fmtDate(ds)}
                  </b>
                  <div className="flex flex-1 flex-wrap gap-2 text-xs">
                    {events
                      .filter((event) => event.date === ds)
                      .map((event) => (
                        <span
                          key={event.id}
                          className="rounded-full bg-accent px-2.5 py-1 font-medium text-accent-foreground"
                        >
                          {event.time} · {event.title}
                        </span>
                      ))}
                    {tasks
                      .filter((task) => task.date === ds)
                      .map((task) => (
                        <span
                          key={task.id}
                          className={
                            task.done
                              ? "rounded-full bg-muted px-2.5 py-1 text-muted-foreground line-through"
                              : "rounded-full bg-muted px-2.5 py-1 text-muted-foreground"
                          }
                        >
                          • {task.title}
                        </span>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 border-t border-border pt-4">
            <h4 className="mb-3 text-sm font-bold text-foreground">
              Eventos e tarefas do período
            </h4>
            <div className="space-y-2">
              {entries.map((entry) => (
                <div
                  key={entry.key}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3 text-sm"
                >
                  <b className="text-xs font-semibold text-accent-foreground">
                    {fmtDate(entry.date)}
                    {entry.time ? ` · ${entry.time}` : ""}
                  </b>
                  <span
                    className={
                      entry.done
                        ? "flex-1 font-medium text-muted-foreground line-through"
                        : "flex-1 font-medium text-foreground"
                    }
                  >
                    {entry.title}
                  </span>
                  <small className="text-xs text-muted-foreground">
                    {entry.detail}
                  </small>
                  <DeleteRecordButton
                    entityKey={entry.kind === "event" ? "events" : "tasks"}
                    id={entry.id}
                    ariaLabel={
                      entry.kind === "event"
                        ? "Excluir evento"
                        : "Excluir tarefa"
                    }
                    title={
                      entry.kind === "event"
                        ? "Excluir evento?"
                        : "Excluir tarefa?"
                    }
                    description={`"${entry.title}" será removido permanentemente.`}
                  />
                </div>
              ))}
              {entries.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhum evento ou tarefa neste período.
                </p>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
