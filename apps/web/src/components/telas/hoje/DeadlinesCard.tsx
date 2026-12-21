import type { Deadline } from "@planner/shared/schemas/task";
import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";

type DeadlinesCardProps = { deadlines: readonly Deadline[] };

/** Próximos prazos: o texto e quantos dias faltam. O primeiro (mais perto) fica em negrito. */
export function DeadlinesCard({ deadlines }: DeadlinesCardProps) {
  return (
    <Card as="section" aria-label="Prazos">
      <h2 className="mb-3.5 text-[20px] font-semibold">Próximos prazos</h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px]">
        {deadlines.map((deadline, index) => (
          <li key={deadline.id} className="flex justify-between gap-3">
            <span>
              {deadline.title}
              {deadline.context ? ` · ${deadline.context}` : ""}
            </span>
            <span
              className={cn(
                "whitespace-nowrap",
                index === 0 ? "text-ink font-semibold" : "text-ink-2",
              )}
            >
              em {deadline.daysLeft} dias
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
