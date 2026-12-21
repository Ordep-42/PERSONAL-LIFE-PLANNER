import { Card, Chip } from "@/components/ui";

type WeekSummaryProps = {
  done: number;
  total: number;
  /** Texto do chip. Ex.: "↑ 3 vs. semana passada". */
  comparison: string;
};

/** Resumo da semana: o total de hábitos cumpridos. Sem sequência, sem punição. */
export function WeekSummary({ done, total, comparison }: WeekSummaryProps) {
  return (
    <Card
      as="section"
      aria-label="Resumo da semana"
      className="flex flex-wrap items-center gap-x-9 gap-y-5"
    >
      {/* aria-live: ao marcar um hábito, o leitor de tela lê o novo total. */}
      <div className="flex items-end gap-3.5" aria-live="polite">
        <div className="big-number text-[76px] leading-[0.9] tracking-[-0.05em]">{done}</div>
        <div className="pb-1.5">
          <div className="text-ink-2 text-[14px]">de {total} hábitos cumpridos</div>
          <div className="text-muted mt-1 font-mono text-[12px]">nesta semana</div>
        </div>
      </div>
      <p className="text-ink-2 min-w-0 flex-[1_1_320px] text-[14px] leading-[1.55]">
        Aqui não existe sequência para quebrar. O app conta <strong>o total da semana</strong>,
        então perder um dia não zera nada. Toque no círculo de hoje para marcar.
      </p>
      <Chip variant="accent" mono className="px-2.5 py-1 text-[12px]">
        {comparison}
      </Chip>
    </Card>
  );
}
