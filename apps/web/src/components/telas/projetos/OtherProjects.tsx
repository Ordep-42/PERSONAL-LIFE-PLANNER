"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { UserProject } from "@planner/shared/schemas/workspace";
import {
  Button,
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  ProgressBar,
  StatusNotice,
} from "@/components/ui";
import { formatShortDateBR, parseIsoDate } from "@/lib/calendar";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { NewProjectDialog } from "./NewProjectDialog";

/** Quanto o botão "Somar 5%" aumenta. */
const STEP = 5;

/** "2026-12-21" vira "21/12/2026" (o prazo pode cair em outro ano). */
function formatDeadline(date: string): string {
  return `${formatShortDateBR(date)}/${parseIsoDate(date).year}`;
}

/**
 * Seção "Outros projetos": projetos simples, sem quadro, com uma barra de progresso
 * que a pessoa atualiza à mão. Veio do app do grupo (V3). Ficam salvos no navegador
 * (store do espaço pessoal, lista `projects`). O quadro acima não muda.
 */
export function OtherProjects() {
  // Carrega do navegador o que a pessoa já salvou. É preciso pedir aqui porque o código desta
  // tela pode chegar depois do layout raiz, que é quem carrega os stores do app inteiro.
  useRehydrateStore(useWorkspaceStore);

  const projects = useWorkspaceStore((s) => s.projects);
  const add = useWorkspaceStore((s) => s.add);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const deleteTarget = projects.find((project) => project.id === deleteId) ?? null;

  function addProgress(project: UserProject) {
    const progress = Math.min(100, project.progress + STEP);
    update("projects", project.id, {
      progress,
      status: progress === 100 ? "Concluído" : project.status,
    });
    setNotice(`${project.name}: progresso em ${progress}%.`);
  }

  return (
    <section aria-labelledby="outros-projetos-titulo" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="outros-projetos-titulo" className="text-[22px] font-semibold">
            Outros projetos
          </h2>
          <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
            Projetos simples, sem quadro. Você atualiza o progresso com o botão “Somar 5%”.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Novo projeto
        </Button>
      </div>
      <StatusNotice message={notice} className={notice ? "self-start" : undefined} />

      {projects.length === 0 ? (
        <EmptyState text="Nenhum projeto simples cadastrado." />
      ) : (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-[18px] p-0">
          {projects.map((project) => (
            <li key={project.id}>
              <Card size="sm" padding="none" className="flex h-full flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="min-w-0 text-[18px] leading-tight font-semibold break-words">
                    {project.name}
                  </h3>
                  <button
                    type="button"
                    aria-label={`Apagar o projeto ${project.name}`}
                    onClick={() => setDeleteId(project.id)}
                    className="text-ink-2 hover:bg-surface-2 -mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full"
                  >
                    <Trash2 size={17} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                {project.description ? (
                  <p className="text-ink-2 text-[14px] leading-normal break-words">
                    {project.description}
                  </p>
                ) : null}
                <div className="mt-auto flex flex-col gap-2 pt-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="label-mono">Progresso</span>
                    <span className="font-mono text-[13px] font-semibold">{project.progress}%</span>
                  </div>
                  <ProgressBar
                    value={project.progress}
                    label={`Progresso do projeto ${project.name}`}
                    height={8}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip>{project.status}</Chip>
                    <span className="text-muted font-mono text-[12px]">
                      Prazo {formatDeadline(project.deadline)}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={project.progress >= 100}
                    aria-label={`Somar 5% ao projeto ${project.name}`}
                    onClick={() => addProgress(project)}
                  >
                    Somar 5%
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <NewProjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={(project) => {
          add("projects", project);
          setNotice(`Projeto salvo: ${project.name}.`);
        }}
      />
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Apagar este projeto?"
        description={
          deleteTarget ? `O projeto "${deleteTarget.name}" será apagado. Não dá para desfazer.` : ""
        }
        confirmLabel="Apagar projeto"
        onConfirm={() => {
          if (!deleteTarget) return;
          remove("projects", deleteTarget.id);
          setNotice(`Projeto apagado: ${deleteTarget.name}.`);
          setDeleteId(null);
        }}
      />
    </section>
  );
}
