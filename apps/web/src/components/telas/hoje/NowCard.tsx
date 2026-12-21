import type { Ref } from "react";
import { ButtonLink, Card, Label, ProgressBar } from "@/components/ui";

type NowCardProps = {
  block: {
    label: string;
    title: string;
    step: string;
    timerText: string;
    pomodoroText: string;
    pauseText: string;
    progressPercent: number;
  };
  /** Permite levar o foco do teclado para este cartão (depois do "Entendi"). */
  ref?: Ref<HTMLDivElement>;
};

/** Cartão "Agora": a tarefa atual, um passo só, o cronômetro e os atalhos. */
export function NowCard({ block, ref }: NowCardProps) {
  return (
    <Card
      as="section"
      ref={ref}
      tabIndex={-1}
      aria-label="Agora"
      padding="lg"
      className="flex flex-col gap-[18px]"
    >
      <Label strong className="text-[14px]">
        {block.label}
      </Label>
      <h2 className="text-[26px] leading-tight font-semibold">{block.title}</h2>
      <p className="text-ink-2 text-base leading-normal">
        Um passo só: <strong>{block.step}</strong>
      </p>
      <div className="flex flex-wrap items-center gap-5">
        <div className="big-number text-[72px] leading-none">{block.timerText}</div>
        <p className="text-muted text-[15px] leading-normal">
          {block.pomodoroText}
          <br />
          {block.pauseText}
        </p>
      </div>
      <ProgressBar value={block.progressPercent} label="Progresso do pomodoro atual" />
      <div className="flex flex-wrap gap-2.5">
        <ButtonLink href="/foco">Abrir modo foco</ButtonLink>
        <ButtonLink href="/estudo" variant="secondary">
          Abrir o documento
        </ButtonLink>
      </div>
    </Card>
  );
}
