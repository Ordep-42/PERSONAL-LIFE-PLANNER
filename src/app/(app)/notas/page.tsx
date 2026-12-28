"use client";

import { BookMarked, Download, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";

import {
  cx,
  Empty,
  iconButtonClass,
  inputClass,
  labelClass,
  PageHeading,
  primaryButtonClass,
  secondaryButtonClass,
  surfaceClass,
  textareaClass,
} from "@/components/ui";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";
import type { Note } from "@/modules/core/types";
import { downloadBlob } from "@/modules/core/utils";

export default function NotesPage() {
  const { notes, query, openCreate, remove, updateNote } = usePlanner();
  const [noteDraft, setNoteDraft] = useState<Note | null>(null);
  const item = findNavItem("/notas");
  const matches = (text: string) =>
    !query || text.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const visible = notes.filter((n) =>
    matches(`${n.title} ${n.body} ${n.tag} ${n.notebook}`),
  );

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        actionLabel={item.addLabel}
        onAction={() => openCreate("note")}
      />
      <section
        className={`${surfaceClass} mb-6 flex flex-wrap items-center justify-between gap-4 p-5`}
      >
        <div>
          <b className="text-sm font-semibold text-[var(--app-text)]">
            Cadernos digitais
          </b>
          <p className="mt-1 text-sm text-[var(--app-muted)]">
            Notas independentes organizadas por caderno e etiqueta.
          </p>
        </div>
        <button
          type="button"
          className={secondaryButtonClass}
          onClick={() => openCreate("note")}
        >
          <Plus size={15} /> Nova nota
        </button>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((n) => (
          <article key={n.id} className={cx(surfaceClass, "flex flex-col p-5")}>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--app-primary-text)]">
                <BookMarked size={15} /> {n.notebook} · {n.tag}
              </span>
              <button
                type="button"
                className={iconButtonClass}
                aria-label="Excluir nota"
                onClick={() => remove("notes", n.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <h3 className="mt-3 text-base font-bold text-[var(--app-text)]">
              {n.title}
            </h3>
            <p className="mt-2 line-clamp-5 flex-1 text-sm leading-relaxed whitespace-pre-line text-[var(--app-muted)]">
              {n.body || "Sem conteúdo."}
            </p>
            <footer className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--app-border)] pt-3 text-xs text-[var(--app-muted)]">
              <span className="flex-1">Atualizada {n.updated}</span>
              <button
                type="button"
                className="font-semibold text-[var(--app-primary-text)] hover:opacity-75"
                onClick={() => setNoteDraft(n)}
              >
                Editar
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 font-semibold text-[var(--app-primary-text)] hover:opacity-75"
                onClick={() =>
                  downloadBlob(
                    new Blob([n.body], { type: "text/markdown" }),
                    `${n.title.replace(/[^a-z0-9]/gi, "-")}.md`,
                  )
                }
              >
                <Download size={13} /> Exportar
              </button>
            </footer>
          </article>
        ))}
      </div>
      {visible.length === 0 ? <Empty text="Nenhuma nota criada." /> : null}

      {noteDraft ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-[var(--app-text)]">
                Editar nota
              </h2>
              <button
                type="button"
                className={iconButtonClass}
                aria-label="Fechar"
                onClick={() => setNoteDraft(null)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="space-y-4">
              <label className={labelClass}>
                Título
                <input
                  className={inputClass}
                  value={noteDraft.title}
                  onChange={(e) =>
                    setNoteDraft({ ...noteDraft, title: e.target.value })
                  }
                />
              </label>
              <label className={labelClass}>
                Conteúdo
                <textarea
                  rows={12}
                  className={textareaClass}
                  value={noteDraft.body}
                  onChange={(e) =>
                    setNoteDraft({ ...noteDraft, body: e.target.value })
                  }
                />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => setNoteDraft(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={primaryButtonClass}
                onClick={() => {
                  updateNote(noteDraft);
                  setNoteDraft(null);
                }}
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
