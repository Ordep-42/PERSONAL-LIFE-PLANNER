import { eventCountText, monthWord } from "@/lib/calendar";
import { cn } from "@/lib/cn";

type YearViewProps = {
  year: number;
  /** Quantos eventos cada mês tem (12 números, de janeiro a dezembro). */
  counts: readonly number[];
  /** Mês de hoje (1 a 12), ou `null` se hoje não está neste ano. */
  currentMonth: number | null;
  onPickMonth: (month: number) => void;
};

/**
 * Visão Ano: um botão por mês, com a contagem de eventos.
 * Clicar em um mês abre a visão Mês daquele mês.
 */
export function YearView({ year, counts, currentMonth, onPickMonth }: YearViewProps) {
  return (
    <ol className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5 p-0">
      {counts.map((count, index) => {
        const month = index + 1;
        const isCurrent = month === currentMonth;
        return (
          <li key={month}>
            <button
              type="button"
              onClick={() => onPickMonth(month)}
              className={cn(
                "bg-surface flex min-h-[76px] w-full flex-col items-start justify-center gap-1 rounded-xl border px-3.5 py-2.5 text-left",
                isCurrent ? "border-ink border-2" : "border-border",
              )}
            >
              <span className="text-[16px] font-semibold capitalize">
                {monthWord(month)}
                <span className="visually-hidden"> de {year}</span>
                {isCurrent ? <span className="visually-hidden"> (mês de hoje)</span> : null}
              </span>
              <span className="text-ink-2 font-mono text-[12px]">{eventCountText(count)}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
