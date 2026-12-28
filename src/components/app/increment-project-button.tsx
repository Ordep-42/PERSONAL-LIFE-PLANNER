"use client";

import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { incrementProjectAction } from "@/modules/planner/actions";

export function IncrementProjectButton({ projectId }: { projectId: string }) {
  const { run, pending } = useAction();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        void run(() => incrementProjectAction(projectId));
      }}
    >
      Atualizar +5%
    </Button>
  );
}
