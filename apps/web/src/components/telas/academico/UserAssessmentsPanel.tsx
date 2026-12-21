"use client";

import { Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import {
  ASSESSMENT_KIND_LABEL,
  assessmentKindSchema,
  userAssessmentSchema,
  type AssessmentKind,
  type UserAssessment,
  type UserCourse,
} from "@planner/shared/schemas/workspace";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FIELD_CLASSES,
  FormField,
  StatusNotice,
  describedBy,
} from "@/components/ui";
import {
  courseName,
  formatDecimal,
  formatGrade,
  formatIsoDate,
  parseDecimal,
  toIsoDate,
} from "@/lib/academic";
import { useNow } from "@/lib/hooks/useNow";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";
import { GRADE_ERROR, GradeModal, readGrade } from "./GradeModal";

type FormValues = {
  title: string;
  courseId: string;
  kind: AssessmentKind;
  /** Vazio = usar o dia de hoje. */
  date: string;
  weight: string;
  grade: string;
};
type FieldName = keyof FormValues;
type FieldErrors = Partial<Record<FieldName, string>>;

const EMPTY_FORM: FormValues = {
  title: "",
  courseId: "",
  kind: "prova",
  date: "",
  weight: "1",
  grade: "",
};

const WEIGHT_ERROR = "O peso precisa ser um número maior que zero. Exemplo: 1 ou 2,5.";
const GRADE_HINT = "De 0 a 10. Pode ficar vazio.";

type UserAssessmentsPanelProps = {
  courses: readonly UserCourse[];
  assessments: readonly UserAssessment[];
};

/**
 * "Avaliações e notas": cadastrar uma avaliação com peso e nota (opcional), listar,
 * lançar ou alterar a nota e apagar.
 */
