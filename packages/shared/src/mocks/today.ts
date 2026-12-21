import type { DayBlock } from "../schemas/event";
import type { Deadline } from "../schemas/task";

/** Dados de exemplo da tela Hoje (copiados do protótipo, Main.dc.html). */

/** Aviso de mudança no dia. Regra do produto: mudanças são avisadas antes. */
export const todayChange = {
  lead: "1 mudança avisada com antecedência:",
  text: "a orientação com a Profa. [NOME] passou de 14h para 15h. O resto do dia continua igual.",
};

/** O bloco que está acontecendo agora. */
export const currentBlock = {
  label: "Agora · 10h00–11h30",
  title: "Revisar capítulo 2 da dissertação",
  /** Um passo só (regra do produto: um passo por vez). */
  step: "ler a seção 2.3 e marcar o que falta citar.",
  timerText: "18:42",
  pomodoroText: "Pomodoro 2 de 3",
  pauseText: "Pausa de 5 min depois deste",
  progressPercent: 25,
};

export const dayBlocks: DayBlock[] = [
  {
    id: "b1",
    time: "08h00",
    title: "Caminhada e café",
    detail: "Rotina fixa",
    tag: "Feito",
    state: "feito",
  },
  {
    id: "b2",
    time: "10h00",
    title: "Revisar capítulo 2",
    detail: "3 pomodoros · Mestrado",
    tag: "Agora",
    state: "agora",
  },
  {
    id: "b3",
    time: "12h00",
    title: "Almoço e descanso",
    detail: "Sem tela",
    tag: "Pausa",
    state: "depois",
  },
  {
    id: "b4",
    time: "15h00",
    title: "Orientação (mudou)",
    detail: "Chamada de 40 min",
    tag: "Reunião",
    state: "depois",
  },
  {
    id: "b5",
    time: "19h00",
    title: "Estudar Redes no IMD",
    detail: "Ouvir resumo em áudio",
    tag: "Estudo",
    state: "depois",
  },
];

/**
 * Gráfico "Minutos em foco por hora". Uma posição por hora do dia (0h a 23h).
 * Cada ponto vale um trecho de foco: `done` = feito, `planned` = planejado.
 */
export const focusByHour = {
  done: [0, 0, 0, 0, 0, 0, 1, 2, 3, 8, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  planned: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 0, 0, 4, 3, 5, 2, 0, 6, 6, 2, 0, 0],
  description:
    "Gráfico de pontos: foco concentrado entre 9h e 10h; blocos planejados à tarde e à noite",
};

export const focusWeek = {
  minutes: "340",
  delta: "↑ 20%",
  deltaNote: "vs. semana passada",
  description: "minutos em foco nesta semana. Faltam 3 blocos planejados para hoje.",
  rows: [
    { label: "Pomodoros feitos", value: "7" },
    { label: "Maior bloco", value: "50 min" },
    { label: "Pausas feitas", value: "6 de 7" },
  ],
};

export const upcomingDeadlines: Deadline[] = [
  {
    id: "d1",
    title: "Entrega do capítulo 2",
    context: "Mestrado",
    daysLeft: 9,
    dateLabel: "29/12",
  },
  {
    id: "d2",
    title: "Resumo para congresso",
    context: "Doutorado",
    daysLeft: 23,
    dateLabel: "12/01",
  },
  { id: "d3", title: "Prova de Redes", context: "IMD", daysLeft: 30, dateLabel: "19/01" },
];
