import { Trash2 } from "lucide-react";
import type { Reminder } from "@planner/shared/schemas/workspace";
import { cn } from "@/lib/cn";
import { formatDue } from "@/lib/reminders";
import { ItemCheck } from "./ItemCheck";

type ReminderRowProps = {
  reminder: Reminder;
  onToggle: () => void;
  onDelete: () => void;
};

/** Uma linha de lembrete: caixa de marcar, título, data e hora, e o botão de apagar. */
export function ReminderRow({ reminder, onToggle, onDelete }: ReminderRowProps) {
  return (
    <li className="border-line flex items-start gap-2 border-t py-2.5 first:border-t-0">
      <ItemCheck
        checked={reminder.done}
        onChange={onToggle}
        label={`Lembrete feito: ${reminder.title}`}
      />
      <div className="min-w-0 flex-1 py-2.5">
        <div
          className={cn(
            "text-base leading-snug font-medium break-words",
            reminder.done && "text-ink-2 line-through",
          )}
        >
          {reminder.title}
        </div>
        <div className="text-muted mt-1 font-mono text-[12px]">{formatDue(reminder.due)}</div>
      </div>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Apagar o lembrete ${reminder.title}`}
        className="text-ink-2 hover:bg-surface-2 mt-1.5 grid size-11 shrink-0 place-items-center rounded-full"
      >
        <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </li>
  );
}
