import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { TaskDialog } from "@/components/app/task-dialog";
import { TaskItem } from "@/components/app/task-item";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getTasksForUser } from "@/modules/planner/queries";

export default async function InboxPage() {
  const userId = await requireUserId();
  const { tasks, projects } = await getTasksForUser(userId);
  const inboxTasks = tasks.filter(
    (task) => task.category === "Caixa de entrada",
  );
  const item = findNavItem("/caixa-de-entrada");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<TaskDialog projects={projects} inbox />}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Capturas rápidas
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Registre sem precisar categorizar imediatamente.
            </p>
          </div>
          {inboxTasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
          {inboxTasks.length === 0 ? (
            <EmptyState text="Nenhuma captura na caixa de entrada." />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
