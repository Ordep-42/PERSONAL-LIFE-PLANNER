"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { StudySession } from "@planner/shared/schemas/workspace";
import { PageShell } from "@/components/layout/PageShell";
import {
  Button,
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatusNotice,
} from "@/components/ui";
import { formatIsoDate, sessionsSummary, sortSessions, toIsoDate } from "@/lib/academic";
import { cn } from "@/lib/cn";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { AcademicTabs } from "./AcademicTabs";
import { StudySessionForm } from "./StudySessionForm";

/** Linha de detalhe de uma sessão. Ex.: "Redes · Revisão · 45 minutos · 19/12/2026". */
function sessionDetail(session: StudySession): string {
  const minutes = session.minutes === 1 ? "1 minuto" : `${session.minutes} minutos`;
  return [session.subject, session.kind, minutes, formatIsoDate(session.date)]
    .filter((part) => part !== "")
    .join(" · ");
}

/**
 * Tela Sessões de estudo (veio do app do grupo, tela "Estudos").
 * Lista as sessões planejadas e feitas. A pessoa cria uma sessão, marca como feita e apaga.
 * Fica salvo no navegador, na chave "planner:dados".
 */
export function StudySessionsScreen() {
  // Carrega o que a pessoa já salvou no navegador.
  useRehydrateStore(useWorkspaceStore);
  const sessions = useWorkspaceStore((s) => s.studySessions);
  const add = useWorkspaceStore((s) => s.add);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);
  /** Dia de hoje quando o formulário foi aberto. `null` = formulário fechado. */
  const [formDay, setFormDay] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<StudySession | null>(null);
  const [notice, setNotice] = useState("");

  const sorted = sortSessions(sessions);

  return (
    <PageShell className="md:gap-6">
      <PageHeader
        eyebrow={sessionsSummary(sessions)}
        title="Sessões de estudo"
        description="Planeje o que vai estudar e marque quando terminar. Cada sessão tem uma duração em minutos."
        actions={
          // O relógio só é lido aqui, dentro do clique.
          <Button size="sm" onClick={() => setFormDay(toIsoDate(new Date()))}>
            Nova sessão
          </Button>
        }
      />
      <AcademicTabs />
      <StatusNotice message={notice} />

      <Card
        as="section"
        aria-labelledby="sessoes-lista-titulo"
        padding="none"
        className="px-6 py-5"
      >
        <h2 id="sessoes-lista-titulo" className="text-[18px] font-semibold">
          Suas sessões
        </h2>
        {sorted.length === 0 ? (
          <EmptyState className="mt-3" text="Nenhuma sessão cadastrada." />
        ) : (
          <ul className="m-0 mt-2 flex list-none flex-col p-0">
            {sorted.map((session) => (
              <li
                key={session.id}
                className="border-line flex flex-wrap items-center gap-x-3 gap-y-1 border-t py-1.5"
              >
                <label className="flex min-h-11 min-w-[200px] flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={session.done}
                    onChange={(event) => {
                      update("studySessions", session.id, { done: event.target.checked });
                      setNotice(
                        event.target.checked
                          ? `Sessão marcada como feita: ${session.title}.`
                          : `Sessão voltou para planejada: ${session.title}.`,
                      );
                    }}
                    aria-describedby={`${session.id}-detalhe`}
                    className="accent-cta size-5 shrink-0"
                  />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-[15px] font-semibold break-words",
                        session.done && "text-ink-2 line-through",
                      )}
                    >
                      {session.title}
                    </span>
                    <span
                      id={`${session.id}-detalhe`}
                      className="text-muted block text-[13px] break-words"
                    >
                      {sessionDetail(session)}
                    </span>
                  </span>
                </label>
                <Chip variant={session.done ? "dark" : "outline"} mono className="text-[12px]">
                  {session.done ? "Feita" : "Planejada"}
                </Chip>
                <button
                  type="button"
                  onClick={() => setToDelete(session)}
                  aria-label={`Apagar a sessão ${session.title}`}
                  className="text-ink-2 hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
                >
                  <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {formDay !== null ? (
        <StudySessionForm
          today={formDay}
          onClose={() => setFormDay(null)}
          onSave={(session) => {
            add("studySessions", session);
            setFormDay(null);
            setNotice(`Sessão salva: ${session.title}.`);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title="Apagar a sessão?"
        description={
          toDelete ? `A sessão ${toDelete.title} será apagada. Não dá para desfazer.` : ""
        }
        confirmLabel="Apagar"
        onConfirm={() => {
          if (!toDelete) return;
          remove("studySessions", toDelete.id);
          setNotice(`Sessão apagada: ${toDelete.title}.`);
          setToDelete(null);
        }}
      />
    </PageShell>
  );
}
