"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  Empty,
  iconButtonClass,
  inputClass,
  PageHeading,
  PanelTitle,
  primaryButtonClass,
  selectClass,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";
import { fmtDate, today } from "@/modules/core/utils";

export default function AcademicsPage() {
  const { academic, user, addCourse, addAssessment, removeAcademic } =
    usePlanner();
  const [courseTitle, setCourseTitle] = useState("");
  const [assessmentTitle, setAssessmentTitle] = useState("");
  const [assessmentCourse, setAssessmentCourse] = useState("");
  const [assessmentDate, setAssessmentDate] = useState(today());
  const [assessmentKind, setAssessmentKind] = useState("Prova");
  const [assessmentWeight, setAssessmentWeight] = useState("1");
  const [assessmentGrade, setAssessmentGrade] = useState("");
  const item = findNavItem("/academico");

  const courses = academic.courses.filter((c) => c.owner === user);
  const assessments = academic.assessments.filter((a) => a.owner === user);
  const courseName = (id: string) =>
    academic.courses.find((c) => c.id === id)?.name || "Disciplina removida";

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="space-y-6">
        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Ambiente acadêmico"
            sub="Disciplinas, avaliações, notas e acompanhamento por período."
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[var(--app-surface-muted)] p-4">
              <strong className="block text-2xl font-bold text-[var(--app-text)]">
                {courses.length}
              </strong>
              <span className="text-xs text-[var(--app-muted)]">
                Disciplinas
              </span>
            </div>
            <div className="rounded-2xl bg-[var(--app-surface-muted)] p-4">
              <strong className="block text-2xl font-bold text-[var(--app-text)]">
                {assessments.length}
              </strong>
              <span className="text-xs text-[var(--app-muted)]">
                Avaliações
              </span>
            </div>
            <div className="rounded-2xl bg-[var(--app-surface-muted)] p-4">
              <strong className="block text-2xl font-bold text-[var(--app-text)]">
                {assessments.filter((a) => a.grade !== null).length}
              </strong>
              <span className="text-xs text-[var(--app-muted)]">
                Notas lançadas
              </span>
            </div>
          </div>
        </section>

        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Disciplinas"
            sub="Cadastre e mantenha suas disciplinas organizadas."
          />
          <div className="flex flex-wrap gap-2">
            <input
              className={`${inputClass} min-w-56 flex-1`}
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="Nome da disciplina"
            />
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => {
                if (addCourse(courseTitle)) {
                  setCourseTitle("");
                }
              }}
            >
              <Plus size={15} /> Adicionar
            </button>
          </div>
          <div className="mt-4 space-y-2">
            {courses.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-2xl border border-[var(--app-border)] p-3"
              >
                <div className="min-w-0 flex-1">
                  <b className="block text-sm font-semibold text-[var(--app-text)]">
                    {c.name}
                  </b>
                  <span className="block truncate text-xs text-[var(--app-muted)]">
                    {c.code || "Sem código"} ·{" "}
                    {c.teacher || "Professor não informado"} ·{" "}
                    {c.period || "Período não informado"}
                  </span>
                </div>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label="Excluir disciplina"
                  onClick={() => removeAcademic("courses", c.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            {courses.length === 0 ? (
              <Empty text="Nenhuma disciplina cadastrada ainda." />
            ) : null}
          </div>
        </section>

        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Avaliações e notas"
            sub="Provas, trabalhos, seminários e outras atividades avaliativas."
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              className={inputClass}
              value={assessmentTitle}
              onChange={(e) => setAssessmentTitle(e.target.value)}
              placeholder="Nome da avaliação"
            />
            <select
              className={selectClass}
              value={assessmentCourse}
              onChange={(e) => setAssessmentCourse(e.target.value)}
            >
              <option value="">Selecione a disciplina</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              className={selectClass}
              value={assessmentKind}
              onChange={(e) => setAssessmentKind(e.target.value)}
            >
              <option>Prova</option>
              <option>Trabalho</option>
              <option>Seminário</option>
              <option>Lista</option>
              <option>Projeto</option>
              <option>Recuperação</option>
            </select>
            <input
              type="date"
              className={inputClass}
              value={assessmentDate}
              onChange={(e) => setAssessmentDate(e.target.value)}
            />
            <input
              type="number"
              min="0"
              step="0.1"
              className={inputClass}
              value={assessmentWeight}
              onChange={(e) => setAssessmentWeight(e.target.value)}
              placeholder="Peso"
            />
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              className={inputClass}
              value={assessmentGrade}
              onChange={(e) => setAssessmentGrade(e.target.value)}
              placeholder="Nota opcional"
            />
          </div>
          <button
            type="button"
            className={`${primaryButtonClass} mt-3`}
            onClick={() => {
              const ok = addAssessment({
                title: assessmentTitle,
                courseId: assessmentCourse,
                date: assessmentDate,
                kind: assessmentKind,
                weight: Number(assessmentWeight) || 1,
                grade: assessmentGrade === "" ? null : Number(assessmentGrade),
              });
              if (ok) {
                setAssessmentTitle("");
                setAssessmentGrade("");
              }
            }}
          >
            <Plus size={15} /> Cadastrar avaliação
          </button>

          <div className="mt-4 space-y-2">
            {assessments.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--app-border)] p-3"
              >
                <div className="min-w-0 flex-1">
                  <b className="block text-sm font-semibold text-[var(--app-text)]">
                    {a.title}
                  </b>
                  <span className="block text-xs text-[var(--app-muted)]">
                    {courseName(a.courseId)} · {a.kind} · {fmtDate(a.date)} ·
                    Peso {a.weight}
                  </span>
                </div>
                <div className="rounded-full bg-[var(--app-accent)] px-3 py-1 text-xs font-semibold text-[var(--app-primary)]">
                  {a.grade === null
                    ? "Pendente"
                    : `${a.grade.toLocaleString("pt-BR")} / 10`}
                </div>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label="Excluir avaliação"
                  onClick={() => removeAcademic("assessments", a.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            {assessments.length === 0 ? (
              <Empty text="Nenhuma avaliação cadastrada." />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
