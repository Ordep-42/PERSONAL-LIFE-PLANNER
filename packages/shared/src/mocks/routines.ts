import type { Routine, RoutineForm } from "../schemas/routine";

/** Dados de exemplo de Demandas fixas (copiados do protótipo, Rotinas.dc.html). */
export const routines: Routine[] = [
  {
    id: "r1",
    title: "Reunião do grupo de estudo",
    repeat: "semanal",
    weekday: 2,
    time: "19:00",
    notice: "1-hora",
    holidayRule: true,
    channels: ["app", "whatsapp"],
    nextText: "quarta, 23/12",
  },
  {
    id: "r2",
    title: "Revisar a semana e planejar a próxima",
    repeat: "semanal",
    weekday: 6,
    time: "18:00",
    notice: "na-hora",
    holidayRule: true,
    channels: ["app", "email"],
    nextText: "domingo, 20/12",
  },
  {
    id: "r3",
    title: "Enviar relatório da bolsa",
    repeat: "mensal-dia-5",
    weekday: null,
    time: "09:00",
    notice: "1-dia-e-1-hora",
    holidayRule: true,
    channels: ["app", "whatsapp", "email"],
    nextText: "terça, 05/01",
  },
  {
    id: "r4",
    title: "Fazer backup das notas",
    repeat: "semanal",
    weekday: 4,
    time: "17:00",
    notice: "na-hora",
    holidayRule: true,
    channels: ["app"],
    nextText: "sexta, 25/12",
  },
];

/** Valores que já vêm preenchidos no formulário "Nova demanda fixa" (como no protótipo). */
export const routineFormDefaults: RoutineForm = {
  title: "Enviar relatório da bolsa",
  repeat: "mensal-dia-5",
  time: "09:00",
  notice: "1-dia-e-1-hora",
  holidayRule: true,
};
