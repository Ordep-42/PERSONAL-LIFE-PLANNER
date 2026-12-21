import { Card, Chip, DotChart, Label, StatBlock, type StatRow } from "@/components/ui";

type FocusTodayCardProps = {
  /** Hora atual já formatada ("10:41"), ou `null` enquanto a página carrega. */
  clock: string | null;
  chart: { done: readonly number[]; planned: readonly number[]; description: string };
  week: {
    minutes: string;
    delta: string;
    deltaNote: string;
    description: string;
    rows: readonly StatRow[];
  };
};

/** Cartão "Foco de hoje": gráfico de pontos por hora + o total da semana. */
export function FocusTodayCard({ clock, chart, week }: FocusTodayCardProps) {
  return (
    <Card as="section" aria-label="Foco de hoje" className="flex flex-wrap items-stretch gap-8">
      <div className="flex min-w-0 flex-[3_1_520px] flex-col gap-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Label>Minutos em foco por hora · hoje</Label>
          <Chip variant="dark" mono>
            {clock ? `AGORA ${clock}` : "AGORA"}
          </Chip>
          <span className="text-muted ml-auto font-mono text-[11px]" aria-hidden="true">
            ● feito&nbsp;&nbsp;○ planejado
          </span>
        </div>
        <DotChart done={chart.done} planned={chart.planned} ariaLabel={chart.description} />
      </div>
      <StatBlock
        className="flex-[1_1_260px] md:pl-2"
        value={week.minutes}
        delta={week.delta}
        deltaNote={week.deltaNote}
        description={week.description}
        rows={week.rows}
      />
    </Card>
  );
}
