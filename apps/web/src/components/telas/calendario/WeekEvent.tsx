import type { CalendarEvent } from "@planner/shared/schemas/event";
import { eventBox, formatEventRange, isShortEvent } from "@/lib/calendar";
import { cn } from "@/lib/cn";

type WeekEventProps = {
  event: CalendarEvent;
  /** `true` quando o evento está acontecendo agora (fica na cor de destaque). */
  happeningNow: boolean;
  /** Recuo (0 a 3) quando o evento começa enquanto outro ainda não acabou. */
  indent?: number;
};

/** Cada nível de recuo empurra o evento 14px para a direita. */
const INDENT_PX = 14;

/** Aparência por tipo (DESIGN.md 5.2). A demanda fixa é a única tracejada. */
const KIND_CLASSES: Record<CalendarEvent["kind"], string> = {
  aula: "bg-accent text-on-accent border border-transparent",
  estudo: "bg-surface text-ink border border-border",
  fixa: "bg-surface-2 text-ink-2 border border-dashed border-hollow",
};

const KIND_NAME: Record<CalendarEvent["kind"], string> = {
  aula: "aula",
  estudo: "estudo",
  fixa: "demanda fixa",
};

/** Um evento na grade da semana, posicionado pelo horário. */
export function WeekEvent({ event, happeningNow, indent = 0 }: WeekEventProps) {
  const { top, height } = eventBox(event.start, event.end);
  const short = isShortEvent(event.start, event.end);
  const range = formatEventRange(event.start, event.end);

  return (
    <li
      // Em eventos curtos o horário não cabe: ele aparece ao passar o ponteiro (title)
      // e é lido pelo leitor de tela (texto escondido logo abaixo).
      title={`${event.title} · ${range}`}
      className={cn(
        "absolute right-[3px] z-[1] box-border overflow-hidden rounded-[10px]",
        short ? "px-2 py-[5px]" : "px-2 py-1.5",
        happeningNow ? "bg-hi text-on-hi border border-transparent" : KIND_CLASSES[event.kind],
      )}
      style={{ top, height, left: 3 + indent * INDENT_PX }}
    >
      <div
        className={cn(
          "text-[12px] leading-tight font-semibold",
          short && "overflow-hidden text-ellipsis whitespace-nowrap",
        )}
      >
        {event.title}
      </div>
      {short ? (
        <span className="visually-hidden">{range}</span>
      ) : (
        <div className="mt-0.5 font-mono text-[10px]">{range}</div>
      )}
      <span className="visually-hidden">
        {" "}
        ({KIND_NAME[event.kind]}
        {happeningNow ? ", acontecendo agora" : ""})
      </span>
    </li>
  );
}
