import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { fmtDate, today } from "@/modules/core/utils";
import { getPlannerSnapshot } from "@/modules/planner/queries";

export default async function TimelinePage() {
  const userId = await requireUserId();
  const { data } = await getPlannerSnapshot(userId);
  const item = findNavItem("/linha-do-tempo");

  const entries = [
    ...data.events.map((event) => ({
      key: `event-${event.id}`,
      date: event.date,
      title: event.title,
      detail: `Evento · ${event.kind}`,
    })),
    ...data.tasks
      .filter((task) => task.done)
      .map((task) => ({
        key: `task-${task.id}`,
        date: task.date,
        title: task.title,
        detail: "Tarefa concluída",
      })),
    ...data.studies.map((study) => ({
      key: `study-${study.id}`,
      date: study.date,
      title: study.title,
      detail: `Estudo · ${study.subject} · ${study.minutes} min`,
    })),
    ...data.notes.map((note) => ({
      key: `note-${note.id}`,
      date: today(),
      title: note.title,
      detail: `Nota · ${note.notebook}`,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Histórico pessoal
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Eventos, tarefas concluídas, sessões e notas em ordem cronológica.
            </p>
          </div>
          <div className="relative space-y-5 border-l border-border pl-5">
            {entries.map((entry) => (
              <div key={entry.key} className="relative">
                <i className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-card bg-primary" />
                <small className="block text-xs text-muted-foreground">
                  {fmtDate(entry.date)} · {entry.detail}
                </small>
                <b className="mt-0.5 block text-sm font-semibold text-foreground">
                  {entry.title}
                </b>
              </div>
            ))}
            {entries.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum registro cronológico ainda.
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
