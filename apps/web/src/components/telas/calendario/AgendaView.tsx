import { Trash2 } from "lucide-react";
import { Chip, EmptyState, Label } from "@/components/ui";
import { formatClockBR, type AgendaDay } from "@/lib/calendar";

type AgendaViewProps = {
  days: readonly AgendaDay[];
  /** Dia de hoje (AAAA-MM-DD), para marcar na lista. */
  today: string;
  /** Chamado quando a pessoa pede para apagar um evento criado por ela. */
  onAskDelete: (eventId: string) => void;
};

/**
 * Visão Agenda: lista dos dias do mês que têm evento ou tarefa pendente.
 * Diferente da visão Mês, aqui aparece tudo, sem cortar.
 */
export function AgendaView({ days, today, onAskDelete }: AgendaViewProps) {
  if (days.length === 0) {
    return <EmptyState text="Nenhum evento e nenhuma tarefa pendente neste mês." />;
  }

  return (
    <ol className="m-0 flex list-none flex-col gap-4 p-0">
      {days.map((day) => (
        <li key={day.date}>
          <Label as="h3" className="flex items-center gap-2 px-1 pb-1 font-normal">
            {day.label}
            {day.date === today ? <Chip variant="accent">hoje</Chip> : null}
          </Label>
          <ul className="m-0 list-none p-0">
            {day.events.map((event) => (
              <li
                key={event.id}
                className="border-line flex min-h-11 flex-wrap items-center gap-x-3.5 gap-y-1 border-t px-1 py-1.5"
              >
                <span className="text-muted w-[104px] shrink-0 font-mono text-[12px]">
                  {formatClockBR(event.start)}–{formatClockBR(event.end)}
                </span>
                <span className="min-w-0 flex-1 text-[15px] leading-[1.35]">
                  {event.title}
                  {event.detail ? (
                    <span className="text-ink-2 block text-[13px]">{event.detail}</span>
                  ) : null}
                </span>
                {event.userCreated ? (
                  <button
                    type="button"
                    aria-label={`Apagar o evento ${event.title}`}
                    onClick={() => onAskDelete(event.id)}
                    className="text-ink-2 hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
                  >
                    <Trash2 size={17} strokeWidth={2} aria-hidden="true" />
                  </button>
                ) : null}
              </li>
            ))}
            {day.tasks.map((task) => (
              <li
                key={task.id}
                className="border-line flex min-h-11 flex-wrap items-center gap-x-3.5 gap-y-1 border-t px-1 py-1.5"
              >
                <span className="text-muted w-[104px] shrink-0 font-mono text-[12px] uppercase">
                  Tarefa
                </span>
                <span className="min-w-0 flex-1 text-[15px] leading-[1.35]">{task.title}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
