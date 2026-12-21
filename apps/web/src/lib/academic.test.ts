import type { StudySession, UserAssessment, UserCourse } from "@planner/shared/schemas/workspace";
import { describe, expect, it } from "vitest";
import {
  courseAverages,
  courseDetail,
  courseName,
  formatDecimal,
  formatGrade,
  formatIsoDate,
  gradesSummary,
  parseDecimal,
  sessionsSummary,
  sortSessions,
  toIsoDate,
  weightedAverage,
} from "./academic";

const redes: UserCourse = {
  id: "c-redes",
  name: "Redes",
  code: "DIM0438",
  teacher: "Ana",
  period: "2026.2",
};
const calculo: UserCourse = { id: "c-calc", name: "Cálculo", code: "", teacher: "", period: "" };

function assessment(
  id: string,
  courseId: string,
  weight: number,
  grade: number | null,
): UserAssessment {
  return {
    id,
    title: `Avaliação ${id}`,
    courseId,
    kind: "prova",
    date: "2026-12-22",
    weight,
    grade,
  };
}

function session(id: string, date: string, minutes: number, done: boolean): StudySession {
  return { id, title: `Sessão ${id}`, subject: "Redes", kind: "Leitura", date, minutes, done };
}

describe("weightedAverage", () => {
  it("faz soma(nota × peso) ÷ soma(peso)", () => {
    // (8 × 2 + 5 × 1) ÷ 3 = 7
    expect(weightedAverage([assessment("a", "x", 2, 8), assessment("b", "x", 1, 5)])).toBe(7);
  });

  it("ignora as avaliações sem nota", () => {
    expect(weightedAverage([assessment("a", "x", 2, 8), assessment("b", "x", 5, null)])).toBe(8);
  });

  it("devolve null quando nenhuma nota foi lançada", () => {
    expect(weightedAverage([])).toBeNull();
    expect(weightedAverage([assessment("a", "x", 1, null)])).toBeNull();
  });

  it("aceita nota zero como nota lançada", () => {
    expect(weightedAverage([assessment("a", "x", 1, 0), assessment("b", "x", 1, 10)])).toBe(5);
  });
});

describe("courseAverages e gradesSummary", () => {
  const assessments = [
    assessment("a", redes.id, 2, 8),
    assessment("b", redes.id, 1, 5),
    assessment("c", redes.id, 1, null),
    assessment("d", calculo.id, 1, null),
  ];

  it("calcula a média de cada disciplina separadamente", () => {
    expect(courseAverages([redes, calculo], assessments)).toEqual([
      { courseId: redes.id, name: "Redes", average: 7, graded: 2, total: 3 },
      { courseId: calculo.id, name: "Cálculo", average: null, graded: 0, total: 1 },
    ]);
  });

  it("conta disciplinas, avaliações e notas lançadas", () => {
    expect(gradesSummary([redes, calculo], assessments)).toEqual({
      courses: 2,
      assessments: 4,
      graded: 2,
    });
  });
});

describe("formatos", () => {
  it("escreve números com vírgula", () => {
    expect(formatDecimal(8.5)).toBe("8,5");
    expect(formatDecimal(7)).toBe("7");
    expect(formatDecimal(7.666)).toBe("7,67");
  });

  it("escreve a nota ou Pendente", () => {
    expect(formatGrade(8.5)).toBe("8,5 / 10");
    expect(formatGrade(0)).toBe("0 / 10");
    expect(formatGrade(null)).toBe("Pendente");
  });

  it("lê número com vírgula ou ponto", () => {
    expect(parseDecimal("8,5")).toBe(8.5);
    expect(parseDecimal(" 7.25 ")).toBe(7.25);
    expect(parseDecimal("10")).toBe(10);
    expect(parseDecimal("")).toBeNull();
    expect(parseDecimal("oito")).toBeNull();
    expect(parseDecimal("-1")).toBeNull();
  });

  it("escreve a data no formato brasileiro", () => {
    expect(formatIsoDate("2026-12-22")).toBe("22/12/2026");
  });

  it("usa o dia de São Paulo, não o de Greenwich", () => {
    // 02h00 em Greenwich do dia 22 ainda é 23h00 do dia 21 em São Paulo.
    expect(toIsoDate(new Date("2026-12-22T02:00:00Z"))).toBe("2026-12-21");
    expect(toIsoDate(new Date("2026-12-22T15:00:00Z"))).toBe("2026-12-22");
  });

  it("mostra o nome da disciplina ou avisa que foi apagada", () => {
    expect(courseName([redes], redes.id)).toBe("Redes");
    expect(courseName([redes], "outra")).toBe("Disciplina apagada");
  });

  it("monta a linha de detalhe da disciplina", () => {
    expect(courseDetail(redes)).toBe("DIM0438 · Ana · 2026.2");
    expect(courseDetail(calculo)).toBe(
      "Sem código · Professor não informado · Período não informado",
    );
  });
});

describe("sessões de estudo", () => {
  it("resume quantas foram feitas e o total de minutos", () => {
    const sessions = [
      session("1", "2026-12-19", 45, true),
      session("2", "2026-12-20", 30, true),
      session("3", "2026-12-21", 20, false),
    ];
    expect(sessionsSummary(sessions)).toBe("2 feitas de 3 · 95 minutos no total");
  });

  it("usa o singular quando é uma só", () => {
    expect(sessionsSummary([session("1", "2026-12-19", 1, true)])).toBe(
      "1 feita de 1 · 1 minuto no total",
    );
  });

  it("avisa quando não há sessão", () => {
    expect(sessionsSummary([])).toBe("Nenhuma sessão cadastrada");
  });

  it("ordena da data mais nova para a mais antiga", () => {
    const sorted = sortSessions([
      session("1", "2026-12-19", 45, true),
      session("2", "2026-12-22", 30, false),
    ]);
    expect(sorted.map((item) => item.id)).toEqual(["2", "1"]);
  });
});
