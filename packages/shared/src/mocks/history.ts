import type { Activity, HistoryStat } from "../schemas/activity";

/** Resumo da semana (dados do protótipo, Historico.dc.html). */
export const historyStats: HistoryStat[] = [
  { label: "Tarefas feitas", value: "23", note: "nesta semana" },
  { label: "Tempo em foco", value: "11h20", note: "27 pomodoros" },
  { label: "Materiais lidos", value: "4", note: "186 páginas" },
  { label: "Hábitos", value: "23/35", note: "total da semana" },
];

const today = { day: "2026-12-20", dayLabel: "Hoje · domingo, 20" };
const yesterday = { day: "2026-12-19", dayLabel: "Ontem · sábado, 19" };

/** Linha do tempo, do mais novo para o mais antigo (dados do protótipo). */
export const historyActivities: Activity[] = [
  {
    id: "a1",
    ...today,
    time: "14:00",
    kind: "estudo",
    text: "Começou o simulado de Redes (20 questões)",
    area: "Acadêmico",
  },
  {
    id: "a2",
    ...today,
    time: "11:20",
    kind: "arquivo",
    text: "Anotou 3 trechos na Apostila de Redes, p. 42",
    area: "Biblioteca",
  },
  {
    id: "a3",
    ...today,
    time: "10:41",
    kind: "foco",
    text: "Concluiu o pomodoro 2 de 3 · 25 min",
    area: "Foco",
  },
  {
    id: "a4",
    ...today,
    time: "08:55",
    kind: "habito",
    text: 'Marcou "Caminhada de manhã"',
    area: "Hábitos",
  },
  {
    id: "a5",
    ...yesterday,
    time: "16:10",
    kind: "tarefa",
    text: 'Moveu "Revisar capítulo 2" para Fazendo',
    area: "Projetos",
  },
  {
    id: "a6",
    ...yesterday,
    time: "15:45",
    kind: "tarefa",
    text: 'Concluiu "Orientação"',
    area: "Calendário",
  },
  {
    id: "a7",
    ...yesterday,
    time: "11:30",
    kind: "foco",
    text: "Bloco de 50 min sem interrupção",
    area: "Foco",
  },
  {
    id: "a8",
    ...yesterday,
    time: "10:02",
    kind: "estudo",
    text: "Gerou 12 flashcards de Metodologia",
    area: "Acadêmico",
  },
  {
    id: "a9",
    ...yesterday,
    time: "09:15",
    kind: "arquivo",
    text: 'Importou "Anotações da aula 12" do Samsung Notes',
    area: "Biblioteca",
  },
];
