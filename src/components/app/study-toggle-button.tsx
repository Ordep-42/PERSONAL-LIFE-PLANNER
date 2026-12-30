"use client";

import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { cn } from "@/lib/utils";
import { toggleStudyAction } from "@/modules/planner/actions";

export function StudyToggleButton({
  studyId,
  done,
}: {
  studyId: string;
  done: boolean;
}) {
  const { run, pending } = useAction();
  return (
    <Button
      variant="outline"
      size="icon"
      disabled={pending}
      aria-label={done ? "Marcar sessão como pendente" : "Concluir sessão"}
      className={cn(
        "size-6 shrink-0 rounded-full p-0",
        done && "border-primary bg-primary text-primary-foreground",
      )}
      onClick={() => {
        void run(() => toggleStudyAction(studyId));
      }}
    >
      {done ? <Check className="size-3.5" /> : null}
    </Button>
  );
}
