import type { UserAssessment, UserCourse } from "@planner/shared/schemas/workspace";
import { Card, Label } from "@/components/ui";
import { courseAverages, formatDecimal, gradesSummary } from "@/lib/academic";

type GradesSummaryProps = {
  courses: readonly UserCourse[];
  assessments: readonly UserAssessment[];
};

/**
 * Resumo das notas: 3 números (disciplinas, avaliações, notas lançadas)
 * e a média ponderada de cada disciplina.
 */
export function GradesSummary({ courses, assessments }: GradesSummaryProps) {
  const summary = gradesSummary(courses, assessments);
  const averages = courseAverages(courses, assessments);
  const numbers = [
    { label: "Disciplinas", value: summary.courses },
    { label: "Avaliações", value: summary.assessments },
    { label: "Notas lançadas", value: summary.graded },
  ];

  return (
    <Card
      as="section"
      aria-label="Resumo das notas"
      padding="none"
      className="flex flex-wrap gap-x-10 gap-y-5 px-6 py-[22px]"
    >
      <dl className="m-0 flex flex-wrap gap-x-10 gap-y-4">
        {numbers.map((item) => (
          <div key={item.label} className="flex min-w-[110px] flex-col-reverse gap-1">
            <dt className="label-mono">{item.label}</dt>
            <dd className="big-number m-0 text-[48px] leading-none">{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="min-w-[240px] flex-1">
        <Label as="h3">Média por disciplina</Label>
        {averages.length === 0 ? (
          <p className="text-muted mt-2 text-[14px] leading-normal">
            A média aparece aqui depois que você cadastrar uma disciplina.
          </p>
        ) : (
          <ul className="m-0 mt-1.5 flex list-none flex-col p-0">
            {averages.map((item) => (
              <li
                key={item.courseId}
                className="border-line flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-t py-2.5"
              >
                <span className="min-w-0 text-[15px] break-words">{item.name}</span>
                <span className="text-[15px]">
                  {item.average === null ? (
                    <span className="text-muted">Sem nota lançada</span>
                  ) : (
                    <>
                      <strong className="font-semibold">Média {formatDecimal(item.average)}</strong>
                      <span className="text-muted font-mono text-[12px]">
                        {" "}
                        · {item.graded} de {item.total} com nota
                      </span>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-muted mt-2 text-[13px] leading-normal">
          Conta da média: soma de nota × peso, dividida pela soma dos pesos. Só entram as avaliações
          com nota lançada.
        </p>
      </div>
    </Card>
  );
}
