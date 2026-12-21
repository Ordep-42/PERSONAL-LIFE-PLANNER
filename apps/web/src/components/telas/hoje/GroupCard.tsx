import type { Member } from "@planner/shared/schemas/member";
import { Card } from "@/components/ui";

type GroupCardProps = { members: readonly Member[] };

/** Grupo de estudo: o grupo vê só o status de cada pessoa (nunca o conteúdo). */
export function GroupCard({ members }: GroupCardProps) {
  return (
    <Card as="section" aria-label="Grupo">
      <h2 className="mb-3.5 text-[20px] font-semibold">
        Grupo de estudo · {members.length} pessoas
      </h2>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[15px]">
        {members.map((member) => (
          <li key={member.id} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="bg-chip text-ink flex size-[34px] shrink-0 items-center justify-center rounded-full text-[14px] font-semibold"
            >
              {member.initials}
            </span>
            <span className="min-w-0 flex-1">{member.name}</span>
            <span className="text-muted text-[14px]">{member.statusText}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