export function UserAssessmentsPanel({ courses, assessments }: UserAssessmentsPanelProps) {
  const add = useWorkspaceStore((s) => s.add);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);
  const now = useNow(60_000);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [grading, setGrading] = useState<UserAssessment | null>(null);
  const [toDelete, setToDelete] = useState<UserAssessment | null>(null);
  const fieldRefs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLSelectElement | null>>>(
    {},
  );

  // Enquanto a pessoa não escolhe a data, o campo mostra o dia de hoje.
  const dateValue = form.date || (now ? toIsoDate(now) : "");

  function change<K extends FieldName>(field: K, value: FormValues[K]) {
    setForm({ ...form, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const weight = parseDecimal(form.weight);
    const grade = readGrade(form.grade);
    if (weight === null || weight <= 0) nextErrors.weight = WEIGHT_ERROR;
    if (grade === "erro") nextErrors.grade = GRADE_ERROR;

    const result = userAssessmentSchema.safeParse({
      id: newId("aval"),
      title: form.title.trim(),
      courseId: form.courseId,
      kind: form.kind,
      date: dateValue,
      weight: weight !== null && weight > 0 ? weight : 1,
      grade: grade === "erro" ? null : grade,
    });
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !(field in nextErrors)) {
          nextErrors[field as FieldName] = issue.message;
        }
      }
    }

    const order: FieldName[] = ["title", "courseId", "kind", "date", "weight", "grade"];
    const firstWrong = order.find((field) => nextErrors[field]);
    if (firstWrong || !result.success) {
      setErrors(nextErrors);
      setNotice("");
      if (firstWrong) fieldRefs.current[firstWrong]?.focus();
      return;
    }

    add("assessments", result.data);
    // A disciplina e o tipo ficam como estavam: é comum cadastrar várias avaliações seguidas.
    setForm({ ...EMPTY_FORM, courseId: form.courseId, kind: form.kind });
    setErrors({});
    setNotice(`Avaliação cadastrada: ${result.data.title}.`);
  }

  return (
    <Card
      as="section"
      aria-labelledby="avaliacoes-notas-titulo"
      padding="none"
      className="flex min-w-0 flex-[2_1_380px] flex-col gap-4 px-6 py-[22px]"
    >
      <div>
        <h3 id="avaliacoes-notas-titulo" className="text-[18px] font-semibold">
          Avaliações e notas
        </h3>
        <p className="text-muted mt-1 text-[14px] leading-normal">
          Provas, trabalhos, seminários, listas e projetos. O peso entra na conta da média.
        </p>
      </div>

      {courses.length === 0 ? (
        <EmptyState text="Cadastre uma disciplina primeiro. Depois o formulário de avaliação aparece aqui." />
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">
            <FormField htmlFor="avaliacao-titulo" label="Título da avaliação" error={errors.title}>
              <input
                id="avaliacao-titulo"
                ref={(el) => {
                  fieldRefs.current.title = el;
                }}
                type="text"
                value={form.title}
                onChange={(event) => change("title", event.target.value)}
                aria-invalid={errors.title ? true : undefined}
                aria-describedby={describedBy("avaliacao-titulo", errors.title)}
                className={FIELD_CLASSES}
              />
            </FormField>
            <FormField htmlFor="avaliacao-disciplina" label="Disciplina" error={errors.courseId}>
              <select
                id="avaliacao-disciplina"
                ref={(el) => {
                  fieldRefs.current.courseId = el;
                }}
                value={form.courseId}
                onChange={(event) => change("courseId", event.target.value)}
                aria-invalid={errors.courseId ? true : undefined}
                aria-describedby={describedBy("avaliacao-disciplina", errors.courseId)}
                className={FIELD_CLASSES}
              >
                <option value="">Escolha a disciplina</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,140px),1fr))] gap-3">
            <FormField htmlFor="avaliacao-tipo" label="Tipo">
              <select
                id="avaliacao-tipo"
                value={form.kind}
                onChange={(event) => change("kind", assessmentKindSchema.parse(event.target.value))}
                className={FIELD_CLASSES}
              >
                {assessmentKindSchema.options.map((kind) => (
                  <option key={kind} value={kind}>
                    {ASSESSMENT_KIND_LABEL[kind]}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField htmlFor="avaliacao-data" label="Data" error={errors.date}>
              <input
                id="avaliacao-data"
                ref={(el) => {
                  fieldRefs.current.date = el;
                }}
                type="date"
                value={dateValue}
                onChange={(event) => change("date", event.target.value)}
                aria-invalid={errors.date ? true : undefined}
                aria-describedby={describedBy("avaliacao-data", errors.date)}
                className={FIELD_CLASSES}
              />
            </FormField>
            <FormField htmlFor="avaliacao-peso" label="Peso" error={errors.weight}>
              <input
                id="avaliacao-peso"
                ref={(el) => {
                  fieldRefs.current.weight = el;
                }}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={form.weight}
                onChange={(event) => change("weight", event.target.value)}
                aria-invalid={errors.weight ? true : undefined}
                aria-describedby={describedBy("avaliacao-peso", errors.weight)}
                className={FIELD_CLASSES}
              />
            </FormField>
            <FormField
              htmlFor="avaliacao-nota"
              label="Nota (opcional)"
              hint={GRADE_HINT}
              error={errors.grade}
            >
              <input
                id="avaliacao-nota"
                ref={(el) => {
                  fieldRefs.current.grade = el;
                }}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={form.grade}
                onChange={(event) => change("grade", event.target.value)}
                aria-invalid={errors.grade ? true : undefined}
                aria-describedby={describedBy("avaliacao-nota", errors.grade, GRADE_HINT)}
                className={FIELD_CLASSES}
              />
            </FormField>
          </div>
          <Button type="submit" className="self-start">
            Cadastrar avaliação
          </Button>
        </form>
      )}
      <StatusNotice message={notice} />

      {assessments.length === 0 ? (
        <EmptyState text="Nenhuma avaliação cadastrada." />
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {assessments.map((assessment) => (
            <li
              key={assessment.id}
              className="border-line flex flex-wrap items-center gap-x-3 gap-y-1 border-t py-2"
            >
              <div className="min-w-[180px] flex-1">
                <div className="text-[15px] font-semibold break-words">{assessment.title}</div>
                <div className="text-muted text-[13px] break-words">
                  {courseName(courses, assessment.courseId)} ·{" "}
                  {ASSESSMENT_KIND_LABEL[assessment.kind]} · {formatIsoDate(assessment.date)} · Peso{" "}
                  {formatDecimal(assessment.weight)}
                </div>
              </div>
              <span
                className={
                  assessment.grade === null
                    ? "text-muted font-mono text-[13px]"
                    : "font-mono text-[14px] font-semibold"
                }
              >
                {formatGrade(assessment.grade)}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setGrading(assessment)}
                aria-label={`${assessment.grade === null ? "Lançar nota" : "Alterar nota"} de ${assessment.title}`}
              >
                {assessment.grade === null ? "Lançar nota" : "Alterar nota"}
              </Button>
              <button
                type="button"
                onClick={() => setToDelete(assessment)}
                aria-label={`Apagar a avaliação ${assessment.title}`}
                className="text-ink-2 hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
              >
                <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {grading ? (
        <GradeModal
          key={grading.id}
          assessment={grading}
          onClose={() => setGrading(null)}
          onSave={(grade) => {
            update("assessments", grading.id, { grade });
            setNotice(
              grade === null
                ? `Nota de ${grading.title}: pendente.`
                : `Nota de ${grading.title} salva: ${formatGrade(grade)}.`,
            );
            setGrading(null);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title="Apagar a avaliação?"
        description={
          toDelete
            ? `A avaliação ${toDelete.title} e a nota dela serão apagadas. Não dá para desfazer.`
            : ""
        }
        confirmLabel="Apagar"
        onConfirm={() => {
          if (!toDelete) return;
          remove("assessments", toDelete.id);
          setNotice(`Avaliação apagada: ${toDelete.title}.`);
          setToDelete(null);
        }}
      />
    </Card>
  );
}
