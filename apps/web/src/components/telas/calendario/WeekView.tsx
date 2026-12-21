import type { CalendarEvent } from "@planner/shared/schemas/event";
import {
  GRID_HEIGHT,
  formatClockBR,
  hourMarks,
  isHappeningNow,
  layoutDayEvents,
  nowLineTop,
} from "@/lib/calendar";
import { cn } from "@/lib/cn";
import { WeekEvent } from "./WeekEvent";

type WeekDay = { date: string; dow: string; num: string; name: string };

type WeekViewProps = {
  days: readonly WeekDay[];
  events: readonly CalendarEvent[];
  /** O momento atual: dia (AAAA-MM-DD) e hora (HH:MM). */
  now: { date: string; time: string };
};

const GRID_COLUMNS = "grid grid-cols-[56px_repeat(7,minmax(0,1fr))] gap-1.5";

/**
 * Visão Semana: coluna de horas (07h a 20h, 44px por hora) + 7 colunas de dias.
 * A largura mínima de 680px evita que as colunas fiquem estreitas demais no celular;
 * quem rola para os lados é o cartão em volta.
 */
export function WeekView({ days, events, now }: WeekViewProps) {
  const marks = hourMarks();
  const lineTop = nowLineTop(now.time);

  return (
    <div className="min-w-[680px]">
      <div className={cn(GRID_COLUMNS, "mb-2")} aria-hidden="true">
        <span />
        {days.map((day) => {
          const today = day.date === now.date;
          return (
            <div
              key={day.date}
              className={cn(
                "flex h-10 items-center justify-center gap-2 rounded-full",
                today ? "bg-accent text-on-accent" : "text-ink bg-transparent",
              )}
            >
              <span className="font-mono text-[12px] uppercase">{day.dow}</span>
              <span className="text-base font-semibold">{day.num}</span>
            </div>
          );
        })}
      </div>

      <div className={GRID_COLUMNS}>
        <div className="relative" style={{ height: GRID_HEIGHT }} aria-hidden="true">
          {marks.map((mark) => (
            <span
              key={mark.label}
              className="text-muted absolute left-0 font-mono text-[11px]"
              style={{ top: mark.top - 6 }}
            >
              {mark.label}
            </span>
          ))}
        </div>

        {days.map((day) => {
          const today = day.date === now.date;
          const dayEvents = layoutDayEvents(events.filter((event) => event.date === day.date));
          return (
            <div
              key={day.date}
              role="group"
              aria-label={today ? `${day.name} (hoje)` : day.name}
              className={cn("relative rounded-xl", today ? "bg-surface-2" : "bg-transparent")}
              style={{ height: GRID_HEIGHT }}
            >
              {marks.map((mark) => (
                <span
                  key={mark.label}
                  aria-hidden="true"
                  className="bg-line absolute right-0 left-0 h-px"
                  style={{ top: mark.top }}
                />
              ))}

              {/* Linha do agora: só na coluna de hoje e ATRÁS dos eventos (z-0; os eventos usam z-1). */}
              {today && lineTop !== null ? (
                <div
                  role="img"
                  aria-label={`Agora, ${formatClockBR(now.time)}`}
                  className="bg-ink absolute right-0 -left-1 z-0 h-0.5"
                  style={{ top: lineTop }}
                >
                  <span className="bg-ink absolute -top-1 -left-1 size-2.5 rounded-full" />
                </div>
              ) : null}

              <ul className="m-0 list-none p-0">
                {dayEvents.map(({ event, indent }) => (
                  <WeekEvent
                    key={event.id}
                    event={event}
                    indent={indent}
                    happeningNow={isHappeningNow(event, now)}
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
