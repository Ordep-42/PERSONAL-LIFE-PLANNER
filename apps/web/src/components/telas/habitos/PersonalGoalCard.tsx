import { Trash2 } from "lucide-react";
import type { PersonalGoal } from "@planner/shared/schemas/workspace";
import { Card, Label } from "@/components/ui";

type PersonalGoalCardProps = {
  goal: PersonalGoal;
  onProgress: (progress: number) => void;
  onDelete: () => void;
};

/**
 * Cartão de uma meta criada pela pessoa: título, motivo, indicador de sucesso
 * e um controle deslizante para ajustar o progresso (de 0 a 100, de 5 em 5).
 */
export function PersonalGoalCard({ goal, onProgress, onDelete }: PersonalGoalCardProps) {
  const sliderId = `meta-progresso-${goal.id}`;
  return (
    <Card as="article" padding="none" className="flex flex-col gap-3 px-6 py-[22px]">
      <div className="flex items-center justify-between gap-3">
        <Label>Sua meta</Label>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Apagar a meta ${goal.title}`}
          className="text-ink-2 hover:bg-surface-2 -my-2 -mr-2.5 grid size-11 shrink-0 place-items-center rounded-full"
        >
          <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      <div className="flex items-end gap-4">
        <div className="big-number text-[52px] leading-[0.9]" aria-hidden="true">
          {goal.progress}%
        </div>
        <h3 className="min-w-0 pb-1 text-[17px] leading-[1.3] font-semibold break-words">
          {goal.title}
        </h3>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={sliderId} className="text-ink-2 text-[13px]">
          Progresso de {goal.title}
        </label>
        {/* A altura de 44px é a área de toque; o trilho desenhado é fino. */}
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={5}
          value={goal.progress}
          onChange={(event) => onProgress(Number(event.target.value))}
          aria-valuetext={`${goal.progress}%`}
          className="accent-accent h-11 w-full cursor-pointer"
        />
      </div>
      {goal.why ? (
        <p className="text-ink-2 text-[13px] leading-normal break-words">Motivo: {goal.why}</p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <span className="bg-chip text-ink rounded-full px-2.5 py-[3px] text-[12px] break-words">
          Indicador: {goal.target}
        </span>
      </div>
    </Card>
  );
}
