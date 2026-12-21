"use client";

import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { GradesSummary } from "./GradesSummary";
import { UserAssessmentsPanel } from "./UserAssessmentsPanel";
import { UserCoursesPanel } from "./UserCoursesPanel";

/**
 * Parte "Disciplinas e notas" da tela Acadêmico (veio do app do grupo, "Ambiente acadêmico"):
 * resumo, disciplinas cadastradas pela pessoa e avaliações com peso e nota.
 * Os dados ficam salvos no navegador, na chave "planner:dados".
 */
export function GradesSection() {
  // Carrega o que a pessoa já salvou no navegador.
  useRehydrateStore(useWorkspaceStore);
  const courses = useWorkspaceStore((s) => s.courses);
  const assessments = useWorkspaceStore((s) => s.assessments);

  return (
    <section aria-labelledby="disciplinas-notas-titulo" className="flex flex-col gap-[18px]">
      <div>
        <h2 id="disciplinas-notas-titulo" className="text-[22px] font-semibold">
          Disciplinas e notas
        </h2>
        <p className="text-muted mt-1.5 max-w-[760px] text-[15px] leading-normal">
          Aqui ficam as disciplinas e as avaliações que você cadastra. Elas ficam salvas neste
          navegador.
        </p>
      </div>
      <GradesSummary courses={courses} assessments={assessments} />
      <div className="flex flex-wrap items-start gap-6">
        <UserCoursesPanel courses={courses} />
        <UserAssessmentsPanel courses={courses} assessments={assessments} />
      </div>
    </section>
  );
}
