import { PRIORITY_LABEL, type WorkspaceData } from "@planner/shared/schemas/workspace";

/**
 * Assistente local do Planner.
 *
 * Não usa IA. É uma função pura: recebe os dados do espaço pessoal, a pergunta e o dia de hoje,
 * e devolve uma resposta montada com os registros. A mesma pergunta com os mesmos dados dá
 * sempre a mesma resposta.
 *
 * Origem: função `sendLocalAssistant` do app do grupo (V3).
 */

/** Texto que aparece quando a pergunta não fala de nenhum dos assuntos conhecidos. */
export const LOCAL_ASSISTANT_HELP =
  "Eu respondo consultas sobre os dados deste navegador. Pergunte sobre tarefas pendentes, compromissos, projetos, estudos ou hábitos.";

/** Quantos itens entram em uma resposta, no máximo. */
const MAX_ITEMS = 5;

/** Tira acentos e deixa em minúsculas, para "hábito" e "habito" darem o mesmo resultado. */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** "2026-12-21" vira "21/12". */
function shortDate(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}

/** "14:00" vira "14h00". */
function shortTime(clock: string): string {
  return clock.replace(":", "h");
}

/** Posição do dia na semana, de segunda (0) a domingo (6). */
export function weekdayIndex(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  // Meio-dia em UTC: o dia da semana não muda com o fuso.
  const sundayFirst = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1, 12)).getUTCDay();
  return (sundayFirst + 6) % 7;
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

function answerTasks(data: WorkspaceData): string {
  const open = data.tasks.filter((task) => !task.done);
  if (open.length === 0) return "Você não tem tarefa pendente.";
  const list = open
    .slice(0, MAX_ITEMS)
    .map(
      (task) =>
        `${task.title} (prioridade ${PRIORITY_LABEL[task.priority].toLowerCase()}, ${shortDate(task.date)})`,
    )
    .join("; ");
  const rest = open.length > MAX_ITEMS ? ` Mostrei as ${MAX_ITEMS} primeiras.` : "";
  return `Você tem ${plural(open.length, "tarefa pendente", "tarefas pendentes")}: ${list}.${rest}`;
}

function answerEvents(data: WorkspaceData, todayIso: string): string {
  const next = data.events
    .filter((event) => event.date >= todayIso)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
    .slice(0, MAX_ITEMS);
  if (next.length === 0) return "Você não tem compromisso futuro cadastrado no Calendário.";
  const list = next
    .map((event) => `${event.title}, ${shortDate(event.date)} às ${shortTime(event.start)}`)
    .join("; ");
  return `Próximos compromissos: ${list}.`;
}

function answerProjects(data: WorkspaceData): string {
  if (data.projects.length === 0) return "Você não tem projeto cadastrado.";
  const list = data.projects.map((project) => `${project.name}: ${project.progress}%`).join("; ");
  return `Projetos: ${list}.`;
}

function answerStudies(data: WorkspaceData): string {
  const sessions = data.studySessions;
  if (sessions.length === 0) return "Você não tem sessão de estudo registrada.";
  const minutes = sessions.reduce((total, session) => total + session.minutes, 0);
  const planned = sessions.filter((session) => !session.done).length;
  return `Você registrou ${plural(sessions.length, "sessão de estudo", "sessões de estudo")}, com ${minutes} minutos no total. ${plural(planned, "ainda está planejada", "ainda estão planejadas")}.`;
}

function answerHabits(data: WorkspaceData, todayIso: string): string {
  if (data.habits.length === 0) return "Você não tem hábito cadastrado.";
  const today = weekdayIndex(todayIso);
  const list = data.habits
    .map((habit) => `${habit.name}: ${habit.checks[today] ? "feito hoje" : "ainda não feito hoje"}`)
    .join("; ");
  return `Hábitos de hoje: ${list}.`;
}

/**
 * Responde uma pergunta usando só os dados recebidos.
 *
 * @param data dados do espaço pessoal (tarefas, eventos, projetos...).
 * @param question o que a pessoa escreveu.
 * @param todayIso o dia de hoje no formato AAAA-MM-DD.
 */
export function answerLocally(data: WorkspaceData, question: string, todayIso: string): string {
  const text = normalize(question);
  if (text.includes("tarefa") || text.includes("prioridade")) return answerTasks(data);
  if (text.includes("agenda") || text.includes("compromisso")) return answerEvents(data, todayIso);
  if (text.includes("projeto")) return answerProjects(data);
  if (text.includes("estudo")) return answerStudies(data);
  if (text.includes("habito")) return answerHabits(data, todayIso);
  return LOCAL_ASSISTANT_HELP;
}
