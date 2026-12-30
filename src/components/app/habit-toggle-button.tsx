"use client";

import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { toggleHabitAction } from "@/modules/planner/actions";

export function HabitToggleButton({
  habitId,
  checked,
}: {
  habitId: string;
  checked: boolean;
}) {
  const { run, pending } = useAction();
  return (
    <Button
      size="sm"
      variant={checked ? "default" : "outline"}
      disabled={pending}
      onClick={() => {
        void run(() => toggleHabitAction(habitId));
      }}
    >
      {checked ? "Feito hoje" : "Marcar feito"}
    </Button>
  );
}
