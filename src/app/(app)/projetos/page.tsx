import { FolderOpen } from "lucide-react";

import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { EmptyState } from "@/components/app/empty-state";
import { IncrementProjectButton } from "@/components/app/increment-project-button";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { fmtDate } from "@/modules/core/utils";
import { getProjectsForUser } from "@/modules/planner/queries";

import { ProjectDialog } from "./project-dialog";

export default async function ProjectsPage() {
  const userId = await requireUserId();
  const projects = await getProjectsForUser(userId);
  const item = findNavItem("/projetos");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<ProjectDialog />}
      />
      {projects.length === 0 ? (
        <EmptyState text="Nenhum projeto cadastrado." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardContent className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex size-12 items-center justify-center rounded-2xl"
                    style={{
                      background: `${project.color}25`,
                      color: project.color,
                    }}
                  >
                    <FolderOpen className="size-5" />
                  </div>
                  <DeleteRecordButton
                    entityKey="projects"
                    id={project.id}
                    ariaLabel="Excluir projeto"
                    title="Excluir projeto?"
                    description={`O projeto "${project.name}" será removido.`}
                  />
                </div>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  {project.name}
                </h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">
                  {project.description || "Sem descrição."}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold tracking-[0.12em] uppercase">
                    Progresso
                  </span>
                  <b className="text-foreground">{project.progress}%</b>
                </div>
                <Progress value={project.progress} className="mt-2" />
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                    {project.status}
                  </span>
                  <IncrementProjectButton projectId={project.id} />
                </div>
                <small className="mt-4 text-xs text-muted-foreground">
                  Prazo: {fmtDate(project.deadline)}
                </small>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
