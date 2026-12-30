import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { fmtDate } from "@/modules/core/utils";
import { getAcademicForUser } from "@/modules/planner/queries";

import {
  AssessmentForm,
  CourseForm,
  DeleteAcademicButton,
} from "./academics-client";

export default async function AcademicsPage() {
  const userId = await requireUserId();
  const academic = await getAcademicForUser(userId);
  const item = findNavItem("/academico");
  const courses = academic.courses;
  const assessments = academic.assessments;
  const courseNameById = (id: string) =>
    courses.find((course) => course.id === id)?.name ?? "Disciplina removida";

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="space-y-6">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Ambiente acadêmico
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Disciplinas, avaliações, notas e acompanhamento por período.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-muted p-4">
                <strong className="block text-2xl font-bold text-foreground">
                  {courses.length}
                </strong>
                <span className="text-xs text-muted-foreground">
                  Disciplinas
                </span>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <strong className="block text-2xl font-bold text-foreground">
                  {assessments.length}
                </strong>
                <span className="text-xs text-muted-foreground">
                  Avaliações
                </span>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <strong className="block text-2xl font-bold text-foreground">
                  {
                    assessments.filter(
                      (assessment) => assessment.grade !== null,
                    ).length
                  }
                </strong>
                <span className="text-xs text-muted-foreground">
                  Notas lançadas
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Disciplinas
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Cadastre e mantenha suas disciplinas organizadas.
            </p>
            <CourseForm />
            <div className="mt-4 space-y-2">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center gap-3 rounded-xl border border-border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <b className="block text-sm font-semibold text-foreground">
                      {course.name}
                    </b>
                    <span className="block truncate text-xs text-muted-foreground">
                      {course.code || "Sem código"} ·{" "}
                      {course.teacher || "Professor não informado"} ·{" "}
                      {course.period || "Período não informado"}
                    </span>
                  </div>
                  <DeleteAcademicButton
                    collection="courses"
                    id={course.id}
                    ariaLabel="Excluir disciplina"
                  />
                </div>
              ))}
              {courses.length === 0 ? (
                <EmptyState text="Nenhuma disciplina cadastrada ainda." />
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Avaliações e notas
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Provas, trabalhos, seminários e outras atividades avaliativas.
            </p>
            <AssessmentForm courses={courses} />
            <div className="mt-4 space-y-2">
              {assessments.map((assessment) => (
                <div
                  key={assessment.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <b className="block text-sm font-semibold text-foreground">
                      {assessment.title}
                    </b>
                    <span className="block text-xs text-muted-foreground">
                      {courseNameById(assessment.courseId)} · {assessment.kind}{" "}
                      · {fmtDate(assessment.date)} · Peso {assessment.weight}
                    </span>
                  </div>
                  <div className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                    {assessment.grade === null
                      ? "Pendente"
                      : `${assessment.grade.toLocaleString("pt-BR")} / 10`}
                  </div>
                  <DeleteAcademicButton
                    collection="assessments"
                    id={assessment.id}
                    ariaLabel="Excluir avaliação"
                  />
                </div>
              ))}
              {assessments.length === 0 ? (
                <EmptyState text="Nenhuma avaliação cadastrada." />
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
