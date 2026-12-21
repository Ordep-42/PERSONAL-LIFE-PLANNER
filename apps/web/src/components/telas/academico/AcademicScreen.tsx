"use client";

import { academicSummary, assessments, courses } from "@planner/shared/mocks/academic";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { StatusNotice } from "@/components/telas/biblioteca/StatusNotice";
import { Button, PageHeader } from "@/components/ui";
import { useAcademicStore } from "@/lib/store/academic";
import { AssessmentsPanel } from "./AssessmentsPanel";
import { CourseCards } from "./CourseCards";
import { QuizPanel } from "./QuizPanel";
import { TutorPanel } from "./TutorPanel";

/**
 * Tela Acadêmico (DESIGN.md 5.6). Escolher uma disciplina nos cartões do topo
 * troca o tutor e os simulados que aparecem embaixo.
 */
export function AcademicScreen() {
  const selectedId = useAcademicStore((s) => s.selectedCourseId);
  const selectCourse = useAcademicStore((s) => s.selectCourse);
  const [notice, setNotice] = useState("");

  const course = courses.find((item) => item.id === selectedId) ?? courses[0];
  if (!course) return null;

  return (
    <PageShell className="md:gap-6">
      <PageHeader
        eyebrow={academicSummary}
        title="Acadêmico"
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setNotice("O cronograma das disciplinas entra na Fase 3.")}
            >
              Cronograma
            </Button>
            <Button
              size="sm"
              onClick={() => setNotice("Criar disciplina entra na Fase 3. Estas são de exemplo.")}
            >
              + Disciplina
            </Button>
          </>
        }
      />
      <StatusNotice message={notice} />

      <CourseCards courses={courses} selectedId={course.id} onSelect={selectCourse} />

      <div className="flex flex-wrap items-start gap-6">
        <TutorPanel course={course} />
        <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-[18px]">
          <QuizPanel course={course} />
          <AssessmentsPanel assessments={assessments} />
        </div>
      </div>
    </PageShell>
  );
}
