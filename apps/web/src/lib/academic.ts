/**
 * Contas e formatos da tela Acadêmico (disciplinas, avaliações com peso e nota, sessões de estudo).
 * Funções puras: recebem os dados e devolvem o resultado, sem ler o relógio nem o navegador.
 *
 * Origem: estas contas vieram do app do grupo (V3, "Ambiente acadêmico" e "Estudos").
 */
import type { StudySession, UserAssessment, UserCourse } from "@planner/shared/schemas/workspace";
import { TIME_ZONE } from "@/lib/dates";

/** Só o que a média precisa saber de uma avaliação. */
type Graded = Pick<UserAssessment, "weight" | "grade">;

/**
 * Média ponderada: soma(nota × peso) ÷ soma(peso).
 * Só entram as avaliações com nota lançada. Sem nenhuma nota, devolve `null`.
 */
export function weightedAverage(assessments: readonly Graded[]): number | null {
  let points = 0;
  let weights = 0;
  for (const assessment of assessments) {
    if (assessment.grade === null) continue;
    points += assessment.grade * assessment.weight;
    weights += assessment.weight;
  }
  return weights > 0 ? points / weights : null;
}

export type CourseAverage = {
  courseId: string;
  name: string;
  /** Média ponderada das notas lançadas. `null` = nenhuma nota lançada. */
  average: number | null;
  /** Quantas avaliações já têm nota. */
  graded: number;
  /** Quantas avaliações a disciplina tem. */
  total: number;
};

/** Uma linha por disciplina, na mesma ordem da lista de disciplinas. */
export function courseAverages(
  courses: readonly UserCourse[],
  assessments: readonly UserAssessment[],
): CourseAverage[] {
  return courses.map((course) => {
    const own = assessments.filter((assessment) => assessment.courseId === course.id);
    return {
      courseId: course.id,
      name: course.name,
      average: weightedAverage(own),
      graded: own.filter((assessment) => assessment.grade !== null).length,
      total: own.length,
    };
  });
}

/** Os 3 números do resumo: disciplinas, avaliações e notas lançadas. */
export function gradesSummary(
  courses: readonly UserCourse[],
  assessments: readonly UserAssessment[],
): { courses: number; assessments: number; graded: number } {
  return {
    courses: courses.length,
    assessments: assessments.length,
    graded: assessments.filter((assessment) => assessment.grade !== null).length,
  };
}

/** Número com vírgula e no máximo 2 casas. Ex.: 8.5 → "8,5"; 7 → "7"; 7.666 → "7,67". */
export function formatDecimal(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

/** Nota como aparece na lista. Ex.: 8.5 → "8,5 / 10"; `null` → "Pendente". */
export function formatGrade(grade: number | null): string {
  return grade === null ? "Pendente" : `${formatDecimal(grade)} / 10`;
}

/**
 * Lê um número digitado com vírgula ou com ponto. Ex.: "8,5" → 8.5.
 * Campo vazio ou texto que não é número → `null`.
 */
export function parseDecimal(text: string): number | null {
  const clean = text.trim().replace(",", ".");
  if (clean === "" || !/^\d+(\.\d+)?$/.test(clean)) return null;
  return Number(clean);
}

/** Data AAAA-MM-DD escrita do jeito brasileiro. Ex.: "2026-12-22" → "22/12/2026". */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return year && month && day ? `${day}/${month}/${year}` : iso;
}

/** O dia de hoje em São Paulo, no formato AAAA-MM-DD (o que o campo de data usa). */
export function toIsoDate(date: Date): string {
  // O formato "en-CA" escreve a data como AAAA-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Nome da disciplina de uma avaliação. Se a disciplina foi apagada, avisa. */
export function courseName(courses: readonly UserCourse[], courseId: string): string {
  return courses.find((course) => course.id === courseId)?.name ?? "Disciplina apagada";
}

/** Linha de detalhe de uma disciplina. Ex.: "DIM0438 · Prof. Ana · 2026.2". */
export function courseDetail(course: UserCourse): string {
  return [
    course.code || "Sem código",
    course.teacher || "Professor não informado",
    course.period || "Período não informado",
  ].join(" · ");
}

/** Resumo literal das sessões. Ex.: "2 feitas de 5 · 95 minutos no total". */
export function sessionsSummary(sessions: readonly StudySession[]): string {
  if (sessions.length === 0) return "Nenhuma sessão cadastrada";
  const done = sessions.filter((session) => session.done).length;
  const minutes = sessions.reduce((sum, session) => sum + session.minutes, 0);
  const doneText = done === 1 ? "1 feita" : `${done} feitas`;
  const minutesText = minutes === 1 ? "1 minuto" : `${minutes} minutos`;
  return `${doneText} de ${sessions.length} · ${minutesText} no total`;
}

/** Sessões da data mais nova para a mais antiga (a ordem de cadastro desempata). */
export function sortSessions(sessions: readonly StudySession[]): StudySession[] {
  return [...sessions].sort((a, b) => b.date.localeCompare(a.date));
}
