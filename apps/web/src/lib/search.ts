import type { WorkspaceData } from "@planner/shared/schemas/workspace";
import { formatClockBR, formatShortDateBR } from "@/lib/calendar";

/**
 * Busca em tudo (veio do app do grupo, V3). Função pura: recebe os dados e o texto,
 * devolve a lista de resultados. Não lê o navegador nem o relógio.
 */

/** Um resultado da busca: o tipo, o título, um detalhe e a tela onde o registro mora. */
export type SearchResult = {
  id: string;
  /** Tipo escrito para a pessoa. Ex.: "Tarefa", "Evento", "Tela". */
  type: string;
  title: string;
  detail: string;
  href: string;
};

/** Uma tela do app (item do menu), para a busca também achar telas pelo nome. */
export type SearchPage = { label: string; href: string };

/** As listas do espaço pessoal em que a busca procura. */
export type SearchSource = Pick<
  WorkspaceData,
  | "tasks"
  | "projects"
  | "notes"
  | "events"
  | "studySessions"
  | "files"
  | "goals"
  | "reminders"
  | "habits"
  | "courses"
>;

/** Número máximo de resultados mostrados. */
export const SEARCH_LIMIT = 30;

/** Tira acentos e maiúsculas: "Dissertação" vira "dissertacao". */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

type Candidate = SearchResult & { haystack: string };

function candidate(result: SearchResult, extraText: readonly string[] = []): Candidate {
  return {
    ...result,
    haystack: normalizeText([result.title, result.detail, ...extraText].join(" ")),
  };
}

/** "2026-12-22T14:00" vira "22/12 às 14h00". */
function formatDue(due: string): string {
  const [date = "", time = ""] = due.split("T");
  return `${formatShortDateBR(date)} às ${formatClockBR(time)}`;
}

/**
 * Procura o texto nas telas e nos registros do espaço pessoal.
 * - Não diferencia maiúsculas nem acentos.
 * - Com várias palavras, o registro precisa ter todas.
 * - Devolve no máximo `limit` resultados (padrão: 30), primeiro as telas.
 */
export function searchWorkspace(
  data: SearchSource,
  query: string,
  pages: readonly SearchPage[] = [],
  limit: number = SEARCH_LIMIT,
): SearchResult[] {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const candidates: Candidate[] = [
    ...pages.map((page) =>
      candidate({
        id: `tela-${page.href}`,
        type: "Tela",
        title: page.label,
        detail: "",
        href: page.href,
      }),
    ),
    ...data.tasks.map((task) =>
      candidate(
        {
          id: `tarefa-${task.id}`,
          type: task.inbox ? "Caixa de entrada" : "Tarefa",
          title: task.title,
          detail: [
            task.description,
            task.done ? "Concluída" : `Para ${formatShortDateBR(task.date)}`,
          ]
            .filter(Boolean)
            .join(" · "),
          href: task.inbox ? "/tarefas/caixa-de-entrada" : "/tarefas",
        },
        [task.category, task.project, ...task.tags],
      ),
    ),
    ...data.projects.map((project) =>
      candidate(
        {
          id: `projeto-${project.id}`,
          type: "Projeto",
          title: project.name,
          detail: [project.description, `${project.progress}%`].filter(Boolean).join(" · "),
          href: "/projetos",
        },
        [project.status],
      ),
    ),
    ...data.notes.map((note) =>
      candidate(
        {
          id: `nota-${note.id}`,
          type: "Nota",
          title: note.title,
          detail: [note.notebook, note.tag].filter(Boolean).join(" · "),
          href: "/estudo",
        },
        [note.body],
      ),
    ),
    ...data.events.map((event) =>
      candidate(
        {
          id: `evento-${event.id}`,
          type: "Evento",
          title: event.title,
          detail: [
            `${formatShortDateBR(event.date)}, ${formatClockBR(event.start)}`,
            event.location,
            event.kind,
          ]
            .filter(Boolean)
            .join(" · "),
          href: "/calendario",
        },
        [event.description],
      ),
    ),
    ...data.studySessions.map((session) =>
      candidate({
        id: `sessao-${session.id}`,
        type: "Sessão de estudo",
        title: session.title,
        detail: [session.subject, session.kind, `${session.minutes} min`]
          .filter(Boolean)
          .join(" · "),
        href: "/academico/sessoes",
      }),
    ),
    ...data.files.map((file) =>
      candidate(
        {
          id: `arquivo-${file.id}`,
          type: file.source === "link" ? "Link" : "Arquivo",
          title: file.name,
          detail: [file.folder, ...file.tags].filter(Boolean).join(" · "),
          href: "/biblioteca",
        },
        [file.url ?? ""],
      ),
    ),
    ...data.goals.map((goal) =>
      candidate(
        {
          id: `meta-${goal.id}`,
          type: "Meta",
          title: goal.title,
          detail: [goal.why, `${goal.progress}%`].filter(Boolean).join(" · "),
          href: "/habitos",
        },
        [goal.target],
      ),
    ),
    ...data.habits.map((habit) =>
      candidate({
        id: `habito-${habit.id}`,
        type: "Hábito",
        title: habit.name,
        detail: "",
        href: "/habitos",
      }),
    ),
    ...data.reminders.map((reminder) =>
      candidate({
        id: `lembrete-${reminder.id}`,
        type: "Lembrete",
        title: reminder.title,
        detail: formatDue(reminder.due),
        href: "/notificacoes",
      }),
    ),
    ...data.courses.map((course) =>
      candidate({
        id: `disciplina-${course.id}`,
        type: "Disciplina",
        title: course.name,
        detail: [course.code, course.teacher, course.period].filter(Boolean).join(" · "),
        href: "/academico",
      }),
    ),
  ];

  return candidates
    .filter((item) => terms.every((term) => item.haystack.includes(term)))
    .slice(0, limit)
    .map(({ id, type, title, detail, href }) => ({ id, type, title, detail, href }));
}

/** "Nenhum resultado", "1 resultado", "12 resultados". */
export function resultCountText(count: number): string {
  if (count === 0) return "Nenhum resultado";
  return count === 1 ? "1 resultado" : `${count} resultados`;
}
