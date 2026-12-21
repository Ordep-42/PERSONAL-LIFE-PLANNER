"use client";

import { useState } from "react";
import { Button, StatusNotice } from "@/components/ui";
import { textNotesOfDocument, textNotesToMarkdown } from "@/lib/comments-export";
import { downloadBlob } from "@/lib/file-store";
import { safeFileName } from "@/lib/library-files";
import { useAnnotationsStore } from "@/lib/store/annotations";

type ExportNotesButtonProps = { documentId: string; title: string };

/**
 * Botão "Exportar anotações": baixa, num arquivo de texto (.md), as notas de TEXTO
 * escritas sobre este material (todas as páginas, PDF e caderno).
 * Os traços de caneta e de marca-texto são desenhos e não entram no arquivo.
 */
export function ExportNotesButton({ documentId, title }: ExportNotesButtonProps) {
  const [notice, setNotice] = useState("");

  function exportNotes() {
    // Lê as anotações na hora do clique (não precisa redesenhar o botão quando elas mudam).
    const notes = textNotesOfDocument(useAnnotationsStore.getState().byPage, documentId);
    if (notes.length === 0) {
      setNotice("Este material não tem notas de texto para exportar.");
      return;
    }
    downloadBlob(
      new Blob([textNotesToMarkdown(title, notes)], { type: "text/markdown;charset=utf-8" }),
      `${safeFileName(title)}-anotacoes.md`,
    );
    setNotice(
      notes.length === 1
        ? "1 nota de texto exportada em um arquivo .md."
        : `${notes.length} notas de texto exportadas em um arquivo .md.`,
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" size="sm" className="w-full" onClick={exportNotes}>
        Exportar anotações
      </Button>
      <StatusNotice message={notice} />
    </div>
  );
}
