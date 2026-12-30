import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getRemindersForUser } from "@/modules/planner/queries";

import {
  ReminderDialog,
  ReminderPermissionButton,
  ReminderToggleButton,
} from "./reminder-dialog";

export default async function NotificationsPage() {
  const userId = await requireUserId();
  const reminders = await getRemindersForUser(userId);
  const item = findNavItem("/notificacoes");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<ReminderDialog />}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold tracking-tight text-foreground">
                Central de notificações
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Alertas e lembretes da sua conta.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-muted p-3">
            <ReminderPermissionButton />
            <span className="flex-1 text-xs text-muted-foreground">
              Notificações futuras dependem de o aplicativo estar aberto; push
              em segundo plano requer servidor.
            </span>
          </div>
          <div className="mt-4">
            {reminders.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-center gap-3 border-b border-border py-3 last:border-b-0"
              >
                <ReminderToggleButton
                  reminderId={reminder.id}
                  done={reminder.done}
                />
                <div className="min-w-0 flex-1">
                  <b
                    className={cn(
                      "block truncate text-sm font-semibold text-foreground",
                      reminder.done && "text-muted-foreground line-through",
                    )}
                  >
                    {reminder.title}
                  </b>
                  <span className="text-xs text-muted-foreground">
                    {new Date(reminder.due).toLocaleString("pt-BR")}
                  </span>
                </div>
                <DeleteRecordButton
                  entityKey="reminders"
                  id={reminder.id}
                  ariaLabel="Excluir lembrete"
                  title="Excluir lembrete?"
                />
              </div>
            ))}
            {reminders.length === 0 ? (
              <EmptyState text="Nenhum lembrete cadastrado." />
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
