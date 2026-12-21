import type { DayBlock } from "@planner/shared/schemas/event";
import { Card, Chip } from "@/components/ui";
import { cn } from "@/lib/cn";

type DayRouteProps = { blocks: readonly DayBlock[] };

/** Roteiro do dia: os blocos na ordem, com horário, título, detalhe e etiqueta. */
export function DayRoute({ blocks }: DayRouteProps) {
  return (
    <Card as="section" aria-label="Roteiro do dia" padding="lg" className="flex flex-col gap-1.5">
      <h2 className="mb-3 text-[20px] font-semibold">Roteiro do dia</h2>
      <ol className="m-0 flex list-none flex-col p-0">
        {blocks.map((block) => (
          <li
            key={block.id}
            aria-current={block.state === "agora" ? "true" : undefined}
            className="border-line flex items-start gap-4 border-t py-3"
          >
            <span className="text-muted w-14 shrink-0 font-mono text-[13px] md:w-[92px]">
              {block.time}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  "block text-base font-semibold",
                  block.state === "feito" ? "text-muted" : "text-ink",
                )}
              >
                {block.title}
              </span>
              <span className="text-muted mt-0.5 block text-[14px]">{block.detail}</span>
            </span>
            <Chip variant={block.state === "agora" ? "accent" : "neutral"}>{block.tag}</Chip>
          </li>
        ))}
      </ol>
    </Card>
  );
}
