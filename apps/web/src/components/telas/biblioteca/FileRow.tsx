"use client";

import type { LibraryFile } from "@planner/shared/schemas/workspace";
import { FileText, Link2 } from "lucide-react";
import Link from "next/link";
import { Button, Chip, buttonClasses } from "@/components/ui";
import { formatBytes } from "@/lib/file-store";
import { fileTypeLabel, formatIsoDateBR, isPdfFile, isValidLinkUrl } from "@/lib/library-files";

type FileRowProps = {
  file: LibraryFile;
  onAddTag: () => void;
  onMove: () => void;
  onDownload: () => void;
  onDelete: () => void;
};

/**
 * Uma linha de "Seus arquivos": nome, tipo, tamanho, pasta, etiquetas e as ações.
 * "Abrir" muda conforme o item: link abre em outra aba, PDF abre no leitor do Planner
 * e os outros tipos de arquivo são baixados.
 */
export function FileRow({ file, onAddTag, onMove, onDownload, onDelete }: FileRowProps) {
  const isLink = file.source === "link";
  const details = [
    fileTypeLabel(file),
    isLink ? null : formatBytes(file.size),
    `Pasta: ${file.folder}`,
    `Adicionado em ${formatIsoDateBR(file.addedAt)}`,
  ].filter(Boolean);

  return (
    <li className="border-line flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-3">
      <span
        aria-hidden="true"
        className="bg-surface-2 text-ink-2 grid size-11 shrink-0 place-items-center rounded-xl"
      >
        {isLink ? <Link2 size={18} strokeWidth={2} /> : <FileText size={18} strokeWidth={2} />}
      </span>
      <div className="min-w-0 flex-[1_1_240px]">
        <h3 className="text-[15px] leading-[1.3] font-semibold break-words">{file.name}</h3>
        <p className="text-muted mt-0.5 text-[13px] leading-normal">{details.join(" · ")}</p>
        {file.tags.length > 0 ? (
          <ul aria-label="Etiquetas" className="m-0 mt-1.5 flex list-none flex-wrap gap-1.5 p-0">
            {file.tags.map((tag) => (
              <li key={tag}>
                <Chip>{tag}</Chip>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onAddTag}
          aria-label={`Adicionar etiqueta em ${file.name}`}
        >
          Adicionar etiqueta
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onMove}
          aria-label={`Mover para pasta: ${file.name}`}
        >
          Mover para pasta
        </Button>
        {isLink ? (
          file.url && isValidLinkUrl(file.url) ? (
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir ${file.name} em outra aba`}
              className={buttonClasses("primary", "sm")}
            >
              Abrir
            </a>
          ) : (
            <span className="text-muted inline-flex min-h-11 items-center text-[14px]">
              Endereço inválido
            </span>
          )
        ) : isPdfFile(file) ? (
          <Link
            href={`/biblioteca/arquivo?id=${encodeURIComponent(file.id)}`}
            aria-label={`Abrir ${file.name} no leitor`}
            className={buttonClasses("primary", "sm")}
          >
            Abrir
          </Link>
        ) : (
          <Button size="sm" onClick={onDownload} aria-label={`Baixar ${file.name}`}>
            Baixar
          </Button>
        )}
        <Button variant="secondary" size="sm" onClick={onDelete} aria-label={`Apagar ${file.name}`}>
          Apagar
        </Button>
      </div>
    </li>
  );
}
