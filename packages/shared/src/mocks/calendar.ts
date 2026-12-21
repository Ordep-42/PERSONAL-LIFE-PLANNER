import type { AgendaItem, CalendarEvent, MonthMark } from "../schemas/event";

/**
 * Dados de exemplo do Calendário (copiados do protótipo, Calendario.dc.html).
 *
 * O protótipo mostra um momento fixo: semana 51 (14 a 20 de dezembro de 2026),
 * hoje = domingo, 20, e agora = 14h39. Na Fase 1 mantemos esse momento fixo,
 * para a tela ficar igual ao protótipo. Na Fase 3 entram a semana e o relógio reais.
 */
export const calendarNow = { date: "2026-12-20", time: "14:39" };

export const calendarWeek = {
  label: "Semana 51 · 14 a 20 de dezembro",
  todayLabel: "Hoje · domingo, 20",
  /** Segunda a domingo. */
  days: [
    { date: "2026-12-14", dow: "seg", num: "14", name: "Segunda-feira, 14 de dezembro" },
    { date: "2026-12-15", dow: "ter", num: "15", name: "Terça-feira, 15 de dezembro" },
    { date: "2026-12-16", dow: "qua", num: "16", name: "Quarta-feira, 16 de dezembro" },
    { date: "2026-12-17", dow: "qui", num: "17", name: "Quinta-feira, 17 de dezembro" },
    { date: "2026-12-18", dow: "sex", num: "18", name: "Sexta-feira, 18 de dezembro" },
    { date: "2026-12-19", dow: "sáb", num: "19", name: "Sábado, 19 de dezembro" },
    { date: "2026-12-20", dow: "dom", num: "20", name: "Domingo, 20 de dezembro" },
  ],
};

export const weekEvents: CalendarEvent[] = [
  { id: "e01", date: "2026-12-14", start: "08:00", end: "17:00", title: "Trabalho", kind: "fixa" },
  {
    id: "e02",
    date: "2026-12-14",
    start: "19:00",
    end: "21:00",
    title: "Aula de Redes",
    kind: "aula",
  },
  { id: "e03", date: "2026-12-15", start: "08:00", end: "17:00", title: "Trabalho", kind: "fixa" },
  {
    id: "e04",
    date: "2026-12-15",
    start: "19:00",
    end: "20:30",
    title: "Estudo UNINTER",
    kind: "estudo",
  },
  { id: "e05", date: "2026-12-16", start: "08:00", end: "17:00", title: "Trabalho", kind: "fixa" },
  { id: "e06", date: "2026-12-16", start: "19:00", end: "20:00", title: "Reunião", kind: "estudo" },
  { id: "e07", date: "2026-12-17", start: "08:00", end: "17:00", title: "Trabalho", kind: "fixa" },
  {
    id: "e08",
    date: "2026-12-17",
    start: "19:00",
    end: "21:00",
    title: "Aula de Redes",
    kind: "aula",
  },
  { id: "e09", date: "2026-12-18", start: "08:00", end: "17:00", title: "Trabalho", kind: "fixa" },
  { id: "e10", date: "2026-12-18", start: "17:00", end: "18:00", title: "Backup", kind: "fixa" },
  {
    id: "e11",
    date: "2026-12-19",
    start: "10:00",
    end: "11:30",
    title: "Revisar capítulo 2",
    kind: "estudo",
  },
  {
    id: "e12",
    date: "2026-12-19",
    start: "15:00",
    end: "16:00",
    title: "Orientação",
    kind: "estudo",
  },
  { id: "e13", date: "2026-12-20", start: "08:00", end: "09:00", title: "Caminhada", kind: "fixa" },
  {
    id: "e14",
    date: "2026-12-20",
    start: "14:00",
    end: "16:00",
    title: "Simulado de Redes",
    kind: "estudo",
  },
  {
    id: "e15",
    date: "2026-12-20",
    start: "18:00",
    end: "19:00",
    title: "Revisar semana",
    kind: "fixa",
  },
];

/** Visão Mês: dezembro de 2026. */
export const calendarMonth = { year: 2026, month: 12, name: "Dezembro de 2026", today: 20 };

export const monthMarks: MonthMark[] = [
  { day: 9, title: "Prova de Redes (sim.)", tone: "evento" },
  { day: 16, title: "Entrega parcial", tone: "evento" },
  { day: 20, title: "Simulado de Redes", tone: "agora" },
  { day: 23, title: "Reunião do grupo", tone: "evento" },
  { day: 25, title: "Natal", tone: "evento" },
  { day: 29, title: "Entrega cap. 2", tone: "prazo" },
];

export const todayAgenda: AgendaItem[] = [
  { id: "a1", time: "08:00", title: "Caminhada", tag: "fixa" },
  { id: "a2", time: "14:00", title: "Simulado de Redes", tag: "agora" },
  { id: "a3", time: "18:00", title: "Revisar a semana e planejar a próxima", tag: "fixa" },
];

export const monthDeadlines = [
  { id: "p1", title: "Entrega do capítulo 2", dateLabel: "29/12" },
  { id: "p2", title: "Relatório da bolsa", dateLabel: "05/01" },
  { id: "p3", title: "APOL de Estrutura de Dados", dateLabel: "10/01" },
];
