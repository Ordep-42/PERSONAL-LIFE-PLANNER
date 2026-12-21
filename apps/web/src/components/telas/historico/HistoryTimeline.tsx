import { Card, Chip, Label } from "@/components/ui";
import type { ActivityGroup } from "@/lib/history";
import { ActivityDot } from "./ActivityDot";

/** Linha do tempo agrupada por dia: hora, bolinha do tipo, texto e chip da área. */
export function HistoryTimeline({ groups }: { groups: readonly ActivityGroup[] }) {
  return (
    <Card
      as="section"
      aria-label="Linha do tempo"
      padding="none"
      className="px-5 pt-2 pb-5 md:px-7"
    >
      {groups.map((group) => (
        <div key={group.day} className="pt-[18px]">
          <Label as="h2" className="block pb-1.5 font-normal">
            {group.dayLabel}
          </Label>
          <ul className="m-0 list-none p-0">
            {group.items.map((item) => (
              <li
                key={item.id}
                className="border-line flex items-center gap-3 border-t py-3 md:gap-4"
              >
                <span className="text-muted w-12 shrink-0 font-mono text-[12px]">
                  {item.time || (
                    <>
                      <span aria-hidden="true">—</span>
                      <span className="visually-hidden">sem hora</span>
                    </>
                  )}
                </span>
                <ActivityDot kind={item.kind} />
                <span className="min-w-0 flex-1 text-[15px] leading-[1.4]">{item.text}</span>
                <Chip>{item.area}</Chip>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {groups.length === 0 ? (
        <p className="text-muted pt-7 pb-2 text-[15px]">Nada deste tipo nestes dias.</p>
      ) : null}
    </Card>
  );
}
