"use client";

import { Target } from "lucide-react";
import { useEffect, useState } from "react";

import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { useAction } from "@/hooks/use-action";
import type { Goal } from "@/modules/core/types";
import { updateGoalProgressAction } from "@/modules/planner/actions";

export function GoalItem({ goal }: { goal: Goal }) {
  const [value, setValue] = useState(goal.progress);
  const { run, pending } = useAction();

  useEffect(() => {
    setValue(goal.progress);
  }, [goal.progress]);

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border p-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Target className="size-4" />
      </div>
      <div className="min-w-48 flex-1">
        <b className="block text-sm font-semibold text-foreground">
          {goal.title}
        </b>
        <span className="text-xs text-muted-foreground">{goal.why}</span>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <i
            className="block h-full rounded-full bg-primary"
            style={{ width: `${value}%` }}
          />
        </div>
        <small className="mt-1 block text-[11px] text-muted-foreground">
          {goal.target}
        </small>
      </div>
      <strong className="w-12 text-right text-lg font-bold text-foreground">
        {value}%
      </strong>
      <input
        aria-label="Progresso"
        type="range"
        min="0"
        max="100"
        value={value}
        disabled={pending}
        className="w-32 accent-primary"
        onChange={(event) => setValue(Number(event.target.value))}
        onPointerUp={() => {
          void run(() => updateGoalProgressAction(goal.id, value));
        }}
        onKeyUp={() => {
          void run(() => updateGoalProgressAction(goal.id, value));
        }}
      />
      <DeleteRecordButton
        entityKey="goals"
        id={goal.id}
        ariaLabel="Excluir meta"
        title="Excluir meta?"
      />
    </div>
  );
}
