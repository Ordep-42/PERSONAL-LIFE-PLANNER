import type { Assessment } from "@planner/shared/schemas/assessment";
import { Card, Label } from "@/components/ui";

type AssessmentsPanelProps = { assessments: readonly Assessment[] };

/** Lista "Avaliações e prazos": data, nome e de onde vem. */
export function AssessmentsPanel({ assessments }: AssessmentsPanelProps) {
  return (
    <Card as="section" aria-label="Avaliações e prazos" padding="none" className="px-6 py-[22px]">
      <Label as="h2">Avaliações e prazos</Label>
      <ul className="m-0 mt-2.5 flex list-none flex-col p-0">
        {assessments.map((assessment) => (
          <li
            key={assessment.id}
            className="border-line flex items-baseline gap-3.5 border-t py-2.5"
          >
            <span className="w-12 shrink-0 font-mono text-[12px]">{assessment.dateText}</span>
            <span className="flex-1 text-[14px] leading-[1.4]">{assessment.title}</span>
            <span className="text-muted font-mono text-[11px]">{assessment.origin}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
