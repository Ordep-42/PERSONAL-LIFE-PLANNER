import type { MonthMark } from "@planner/shared/schemas/event";
import { buildMonthCells } from "@/lib/calendar";
import { cn } from "@/lib/cn";

type MonthViewProps = {
  year: number;
  /** 1 = janeiro ... 12 = dezembro */
  month: number;
  /** Nome escrito do mês. Ex.: "Dezembro de 2026". */
  name: string;
  /** Dia de hoje (número), ou `null` se hoje não está neste mês. */
  today: number | null;
  marks: readonly MonthMark[];
};

const DOW_NAMES = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];

/** Cada dia mostra até 2 marcações. O resto vira o texto "e mais N" (a visão Agenda mostra tudo). */
const MAX_MARKS = 2;

/** Cores das marcações: prazo em preto, evento neutro, "agora" em destaque. */
const TONE_CLASSES: Record<MonthMark["tone"], string> = {
  prazo: "bg-accent text-on-accent",
  evento: "bg-chip text-ink",
  agora: "bg-hi text-on-hi",
};

const TONE_NAME: Record<MonthMark["tone"], string> = {
  prazo: "prazo",
  evento: "evento",
  agora: "acontecendo agora",
};

/** Visão Mês: grade de 7 colunas (segunda a domingo), com até 2 marcações por dia. */
export function MonthView({ year, month, name, today, marks }: MonthViewProps) {
  const cells = buildMonthCells(year, month);

  return (
    <div className="min-w-[560px]">
      <h2 className="visually-hidden">{name}</h2>
      <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
        {DOW_NAMES.map((dow) => (
          <div key={dow} className="text-muted px-2 py-1 font-mono text-[11px] uppercase">
            {dow}
          </div>
        ))}
      </div>
      <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
        {cells.map((day, index) => {
          if (day === null) {
            // Espaço vazio antes do dia 1 ou depois do último dia.
            return <li key={`vazio-${index}`} aria-hidden="true" className="min-h-[104px]" />;
          }
          const isToday = day === today;
          const allMarks = marks.filter((mark) => mark.day === day);
          const dayMarks = allMarks.slice(0, MAX_MARKS);
          const hidden = allMarks.length - dayMarks.length;
          return (
            <li key={day} className="bg-surface flex min-h-[104px] flex-col gap-1 rounded-xl p-2">
              <span
                className={cn(
                  "flex h-[26px] min-w-[26px] items-center justify-center self-start rounded-full px-1.5 text-[13px] font-semibold",
                  isToday ? "bg-accent text-on-accent" : "text-ink bg-transparent",
                )}
              >
                {day}
                {isToday ? <span className="visually-hidden"> (hoje)</span> : null}
              </span>
              {dayMarks.map((mark, markIndex) => (
                <span
                  key={`${markIndex}-${mark.title}`}
                  className={cn(
                    "rounded-md px-1.5 py-0.5 text-[11px] leading-[1.3]",
                    TONE_CLASSES[mark.tone],
                  )}
                >
                  {mark.title}
                  <span className="visually-hidden"> ({TONE_NAME[mark.tone]})</span>
                </span>
              ))}
              {hidden > 0 ? (
                <span className="text-ink-2 px-1.5 text-[11px] leading-[1.3]">
                  e mais {hidden}
                  <span className="visually-hidden"> neste dia</span>
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
