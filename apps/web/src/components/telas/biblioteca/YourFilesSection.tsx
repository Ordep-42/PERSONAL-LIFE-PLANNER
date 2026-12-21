"use client";

import type { LibraryFile } from "@planner/shared/schemas/workspace";
import { useState, type ChangeEvent } from "react";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FIELD_CLASSES,
  Label,
  StatusNotice,
  buttonClasses,
} from "@/components/ui";
import { deleteBlob, downloadBlob, getBlob, saveBlob } from "@/lib/file-store";
import {
  ALL_FOLDERS,
  DEFAULT_FOLDER,
  addTag,
  filesSummary,
  filterFilesByFolder,
  normalizeTag,
  storedFileType,
  todayIso,
} from "@/lib/library-files";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";
import { useRehydrateStore } from "@/lib/store/persist";
import { FileRow } from "./FileRow";
import { LinkDialog } from "./LinkDialog";
import { MoveFolderDialog } from "./MoveFolderDialog";
import { TextFieldDialog } from "./TextFieldDialog";

/** Qual janela está aberta (uma por vez) e para qual item. */
type OpenDialog =
  | { kind: "link" }
  | { kind: "pasta" }
  | { kind: "etiqueta"; file: LibraryFile }
  | { kind: "mover"; file: LibraryFile }
  | { kind: "apagar"; file: LibraryFile }
  | null;

/**
 * Seção "Seus arquivos" da Biblioteca (veio do app do grupo, V3).
 * O conteúdo de cada arquivo fica no IndexedDB do navegador (lib/file-store.ts) e o
 * registro (nome, pasta, etiquetas) fica no store do espaço pessoal, na lista `files`.
 * Na Fase 4 os arquivos passam a ir para o servidor.
 */
