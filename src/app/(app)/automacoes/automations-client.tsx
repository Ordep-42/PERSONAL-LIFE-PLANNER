"use client";

import { Plus, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/hooks/use-action";
import {
  createAutomationAction,
  runAutomationsAction,
  setAutomationEnabledAction,
} from "@/modules/planner/actions";

export function CreateAutomationForm() {
  const [name, setName] = useState("");
  const { run, pending } = useAction();

  return (
    <div className="flex flex-wrap gap-2">
      <Input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Nome da automação"
        className="min-w-56 flex-1"
      />
      <Button
        type="button"
        disabled={pending || !name.trim()}
        onClick={() => {
          if (!name.trim()) {
            return;
          }
          void run(() => createAutomationAction({ name }), {
            success: "Regra criada.",
            onSuccess: () => setName(""),
          });
        }}
      >
        <Plus className="size-4" /> Criar regra
      </Button>
    </div>
  );
}

export function AutomationSwitch({
  automationId,
  enabled,
  label,
}: {
  automationId: string;
  enabled: boolean;
  label: string;
}) {
  const { run, pending } = useAction();
  return (
    <Switch
      checked={enabled}
      disabled={pending}
      onCheckedChange={(checked) => {
        void run(() => setAutomationEnabledAction(automationId, checked));
      }}
      aria-label={label}
    />
  );
}

export function RunAutomationsButton() {
  const { run, pending } = useAction();
  return (
    <Button
      type="button"
      variant="outline"
      className="mt-4"
      disabled={pending}
      onClick={() => {
        void run(() => runAutomationsAction(), {
          onSuccess: (made) => {
            if (made > 0) {
              toast.success(`${made} automação(ões) executada(s).`);
            } else {
              toast.info("Nenhuma condição atendida.");
            }
          },
        });
      }}
    >
      <Zap className="size-4" /> Executar regras agora
    </Button>
  );
}
