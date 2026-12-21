import type { Board, Project } from "../schemas/project";
import type { Task } from "../schemas/task";

/** Dados de exemplo de Projetos (copiados do protótipo, Kanban.dc.html). */

export const dissertationProject: Project = {
  id: "p-dissertacao",
  name: "Dissertação",
  program: "Mestrado em Educação",
  columns: [
    { id: "a-fazer", name: "A fazer", isDone: false },
    { id: "fazendo", name: "Fazendo", isDone: false },
    { id: "esperando", name: "Esperando alguém", isDone: false },
    { id: "feito", name: "Feito", isDone: true },
  ],
  cycle: {
    id: "c-2026-26",
    label: "15 a 28 de dezembro",
    startDate: "2026-12-15",
    endDate: "2026-12-28",
    syncText: "Sincronizado com Plane e Trello há 2 min",
  },
};

const P = dissertationProject.id;

/**
 * As 6 primeiras tarefas e "Transcrever entrevistas 1 a 4" vêm do protótipo.
 * O protótipo diz "6 de 11 tarefas concluídas", mas desenha só 1 cartão em "Feito".
 * As tarefas t08 a t12 foram acrescentadas para a conta fechar (6 feitas de 11)
 * e o contador de cada coluna ser sempre igual ao número de cartões.
 */
export const dissertationTasks: Task[] = [
  {
    id: "t01",
    projectId: P,
    title: "Escrever conclusão parcial",
    nextStep: "listar 3 achados",
    tag: "Escrita",
    estimatePomodoros: 2,
    source: "Plane",
  },
  {
    id: "t02",
    projectId: P,
    title: "Pedir carta ao orientador",
    nextStep: "rascunhar e-mail",
    tag: "Admin",
    estimatePomodoros: 1,
    source: "Planner",
  },
  {
    id: "t03",
    projectId: P,
    title: "Revisar capítulo 2",
    nextStep: "seção 2.3: marcar o que falta citar",
    tag: "Revisão",
    estimatePomodoros: 3,
    source: "Notion",
  },
  {
    id: "t04",
    projectId: P,
    title: "Parecer da banca",
    nextStep: "nada até 05/01",
    tag: "Banca",
    estimatePomodoros: null,
    source: "Trello",
  },
  {
    id: "t05",
    projectId: P,
    title: "Dados da escola parceira",
    nextStep: "cobrar na segunda",
    tag: "Pesquisa",
    estimatePomodoros: null,
    source: "Trello",
  },
  {
    id: "t06",
    projectId: P,
    title: "Transcrever entrevistas 1 a 4",
    nextStep: "concluído",
    tag: "Pesquisa",
    estimatePomodoros: 8,
    source: "Planner",
  },
  {
    id: "t08",
    projectId: P,
    title: "Definir roteiro das entrevistas",
    nextStep: "concluído",
    tag: "Pesquisa",
    estimatePomodoros: 2,
    source: "Trello",
  },
  {
    id: "t09",
    projectId: P,
    title: "Revisar capítulo 1",
    nextStep: "concluído",
    tag: "Revisão",
    estimatePomodoros: 3,
    source: "Notion",
  },
  {
    id: "t10",
    projectId: P,
    title: "Montar o sumário",
    nextStep: "concluído",
    tag: "Escrita",
    estimatePomodoros: 1,
    source: "Plane",
  },
  {
    id: "t11",
    projectId: P,
    title: "Enviar termo de consentimento",
    nextStep: "concluído",
    tag: "Admin",
    estimatePomodoros: 1,
    source: "Trello",
  },
  {
    id: "t12",
    projectId: P,
    title: "Organizar as referências",
    nextStep: "concluído",
    tag: "Pesquisa",
    estimatePomodoros: 2,
    source: "Planner",
  },
];

/** Em qual coluna cada tarefa começa, e em que ordem. */
export const dissertationBoard: Board = {
  "a-fazer": ["t01", "t02"],
  fazendo: ["t03"],
  esperando: ["t04", "t05"],
  feito: ["t06", "t08", "t09", "t10", "t11", "t12"],
};
