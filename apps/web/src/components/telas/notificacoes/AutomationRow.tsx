import { Trash2 } from "lucide-react";
import type { Automation } from "@planner/shared/schemas/workspace";
import { cn } from "@/lib/cn";
import { AUTOMATION_RULE_TEXT } from "@/lib/automations";

type AutomationRowProps = {
  rule: Automation;
  onToggle: () => void;
  onDelete: () => void;
};

/** Uma regra: nome, o que ela faz, o interruptor de ligar/desligar e o botão de apagar. */
export function AutomationRow({ rule, onToggle, onDelete }: AutomationRowProps) {
  return (
    <li className="border-line flex flex-wrap items-center gap-x-3 gap-y-1 border-t py-3 first:border-t-0">
      <div className="min-w-0 flex-[1_1_240px]">
        <div className="text-base leading-snug font-medium break-words">{rule.name}</div>
        <div className="text-ink-2 mt-1 text-[14px]">{AUTOMATION_RULE_TEXT}</div>
      </div>
      {/* Interruptor: o estado aparece em texto (Ligada / Desligada), não só na posição da bolinha. */}
      <button
        type="button"
        role="switch"
        aria-checked={rule.enabled}
        aria-label={`Regra ${rule.name}`}
        onClick={onToggle}
        className="text-ink flex min-h-11 items-center gap-2.5 rounded-full pr-1 text-[14px]"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5",
            rule.enabled ? "bg-accent border-accent justify-end" : "bg-track border-border",
          )}
        >
          <span
            className={cn("size-[18px] rounded-full", rule.enabled ? "bg-on-accent" : "bg-surface")}
          />
        </span>
        <span className="w-[74px] text-left">{rule.enabled ? "Ligada" : "Desligada"}</span>
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Apagar a regra ${rule.name}`}
        className="text-ink-2 hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
      >
        <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </li>
  );
}
