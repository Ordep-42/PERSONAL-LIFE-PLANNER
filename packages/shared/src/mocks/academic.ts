import type { Assessment } from "../schemas/assessment";
import type { Course, Topic } from "../schemas/course";

/**
 * Dados de exemplo da tela Acadêmico (copiados do protótipo, Academico.dc.html).
 * O protótipo só informa QUANTOS conteúdos cada disciplina tem e quantos foram estudados,
 * então os nomes ficam genéricos: "Conteúdo 1", "Conteúdo 2"...
 */
function makeTopics(courseId: string, total: number, studied: number): Topic[] {
  return Array.from({ length: total }, (_, index) => ({
    id: `${courseId}-t${index + 1}`,
    title: `Conteúdo ${index + 1}`,
    studied: index < studied,
  }));
}

export const courses: Course[] = [
  {
    id: "redes",
    name: "Redes de Computadores",
    shortName: "Redes",
    where: "IMD · técnico",
    topics: makeTopics("redes", 10, 6),
    nextAssessment: { title: "Prova da unidade 3", dueText: "em 30 dias", highlight: true },
    tutor: {
      question: "Qual a diferença entre o handshake do TCP e o UDP?",
      answer:
        "O TCP troca três mensagens antes de enviar dados (SYN, SYN-ACK, ACK) para garantir que os dois lados estão prontos. O UDP não faz isso: ele simplesmente envia.",
      citation: "Apostila cap. 3, p. 41",
    },
    quiz: { lastScore: "7,5", info: "20 questões · 14/12", history: [5.5, 6, 7, 6.5, 7.5] },
  },
  {
    id: "ed",
    name: "Estrutura de Dados",
    shortName: "Estrutura de Dados",
    where: "UNINTER · CC",
    topics: makeTopics("ed", 8, 3),
    nextAssessment: { title: "APOL 2", dueText: "em 21 dias", highlight: false },
    tutor: {
      question: "Quando uso uma pilha e quando uso uma fila?",
      answer:
        "Pilha quando o último que entrou deve sair primeiro, como o botão de desfazer. Fila quando quem chegou primeiro é atendido primeiro, como uma fila de impressão.",
      citation: "Slides aula 4, p. 9",
    },
    quiz: { lastScore: "8,0", info: "10 questões · 11/12", history: [6, 7, 8] },
  },
  {
    id: "met",
    name: "Metodologia da Pesquisa",
    shortName: "Metodologia",
    where: "Mestrado",
    topics: makeTopics("met", 6, 5),
    nextAssessment: { title: "Entrega do capítulo 2", dueText: "em 9 dias", highlight: false },
    tutor: {
      question: "Minha revisão de literatura precisa de quantas fontes?",
      answer:
        "O guia do programa não fixa um número. Ele pede que a revisão cubra os autores centrais do tema e os estudos dos últimos 5 anos.",
      citation: "Guia do programa, p. 12",
    },
    quiz: { lastScore: "—", info: "sem simulados", history: [] },
  },
];

/** Disciplina que começa escolhida (a mesma do protótipo). */
export const defaultCourseId = "redes";

/** Texto do rótulo acima do título da tela. */
export const academicSummary = "3 disciplinas · 1 avaliação nos próximos 30 dias";

export const assessments: Assessment[] = [
  {
    id: "av-cap2",
    courseId: "met",
    title: "Entrega do capítulo 2",
    date: "2026-12-29",
    dateText: "29/12",
    origin: "mestrado",
  },
  {
    id: "av-apol2",
    courseId: "ed",
    title: "APOL 2 · Estrutura de Dados",
    date: "2027-01-10",
    dateText: "10/01",
    origin: "uninter",
  },
  {
    id: "av-prova3",
    courseId: "redes",
    title: "Prova da unidade 3 · Redes",
    date: "2027-01-19",
    dateText: "19/01",
    origin: "imd",
  },
  {
    id: "av-seminario",
    courseId: "met",
    title: "Seminário de Metodologia",
    date: "2027-02-02",
    dateText: "02/02",
    origin: "mestrado",
  },
];
