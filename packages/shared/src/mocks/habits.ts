import type { Goal } from "../schemas/goal";
import type { Habit } from "../schemas/habit";

/**
 * Dados de exemplo de Hábitos e objetivos (copiados do protótipo, Habitos.dc.html).
 * Como no protótipo, o momento é fixo: semana 51 e hoje é domingo (posição 6).
 */
export const habitsWeek = {
  label: "Semana 51 · hoje é domingo",
  /** Posição de hoje na semana: 0 = segunda ... 6 = domingo. */
  todayIndex: 6,
  /** Total de hábitos cumpridos na semana passada (o protótipo mostra "↑ 3" com 23 feitos). */
  lastWeekTotal: 20,
};

const yes = true;
const no = false;

export const habits: Habit[] = [
  {
    id: "h-a",
    name: "Caminhada de manhã",
    when: "todo dia · 08h",
    checks: [yes, yes, no, yes, yes, yes, yes],
  },
  {
    id: "h-b",
    name: "Revisar flashcards",
    when: "15 min · qualquer hora",
    checks: [yes, no, yes, yes, no, yes, no],
  },
  { id: "h-c", name: "Ler 20 páginas", when: "à noite", checks: [no, yes, yes, no, yes, yes, yes] },
  {
    id: "h-d",
    name: "Desligar telas às 23h",
    when: "todo dia · 23h",
    checks: [yes, yes, yes, no, no, yes, no],
  },
  {
    id: "h-e",
    name: "Planejar o dia seguinte",
    when: "5 min · antes de dormir",
    checks: [yes, yes, no, yes, yes, no, no],
  },
];

export const goals: Goal[] = [
  {
    id: "g1",
    area: "Mestrado",
    name: "Defender a dissertação",
    until: "ago/2027",
    progressLabel: "42%",
    progressPercent: 42,
    nextMilestone: "entregar o capítulo 2 (29/12)",
    linksText: "12 tarefas ligadas em Projetos",
  },
  {
    id: "g2",
    area: "IMD",
    name: "Concluir o técnico em Redes",
    until: "jun/2027",
    progressLabel: "70%",
    progressPercent: 70,
    nextMilestone: "prova de Redes (19/01)",
    linksText: "3 disciplinas no Acadêmico",
  },
  {
    id: "g3",
    area: "Pessoal",
    name: "Ler 12 livros em 2027",
    until: "dez/2027",
    progressLabel: "1/12",
    progressPercent: 8,
    nextMilestone: "terminar Pedagogia da Autonomia",
    linksText: "4 livros na Biblioteca",
  },
];
