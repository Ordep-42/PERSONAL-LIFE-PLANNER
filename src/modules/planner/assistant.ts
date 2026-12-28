"use server";

import { requireUserId } from "@/modules/auth/session";
import { fmtDate, today } from "@/modules/core/utils";

import { getPlannerSnapshot } from "./queries";
import type { ActionResult } from "./schema";

export async function askAssistantAction(
  question: string,
): Promise<ActionResult<string>> {
  try {
    const userId = await requireUserId();
    const q = question.trim();
    if (!q) {
      return { ok: false, error: "Digite uma pergunta." };
    }
    const { data } = await getPlannerSnapshot(userId);
    const openTasks = data.tasks.filter((task) => !task.done);
    const events = data.events;
    const projects = data.projects;
    const studies = data.studies;
    const habits = data.habits;

    let answer =
      "Posso ajudar com consultas aos seus dados. Experimente perguntar pelas tarefas pendentes, compromissos próximos ou progresso dos projetos.";
    const lower = q.toLowerCase();
    if (lower.includes("tarefa") || lower.includes("prioridade")) {
      answer = `Você tem ${openTasks.length} tarefa(s) pendente(s). ${
        openTasks
          .slice(0, 5)
          .map(
            (task) => `${task.title} (${task.priority}, ${fmtDate(task.date)})`,
          )
          .join("; ") || "Nenhuma pendência cadastrada."
      }`;
    } else if (lower.includes("agenda") || lower.includes("compromisso")) {
      answer = `Próximos compromissos: ${
        events
          .filter((event) => event.date >= today())
          .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
          .slice(0, 5)
          .map(
            (event) =>
              `${event.title}, ${fmtDate(event.date)} às ${event.time}`,
          )
          .join("; ") || "nenhum compromisso futuro cadastrado."
      }`;
    } else if (lower.includes("projeto")) {
      answer = `Projetos: ${projects.map((project) => `${project.name}: ${project.progress}%`).join("; ") || "nenhum projeto cadastrado."}`;
    } else if (lower.includes("estudo")) {
      answer = `Você registrou ${studies.length} sessão(ões), totalizando ${studies.reduce((total, study) => total + study.minutes, 0)} minutos. ${studies.filter((study) => !study.done).length} ainda estão planejadas.`;
    } else if (lower.includes("hábito") || lower.includes("habito")) {
      answer = `Hábitos de hoje: ${habits.map((habit) => `${habit.name}: ${habit.checked ? "concluído" : "pendente"}`).join("; ") || "nenhum hábito cadastrado."}`;
    }

    return { ok: true, data: answer };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Não foi possível responder agora.",
    };
  }
}
