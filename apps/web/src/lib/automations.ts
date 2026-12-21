import type { Automation, PersonalTask } from "@planner/shared/schemas/workspace";

/**
 * Regras de automação locais (tela Automações).
 * Só existe um modelo de regra, igual ao do app do grupo. Função pura.
 */

/** O texto fixo que explica o único modelo de regra. */
export const AUTOMATION_RULE_TEXT = "Se houver tarefa com prazo hoje, criar um lembrete.";

export type AutomationRun = {
  /** Títulos dos lembretes que devem ser criados (um por regra que encontrou tarefas). */
  reminderTitles: string[];
  /** Frase literal dizendo o que aconteceu. */
  message: string;
};

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * Executa as regras ligadas. Para cada regra, se houver tarefa pendente com prazo hoje,
 * pede a criação de um lembrete com o nome da regra e a quantidade de tarefas.
 */
export function runAutomations(
  automations: readonly Automation[],
  tasks: readonly PersonalTask[],
  todayIso: string,
): AutomationRun {
  const enabled = automations.filter((rule) => rule.enabled);
  if (automations.length === 0) {
    return { reminderTitles: [], message: "Não há regras. Crie uma regra antes de executar." };
  }
  if (enabled.length === 0) {
    return {
      reminderTitles: [],
      message: "Nenhuma regra está ligada. Nenhum lembrete foi criado.",
    };
  }

  const dueToday = tasks.filter((task) => !task.done && task.date === todayIso);
  if (dueToday.length === 0) {
    return {
      reminderTitles: [],
      message: "Nenhuma tarefa pendente vence hoje. Nenhum lembrete foi criado.",
    };
  }

  const tasksText =
    dueToday.length === 1 ? "1 tarefa vence hoje" : `${dueToday.length} tarefas vencem hoje`;
  const reminderTitles = enabled.map((rule) => `${rule.name}: ${tasksText}`);
  return {
    reminderTitles,
    message: `${plural(enabled.length, "regra executada", "regras executadas")}. ${plural(
      reminderTitles.length,
      "lembrete criado",
      "lembretes criados",
    )} em Notificações.`,
  };
}
