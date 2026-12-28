"use client";

import { FolderOpen, Trash2 } from "lucide-react";

import {
  cx,
  Empty,
  iconButtonClass,
  PageHeading,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";
import { fmtDate } from "@/modules/core/utils";

export default function ProjectsPage() {
  const { projects, query, openCreate, remove, incrementProject } =
    usePlanner();
  const item = findNavItem("/projetos");
  const matches = (text: string) =>
    !query || text.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const visible = projects.filter((p) => matches(`${p.name} ${p.description}`));

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel={item.addLabel}
        onAction={() => openCreate("project")}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((p) => (
          <article key={p.id} className={cx(surfaceClass, "flex flex-col p-5")}>
            <div className="flex items-start justify-between gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  background: `${p.color}25`,
                  color: p.color,
                }}
              >
                <FolderOpen size={21} />
              </div>
              <button
                type="button"
                className={iconButtonClass}
                aria-label="Excluir projeto"
                onClick={() => remove("projects", p.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <h3 className="mt-4 text-base font-bold text-[var(--app-text)]">
              {p.name}
            </h3>
            <p className="mt-1 line-clamp-2 flex-1 text-sm text-[var(--app-muted)]">
              {p.description || "Sem descrição."}
            </p>
            <div className="mt-4 flex items-center justify-between text-xs text-[var(--app-muted)]">
              <span className="font-semibold tracking-[0.12em] uppercase">
                PROGRESSO
              </span>
              <b className="text-[var(--app-text)]">{p.progress}%</b>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--app-surface-muted)]">
              <i
                className="block h-full rounded-full"
                style={{ width: `${p.progress}%`, background: p.color }}
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--app-surface-muted)] px-2.5 py-1 text-xs text-[var(--app-muted)]">
                {p.status}
              </span>
              <button
                type="button"
                className="rounded-full border border-[var(--app-border)] px-3 py-1.5 text-xs font-semibold text-[var(--app-primary)] transition hover:bg-[var(--app-surface-muted)]"
                onClick={() => incrementProject(p.id)}
              >
                Atualizar +5%
              </button>
            </div>
            <small className="mt-4 text-xs text-[var(--app-muted)]">
              Prazo: {fmtDate(p.deadline)}
            </small>
          </article>
        ))}
      </div>
      {visible.length === 0 ? (
        <Empty text="Nenhum projeto cadastrado." />
      ) : null}
    </div>
  );
}
