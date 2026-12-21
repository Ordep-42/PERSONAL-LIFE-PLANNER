/**
 * Regras dos arquivos e links que a pessoa coloca na Biblioteca ("Seus arquivos").
 * Funções puras: não mexem na tela, no store nem no IndexedDB. Só calculam.
 */
import type { LibraryFile } from "@planner/shared/schemas/workspace";
import { TIME_ZONE } from "@/lib/dates";

/** Pasta onde um arquivo novo entra. */
export const DEFAULT_FOLDER = "Geral";

/** Valor do filtro que mostra todas as pastas. */
export const ALL_FOLDERS = "";

/**
 * Data de hoje no fuso de São Paulo, no formato AAAA-MM-DD.
 * Recebe a data como parâmetro: quem chama lê o relógio dentro de um clique.
 */
export function todayIso(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TIME_ZONE,
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** "2026-12-21" vira "21/12/2026". Se o texto não for uma data, devolve o próprio texto. */
export function formatIsoDateBR(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/** Um link só é aceito se começar com http:// ou https:// e for um endereço válido. */
export function isValidLinkUrl(url: string): boolean {
  const clean = url.trim();
  if (!/^https?:\/\//i.test(clean)) return false;
  try {
    const parsed = new URL(clean);
    return (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.hostname !== "";
  } catch {
    return false;
  }
}

/** Extensão do nome do arquivo, em minúsculas e sem o ponto. "Aula 1.PDF" vira "pdf". */
export function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return "";
  return name.slice(dot + 1).toLowerCase();
}

/** O item é um arquivo PDF? (Só PDF abre no leitor do Planner.) */
export function isPdfFile(file: Pick<LibraryFile, "name" | "type" | "source">): boolean {
  if (file.source !== "arquivo") return false;
  return file.type.toLowerCase().includes("pdf") || fileExtension(file.name) === "pdf";
}

/** Tipo escrito para a pessoa ler: "Link", "PDF", "DOCX", "Arquivo". */
export function fileTypeLabel(file: Pick<LibraryFile, "name" | "type" | "source">): string {
  if (file.source === "link") return "Link";
  if (isPdfFile(file)) return "PDF";
  const extension = fileExtension(file.name);
  return extension ? extension.toUpperCase() : "Arquivo";
}

/** Tipo que fica guardado no registro: o tipo informado pelo navegador ou a extensão. */
export function storedFileType(name: string, browserType: string): string {
  if (browserType) return browserType;
  const extension = fileExtension(name);
  return extension ? extension.toUpperCase() : "Arquivo";
}

/** Só os itens da pasta escolhida. `ALL_FOLDERS` (texto vazio) devolve todos. */
export function filterFilesByFolder<T extends Pick<LibraryFile, "folder">>(
  files: readonly T[],
  folder: string,
): T[] {
  if (folder === ALL_FOLDERS) return [...files];
  return files.filter((file) => file.folder === folder);
}

/** Limpa a etiqueta digitada: tira espaços das pontas e o "#" do começo. */
export function normalizeTag(tag: string): string {
  return tag.trim().replace(/^#+/, "").trim();
}

/** Junta a etiqueta nova na lista, sem repetir (não diferencia maiúsculas de minúsculas). */
export function addTag(tags: readonly string[], tag: string): string[] {
  const clean = normalizeTag(tag);
  if (!clean) return [...tags];
  const exists = tags.some((item) => item.toLowerCase() === clean.toLowerCase());
  return exists ? [...tags] : [...tags, clean];
}

/** Resumo no alto da seção. Ex.: "3 itens · 2 arquivos neste navegador". */
export function filesSummary(files: readonly Pick<LibraryFile, "source">[]): string {
  const total = files.length;
  const local = files.filter((file) => file.source === "arquivo").length;
  const items = total === 1 ? "1 item" : `${total} itens`;
  const stored = local === 1 ? "1 arquivo neste navegador" : `${local} arquivos neste navegador`;
  return `${items} · ${stored}`;
}

/**
 * Nome seguro para um arquivo baixado: sem acentos, sem símbolos e sem a extensão antiga.
 * "Relatório final (v2).pdf" vira "relatorio-final-v2".
 */
export function safeFileName(name: string): string {
  // Só tira o final se ele parecer uma extensão (".pdf", ".docx"). Em "cap. 3", o ponto fica.
  const base = name.replace(/(?<=.)\.[A-Za-z0-9]{1,8}$/, "");
  const clean = base
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || "arquivo";
}
