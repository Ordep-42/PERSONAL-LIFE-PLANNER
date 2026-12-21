"use client";

import { Download, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import type { BackupFile } from "@planner/shared/schemas/workspace";
import {
  Button,
  Card,
  ConfirmDialog,
  FIELD_CLASSES,
  FormField,
  StatusNotice,
  describedBy,
} from "@/components/ui";
import {
  backupFileName,
  base64ToBlob,
  blobToBase64,
  buildBackup,
  countRecords,
  isoDateInSaoPaulo,
  parseBackup,
} from "@/lib/backup";
import { allBlobs, clearBlobs, downloadBlob, saveBlob } from "@/lib/file-store";
import { useRehydrateStore } from "@/lib/store/persist";
import { pickWorkspaceData, useWorkspaceStore } from "@/lib/store/workspace";

const IMPORT_HINT = "Escolha um arquivo .json exportado por este Planner.";

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Texto do tipo "11 registros e 2 arquivos". */
function describeBackup(records: number, files: number): string {
  return `${plural(records, "registro", "registros")} e ${plural(files, "arquivo", "arquivos")}`;
}

/**
 * Seção "Dados e portabilidade": exportar backup, importar backup e apagar os dados locais.
 * As duas ações que trocam dados pedem confirmação antes.
 */
export function DataPanel() {
  // Garante que os dados salvos no navegador foram carregados antes de ler ou gravar.
  useRehydrateStore(useWorkspaceStore);
  const replaceAll = useWorkspaceStore((s) => s.replaceAll);
  const reset = useWorkspaceStore((s) => s.reset);
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [importError, setImportError] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [confirmErase, setConfirmErase] = useState(false);
  const [busy, setBusy] = useState(false);

  async function exportBackup() {
    setBusy(true);
    setImportError(undefined);
    try {
      const data = pickWorkspaceData(useWorkspaceStore.getState());
      const stored = await allBlobs();
      const files = await Promise.all(
        stored.map(async (file) => ({
          id: file.id,
          type: file.blob.type,
          data: await blobToBase64(file.blob),
        })),
      );
      const now = new Date();
      const backup = buildBackup(data, files, now.toISOString());
      const name = backupFileName(isoDateInSaoPaulo(now));
      downloadBlob(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }), name);
      setMessage(
        `Backup exportado no arquivo ${name}, com ${describeBackup(countRecords(data), files.length)}.`,
      );
    } catch {
      setMessage("Não foi possível exportar o backup. Nada foi alterado.");
    } finally {
      setBusy(false);
    }
  }

  async function onPickFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage("");
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) {
      setImportError(parsed.message);
      event.target.value = "";
      return;
    }
    setImportError(undefined);
    // Só guarda o backup lido. A troca acontece depois da confirmação.
    setPending(parsed.backup);
  }

  function clearFileInput() {
    if (fileInput.current) fileInput.current.value = "";
  }

  async function importPending() {
    if (!pending) return;
    const backup = pending;
    setPending(null);
    setBusy(true);
    try {
      // Os arquivos antigos saem, porque os registros que apontavam para eles vão ser trocados.
      await clearBlobs();
      for (const file of backup.files) {
        await saveBlob(file.id, base64ToBlob(file.data, file.type));
      }
      replaceAll(backup.data);
      setMessage(
        `Backup importado: ${describeBackup(countRecords(backup.data), backup.files.length)}.`,
      );
    } catch {
      setMessage(
        "Não foi possível gravar os arquivos do backup neste navegador. Os registros não foram trocados.",
      );
    } finally {
      clearFileInput();
      setBusy(false);
    }
  }

  async function eraseLocalData() {
    setBusy(true);
    try {
      await clearBlobs();
      reset();
      setMessage("Dados locais apagados. O Planner voltou para os dados de exemplo.");
    } catch {
      setMessage("Não foi possível apagar os arquivos deste navegador. Os registros não mudaram.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="dados-titulo" className="flex flex-col gap-4">
      <div>
        <h2 id="dados-titulo" className="text-[22px] font-semibold">
          Dados e portabilidade
        </h2>
        <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
          O backup é um arquivo com as suas tarefas, lembretes, metas, notas, sessões de estudo e os
          arquivos da Biblioteca guardados neste navegador. Guarde o arquivo em um lugar seguro.
        </p>
      </div>

      <div>
        <Button onClick={() => void exportBackup()} disabled={busy}>
          <Download size={18} strokeWidth={2} aria-hidden="true" />
          Exportar backup completo
        </Button>
      </div>

      <FormField
        htmlFor="backup-arquivo"
        label="Importar backup"
        hint={IMPORT_HINT}
        error={importError}
      >
        <input
          id="backup-arquivo"
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          onChange={(event) => void onPickFile(event)}
          disabled={busy}
          aria-invalid={importError ? true : undefined}
          aria-describedby={describedBy("backup-arquivo", importError, IMPORT_HINT)}
          className={`${FIELD_CLASSES} max-w-[480px] py-2 file:mr-3 file:rounded-full file:border-0 file:bg-transparent file:font-semibold`}
        />
      </FormField>

      <div className="border-line flex flex-col items-start gap-2 border-t pt-4">
        <p className="text-ink-2 max-w-[720px] text-[14px] leading-normal">
          Apagar os dados locais remove o que você criou neste navegador e os arquivos da
          Biblioteca. O Planner volta para os dados de exemplo. O modo de tela escolhido continua.
        </p>
        <Button variant="secondary" onClick={() => setConfirmErase(true)} disabled={busy}>
          <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
          Apagar dados locais
        </Button>
      </div>

      <StatusNotice message={message} />

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPending(null);
            clearFileInput();
          }
        }}
        title="Importar este backup?"
        description={
          pending
            ? `Os dados atuais deste navegador serão trocados pelos do arquivo (${describeBackup(countRecords(pending.data), pending.files.length)}). Não dá para desfazer sem outro backup.`
            : ""
        }
        confirmLabel="Importar e trocar os dados"
        onConfirm={() => void importPending()}
      />

      <ConfirmDialog
        open={confirmErase}
        onOpenChange={setConfirmErase}
        title="Apagar os dados locais?"
        description="Tudo o que você criou neste navegador e os arquivos da Biblioteca serão apagados. Não dá para desfazer sem um backup."
        confirmLabel="Apagar"
        onConfirm={() => void eraseLocalData()}
      />
    </Card>
  );
}
