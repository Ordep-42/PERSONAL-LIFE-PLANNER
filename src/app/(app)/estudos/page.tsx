import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { StudyToggleButton } from "@/components/app/study-toggle-button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { fmtDate } from "@/modules/core/utils";
import { getStudiesForUser } from "@/modules/planner/queries";

import { StudyDialog } from "./study-dialog";

export default async function StudiesPage() {
  const userId = await requireUserId();
  const studies = await getStudiesForUser(userId);
  const item = findNavItem("/estudos");
  const doneCount = studies.filter((study) => study.done).length;

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<StudyDialog />}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Sessões de estudo
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {doneCount} concluídas de {studies.length} sessões
            </p>
          </div>
          {studies.map((study) => (
            <div
              key={study.id}
              className="flex items-center gap-3 border-b border-border py-3 last:border-b-0"
            >
              <StudyToggleButton studyId={study.id} done={study.done} />
              <div className="min-w-0 flex-1">
                <b
                  className={cn(
                    "block truncate text-sm font-semibold text-foreground",
                    study.done && "text-muted-foreground line-through",
                  )}
                >
                  {study.title}
                </b>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {study.subject} · {study.kind} · {study.minutes} minutos ·{" "}
                  {fmtDate(study.date)}
                </span>
              </div>
              <DeleteRecordButton
                entityKey="studies"
                id={study.id}
                ariaLabel="Excluir sessão"
                title="Excluir sessão?"
              />
            </div>
          ))}
          {studies.length === 0 ? (
            <EmptyState text="Nenhuma sessão cadastrada." />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