export function YourFilesSection() {
  // Garante que o que estava salvo no navegador foi carregado antes de gravar algo novo.
  useRehydrateStore(useWorkspaceStore);
  const files = useWorkspaceStore((s) => s.files);
  const folders = useWorkspaceStore((s) => s.folders);
  const comments = useWorkspaceStore((s) => s.comments);
  const add = useWorkspaceStore((s) => s.add);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);
  const addFolder = useWorkspaceStore((s) => s.addFolder);

  const [folder, setFolder] = useState(ALL_FOLDERS);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [notice, setNotice] = useState("");

  // Se a pasta do filtro não existir mais (ex.: depois de importar um backup), mostra todas.
  const activeFolder = folder !== ALL_FOLDERS && !folders.includes(folder) ? ALL_FOLDERS : folder;
  const visible = filterFilesByFolder(files, activeFolder);

  function closeDialog(open: boolean) {
    if (!open) setDialog(null);
  }

  /** Guarda os arquivos escolhidos: o conteúdo no IndexedDB e o registro na lista `files`. */
  async function onFilesChosen(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const chosen = Array.from(input.files ?? []);
    // Limpa o campo para a pessoa poder escolher o mesmo arquivo de novo depois.
    input.value = "";
    if (chosen.length === 0) return;

    const addedAt = todayIso(new Date());
    let saved = 0;
    let failed = 0;
    for (const file of chosen) {
      const id = newId("arq");
      try {
        await saveBlob(id, file);
        add("files", {
          id,
          name: file.name,
          type: storedFileType(file.name, file.type),
          size: file.size,
          addedAt,
          tags: [],
          folder: DEFAULT_FOLDER,
          source: "arquivo",
        });
        saved += 1;
      } catch {
        failed += 1;
      }
    }
    addFolder(DEFAULT_FOLDER);
    const savedText =
      saved === 1
        ? "1 arquivo guardado neste navegador, na pasta Geral."
        : `${saved} arquivos guardados neste navegador, na pasta Geral.`;
    const failedText =
      failed === 0
        ? ""
        : failed === 1
          ? " 1 arquivo não pôde ser guardado."
          : ` ${failed} arquivos não puderam ser guardados.`;
    setNotice(saved > 0 ? savedText + failedText : failedText.trim());
  }

  function saveLink(link: { name: string; url: string }) {
    add("files", {
      id: newId("link"),
      name: link.name,
      type: "LINK",
      size: 0,
      addedAt: todayIso(new Date()),
      tags: [],
      folder: DEFAULT_FOLDER,
      source: "link",
      url: link.url,
    });
    addFolder(DEFAULT_FOLDER);
    setNotice(`Link adicionado: ${link.name}.`);
  }

  function createFolder(value: string): string | null {
    const name = value.trim();
    if (!name) return "Escreva o nome da pasta.";
    if (folders.some((item) => item.toLowerCase() === name.toLowerCase())) {
      return "Já existe uma pasta com este nome.";
    }
    addFolder(name);
    setNotice(`Pasta criada: ${name}.`);
    return null;
  }

  function saveTag(file: LibraryFile, value: string): string | null {
    const tag = normalizeTag(value);
    if (!tag) return "Escreva a etiqueta.";
    const next = addTag(file.tags, tag);
    if (next.length === file.tags.length) return "Este item já tem esta etiqueta.";
    update("files", file.id, { tags: next });
    setNotice(`Etiqueta adicionada em ${file.name}: ${tag}.`);
    return null;
  }

  function moveFile(file: LibraryFile, target: string) {
    if (target === file.folder) return;
    update("files", file.id, { folder: target });
    setNotice(`${file.name} foi para a pasta ${target}.`);
  }

  async function downloadFile(file: LibraryFile) {
    try {
      const blob = await getBlob(file.id);
      if (!blob) {
        setNotice(`O conteúdo de ${file.name} não está guardado neste navegador.`);
        return;
      }
      downloadBlob(blob, file.name);
    } catch {
      setNotice(`Não foi possível ler ${file.name} neste navegador.`);
    }
  }

  function deleteFile(file: LibraryFile) {
    remove("files", file.id);
    // Os comentários escritos sobre este arquivo saem junto.
    for (const comment of comments) {
      if (comment.docId === file.id) remove("comments", comment.id);
    }
    if (file.source === "arquivo") void deleteBlob(file.id).catch(() => undefined);
    setNotice(`Apagado: ${file.name}.`);
  }

  return (
    <Card
      as="section"
      id="seus-arquivos"
      aria-labelledby="seus-arquivos-titulo"
      padding="none"
      className="flex scroll-mt-6 flex-col gap-4 px-5 py-6 md:px-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <Label>{filesSummary(files)}</Label>
          <h2 id="seus-arquivos-titulo" className="mt-1 text-[22px] font-semibold">
            Seus arquivos
          </h2>
          <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
            Os arquivos ficam guardados só neste navegador, neste aparelho. Eles não aparecem em
            outro aparelho. O envio para o servidor entra na Fase 4.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {/* O contorno de foco aparece no rótulo, porque o campo de arquivo fica escondido. */}
          <label
            className={buttonClasses(
              "primary",
              "sm",
              "has-[:focus-visible]:outline-ink cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
            )}
          >
            Selecionar arquivos
            <input
              type="file"
              multiple
              onChange={(event) => void onFilesChosen(event)}
              className="visually-hidden"
            />
          </label>
          <Button variant="secondary" size="sm" onClick={() => setDialog({ kind: "link" })}>
            Adicionar link
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setDialog({ kind: "pasta" })}>
            Nova pasta
          </Button>
        </div>
      </div>

      <StatusNotice message={notice} />

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="filtro-pasta" className="text-ink-2 text-[14px]">
          Mostrar a pasta
        </label>
        <select
          id="filtro-pasta"
          value={activeFolder}
          onChange={(event) => setFolder(event.target.value)}
          className={`${FIELD_CLASSES} w-auto max-w-full min-w-[180px]`}
        >
          <option value={ALL_FOLDERS}>Todas as pastas</option>
          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {visible.length > 0 ? (
        <ul className="border-line m-0 flex list-none flex-col border-b p-0">
          {visible.map((file) => (
            <FileRow
              key={file.id}
              file={file}
              onAddTag={() => setDialog({ kind: "etiqueta", file })}
              onMove={() => setDialog({ kind: "mover", file })}
              onDownload={() => void downloadFile(file)}
              onDelete={() => setDialog({ kind: "apagar", file })}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          text={
            files.length === 0
              ? "Você ainda não adicionou nenhum arquivo ou link."
              : "Nenhum item nesta pasta."
          }
        />
      )}

      <LinkDialog open={dialog?.kind === "link"} onOpenChange={closeDialog} onSave={saveLink} />

      <TextFieldDialog
        open={dialog?.kind === "pasta"}
        onOpenChange={closeDialog}
        title="Nova pasta"
        description="A pasta aparece no filtro e na janela Mover para pasta."
        fieldLabel="Nome da pasta"
        fieldId="pasta-nome"
        submitLabel="Criar pasta"
        onSubmit={createFolder}
      />

      <TextFieldDialog
        open={dialog?.kind === "etiqueta"}
        onOpenChange={closeDialog}
        title="Adicionar etiqueta"
        description={dialog?.kind === "etiqueta" ? `Item: ${dialog.file.name}.` : "Item."}
        fieldLabel="Etiqueta"
        fieldId="etiqueta-nome"
        submitLabel="Adicionar"
        onSubmit={(value) =>
          dialog?.kind === "etiqueta" ? saveTag(dialog.file, value) : "Nenhum item escolhido."
        }
      />

      {dialog?.kind === "mover" ? (
        <MoveFolderDialog
          fileName={dialog.file.name}
          currentFolder={dialog.file.folder}
          folders={folders}
          onOpenChange={closeDialog}
          onMove={(target) => moveFile(dialog.file, target)}
        />
      ) : null}

      <ConfirmDialog
        open={dialog?.kind === "apagar"}
        onOpenChange={closeDialog}
        title="Apagar este item?"
        description={
          dialog?.kind === "apagar"
            ? `${dialog.file.name} será apagado deste navegador, junto com os comentários escritos sobre ele. Não dá para desfazer.`
            : "O item será apagado."
        }
        confirmLabel="Apagar"
        onConfirm={() => {
          if (dialog?.kind === "apagar") deleteFile(dialog.file);
        }}
      />
    </Card>
  );
}
