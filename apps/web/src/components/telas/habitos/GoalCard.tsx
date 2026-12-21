import type { Goal } from "@planner/shared/schemas/goal";
import { Card, Label, ProgressBar } from "@/components/ui";

type GoalCardProps = { goal: Goal };

/** Cartão de objetivo: área, prazo, número grande, barra, próximo marco e ligações. */
export function GoalCard({ goal }: GoalCardProps) {
  return (
    <Card as="article" padding="none" className="flex flex-col gap-3 px-6 py-[22px]">
      <div className="flex items-baseline justify-between gap-3">
        <Label>{goal.area}</Label>
        <span className="text-muted font-mono text-[12px]">até {goal.until}</span>
      </div>
      <div className="flex items-end gap-4">
        <div className="big-number text-[52px] leading-[0.9]">{goal.progressLabel}</div>
        <h3 className="pb-1 text-[17px] leading-[1.3] font-semibold">{goal.name}</h3>
      </div>
      <ProgressBar value={goal.progressPercent} height={8} label={`Progresso: ${goal.name}`} />
      <p className="text-ink-2 text-[13px] leading-normal">Próximo marco: {goal.nextMilestone}</p>
      <div className="flex flex-wrap gap-2">
        <span className="bg-chip text-ink rounded-full px-2.5 py-[3px] text-[12px]">
          {goal.linksText}
        </span>
      </div>
    </Card>
  );
}
