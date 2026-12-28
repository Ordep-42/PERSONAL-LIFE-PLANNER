"use client";

import {
  Eye,
  FileText,
  Folder,
  Link2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import {
  cx,
  Empty,
  iconButtonClass,
  PageHeading,
  PanelTitle,
  secondaryButtonClass,
  selectClass,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";
import { formatBytes } from "@/modules/core/utils";

export default function LibraryPage() {
  const {
    data,
    docs,
    query,
    openCreate,
    addFiles,
    addFolder,
    addTagToDoc,
    moveDoc,
    openDocument,
    remove,
  } = usePlanner();
  const router = useRouter();
  const uploadRef = useRef<HTMLInputElement>(null);
  const [selectedFolder, setSelectedFolder] = useState("");
  const item = findNavItem("/biblioteca");
  const matches = (text: string) =>
    !query || text.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const visible = docs.filter(
    (d) =>
      (!selectedFolder || d.folder === selectedFolder) &&
      matches(`${d.name} ${d.tags.join(" ")}`),
  );

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />

      <section className="mb-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface)] px-6 py-8 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--app-accent)] text-[var(--app-primary)]">
          <Upload size={21} />
        </div>
        <h3 className="mt-3 text-base font-bold text-[var(--app-text)]">
          Adicione arquivos à sua biblioteca
        </h3>
        <p className="mt-1 max-w-md text-sm text-[var(--app-muted)]">
          Os arquivos são armazenados no IndexedDB deste navegador, não apenas
          registrados como metadados.
        </p>
        <button
          type="button"
          className="mt-4 rounded-full bg-[var(--app-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          onClick={() => uploadRef.current?.click()}
        >
          Selecionar arquivos
        </button>
        <input
          ref={uploadRef}
          hidden
          type="file"
          multiple
          onChange={(e) => {
            void addFiles(e.target.files);
            e.currentTarget.value = "";
          }}
        />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={() => openCreate("link")}
          >
            <Link2 size={15} /> Adicionar link
          </button>
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={() => {
              const name = window.prompt("Nome da pasta");
              if (name) {
                addFolder(name);
              }
            }}
          >
            <Folder size={15} /> Nova pasta
          </button>
        </div>
      </section>

      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Biblioteca pessoal"
          sub={`${docs.length} itens · ${docs.filter((d) => d.source === "file").length} arquivos locais`}
        />
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <select
            className={`${selectClass} w-auto min-w-44`}
            value={selectedFolder}
            onChange={(e) => setSelectedFolder(e.target.value)}
          >
            <option value="">Todas as pastas</option>
            {data.folders.map((folder) => (
              <option key={folder} value={folder}>
                {folder}
              </option>
            ))}
          </select>
          <span className="text-xs text-[var(--app-muted)]">
            Armazenamento local do navegador
          </span>
        </div>

        {visible.map((d) => (
          <div
            key={d.id}
            className="flex flex-wrap items-center gap-3 border-b border-[var(--app-border)] py-3 last:border-b-0"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--app-surface-muted)] text-[var(--app-primary)]">
              <FileText size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-sm font-semibold text-[var(--app-text)]">
                {d.name || "Link sem título"}
              </b>
              <span className="block truncate text-xs text-[var(--app-muted)]">
                {d.type} · {formatBytes(d.size)} · {d.folder}
                {d.tags.length
                  ? ` · ${d.tags.map((t) => `#${t}`).join(" ")}`
                  : ""}
              </span>
            </div>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                className={iconButtonClass}
                title="Adicionar etiqueta"
                onClick={() => {
                  const tag = window.prompt("Etiqueta para este arquivo");
                  if (tag) {
                    addTagToDoc(d.id, tag);
                  }
                }}
              >
                <Plus size={15} />
              </button>
              <button
                type="button"
                className={iconButtonClass}
                title="Mover para pasta"
                onClick={() => {
                  const folder = window.prompt("Pasta de destino", d.folder);
                  if (folder) {
                    moveDoc(d.id, folder);
                  }
                }}
              >
                <Folder size={15} />
              </button>
              <button
                type="button"
                className={iconButtonClass}
                title="Abrir"
                onClick={() => {
                  void openDocument(d);
                  if (d.source !== "link") {
                    router.push("/leitor");
                  }
                }}
              >
                <Eye size={16} />
              </button>
              <button
                type="button"
                className={cx(iconButtonClass, "hover:text-red-600")}
                title="Excluir"
                onClick={() => remove("docs", d.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        {visible.length === 0 ? (
          <Empty text="Sua biblioteca está vazia. Adicione arquivos ou links." />
        ) : null}
      </section>
    </div>
  );
}
