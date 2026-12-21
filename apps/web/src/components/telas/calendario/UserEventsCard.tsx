import { Trash2 } from "lucide-react";
import type { UserEvent } from "@planner/shared/schemas/workspace";
import { Card, Label } from "@/components/ui";
import { formatClockBR, formatShortDateBR } from "@/lib/calendar";

type UserEventsCardProps = {
  events: readonly UserEvent[];
  onAskDelete: (eventId: string) => void;
};

/**
 * Cartão "Eventos criados por você": lista todos os eventos que a pessoa criou,
 * em ordem de data, com o botão de apagar. Fica visível em qualquer visão do Calendário.
 */
export function UserEventsCard({ events, onAskDelete }: UserEventsCardProps) {
  const sorted = [...events].sort((a, b) =>
    `${a.date}T${a.start}`.localeCompare(`${b.date}T${b.start}`),
  );

  return (
    <Card as="section" aria-label="Eventos criados por você" padding="none" className="p-[22px]">
      <Label as="h2" className="font-normal">
        Eventos criados por você
      </Label>
      {sorted.length === 0 ? (
        <p className="text-muted mt-3 text-[14px] leading-normal">
          Nenhum ainda. Use o botão “Novo evento”.
        </p>
      ) : (
        <ul className="m-0 mt-3 flex list-none flex-col p-0">
          {sorted.map((event) => (
            <li key={event.id} className="border-line flex items-center gap-3 border-t py-1.5">
              <span className="text-muted w-[52px] shrink-0 font-mono text-[12px]">
                {formatShortDateBR(event.date)}
              </span>
              <span className="min-w-0 flex-1 text-[14px] leading-[1.35]">
                {event.title}
                <span className="text-ink-2 block font-mono text-[12px]">
                  {formatClockBR(event.start)}–{formatClockBR(event.end)}
                  {event.location ? ` · ${event.location}` : ""}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Apagar o evento ${event.title}`}
                onClick={() => onAskDelete(event.id)}
                className="text-ink-2 hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
              >
                <Trash2 size={17} strokeWidth={2} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
