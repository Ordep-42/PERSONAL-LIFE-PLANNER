import {
  backupFileSchema,
  type BackupFile,
  type WorkspaceData,
} from "@planner/shared/schemas/workspace";
import { TIME_ZONE } from "@/lib/dates";

/**
 * Backup dos dados do navegador (tela Configurações).
 *
 * O backup é um arquivo JSON com os registros do espaço pessoal e os arquivos da Biblioteca
 * (em base64, que é um jeito de escrever um arquivo como texto).
 *
 * Origem: funções `exportBackup` e `importBackup` do app do grupo (V3).
 */

/** Arquivo da Biblioteca do jeito que entra no backup. */
export type EncodedFile = BackupFile["files"][number];

/** Dia no formato AAAA-MM-DD, no fuso de São Paulo. */
export function isoDateInSaoPaulo(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TIME_ZONE,
  }).formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${pick("year")}-${pick("month")}-${pick("day")}`;
}

/** Nome do arquivo de backup. Ex.: "personal-life-planner-backup-2026-12-21.json". */
export function backupFileName(isoDate: string): string {
  return `personal-life-planner-backup-${isoDate}.json`;
}

/** Transforma um arquivo em texto base64. */
export async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  // Em pedaços, para não estourar o limite de argumentos em arquivos grandes.
  const CHUNK = 0x8000;
  for (let start = 0; start < bytes.length; start += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(start, start + CHUNK));
  }
  return btoa(binary);
}

/** Transforma o texto base64 de volta em arquivo. */
export function base64ToBlob(data: string, type: string): Blob {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type });
}

/** Monta o conteúdo do arquivo de backup. */
export function buildBackup(
  data: WorkspaceData,
  files: EncodedFile[],
  exportedAt: string,
): BackupFile {
  return { format: "personal-life-planner-backup", version: 4, exportedAt, data, files };
}

export type ParsedBackup = { ok: true; backup: BackupFile } | { ok: false; message: string };

/** Lê o texto de um arquivo e confere se ele é um backup deste app. */
export function parseBackup(text: string): ParsedBackup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, message: "O arquivo escolhido não é um JSON válido. Nada foi alterado." };
  }
  const parsed = backupFileSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        "O arquivo escolhido não é um backup deste Planner (formato personal-life-planner-backup, versão 4). Nada foi alterado.",
    };
  }
  return { ok: true, backup: parsed.data };
}

/** Quantos registros o backup tem, somando todas as listas (as pastas não contam). */
export function countRecords(data: WorkspaceData): number {
  return Object.entries(data).reduce<number>(
    (total, [key, value]) =>
      key !== "folders" && Array.isArray(value) ? total + value.length : total,
    0,
  );
}
