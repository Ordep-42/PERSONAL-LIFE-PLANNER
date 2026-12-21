import type { ReactNode } from "react";
import type { AgendaItem } from "@planner/shared/schemas/event";
import { Card, Label } from "@/components/ui";
import { cn } from "@/lib/cn";

type CalendarAsideProps = {
  /** Rótulo da lista de hoje. Ex.: "Hoje · domingo, 20". */
  todayLabel: string;
  agenda: readonly AgendaItem[];
  deadlines: ReadonlyArray<{ id: string; title: string; dateLabel: string }>;
  /** Cartão extra no fim da coluna (a lista dos eventos criados pela pessoa). */
  children?: ReactNode;
};

/** Coluna direita do Calendário: a lista de hoje, os prazos do mês e a explicação do tracejado. */
export function CalendarAside({ todayLabel, agenda, deadlines, children }: CalendarAsideProps) {
  return (
    <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-[18px]">
      <Card as="section" aria-label={todayLabel} padding="none" className="p-[22px]">
        <Label as="h2" className="font-normal">
          {todayLabel}
        </Label>
        <ul className="m-0 mt-3 flex list-none flex-col p-0">
          {agenda.map((item) => (
            <li key={item.id} className="border-line flex items-start gap-3.5 border-t py-3">
              <span className="text-muted w-[52px] shrink-0 pt-0.5 font-mono text-[12px]">
                {item.time}
              </span>
              <span className="flex-1 text-[15px] leading-[1.35]">{item.title}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[12px] whitespace-nowrap",
                  item.tag === "agora" ? "bg-hi text-on-hi" : "bg-chip text-ink",
                )}
              >
                {item.tag}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card as="section" aria-label="Prazos deste mês" padding="none" className="p-[22px]">
        <Label as="h2" className="font-normal">
          Prazos deste mês
        </Label>
        <ul className="m-0 mt-3 flex list-none flex-col p-0">
          {deadlines.map((deadline) => (
            <li
              key={deadline.id}
              className="border-line flex justify-between gap-3 border-t py-2.5 text-[14px]"
            >
              <span>{deadline.title}</span>
              <span className="font-mono text-[12px]">{deadline.dateLabel}</span>
            </li>
          ))}
        </ul>
      </Card>

      {children}

      <p className="text-muted px-1 text-[13px] leading-normal">
        Eventos das demandas fixas aparecem tracejados. Se algo mudar de horário, o app avisa antes
        e mantém o resto do dia igual.
      </p>
    </aside>
  );
}
