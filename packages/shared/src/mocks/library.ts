import type { Annotation, StrokePoint } from "../schemas/annotation";
import type { LibraryCollection, LibraryDocument } from "../schemas/document";

/**
 * Dados de exemplo da Biblioteca e do Leitor (copiados do protótipo:
 * Biblioteca.dc.html e Leitor.dc.html).
 */

/** Coleções "Por projeto", na ordem do protótipo. */
export const libraryCollections: LibraryCollection[] = [
  { id: "dissertacao", name: "Dissertação" },
  { id: "redes", name: "Redes · IMD" },
  { id: "ed", name: "Estrutura de Dados" },
  { id: "congresso", name: "Congresso" },
];

/** Id do material que tem o PDF de exemplo. */
export const exampleDocumentId = "apostila-redes-cap3";

/** Quantas páginas o caderno em branco tem (o protótipo mostra "de 12"). */
export const NOTEBOOK_PAGE_COUNT = 12;

export const libraryDocuments: LibraryDocument[] = [
  {
    id: "pedagogia-da-autonomia",
    title: "Pedagogia da Autonomia",
    author: "Paulo Freire",
    kind: "livro",
    progress: 62,
    status: "lendo",
    projectId: "dissertacao",
  },
  {
    id: exampleDocumentId,
    title: "Apostila de Redes · cap. 3",
    author: "IMD",
    kind: "pdf",
    progress: 48,
    status: "lendo",
    projectId: "redes",
    // PDF de teste gerado por apps/web/scripts/gerar-pdf-exemplo.mjs
    fileUrl: "/exemplos/apostila-redes-cap3.pdf",
    notebookTitle: "Caderno · Redes",
  },
  {
    id: "artigo-da-orientadora",
    title: "Artigo da orientadora",
    author: "[AUTORA]",
    kind: "artigo",
    progress: 100,
    status: "lido",
    projectId: "dissertacao",
  },
  {
    id: "redes-de-computadores",
    title: "Redes de Computadores",
    author: "Andrew Tanenbaum",
    kind: "livro",
    progress: 15,
    status: "para-ler",
    projectId: "redes",
  },
  {
    id: "anotacoes-da-aula-12",
    title: "Anotações da aula 12",
    author: "importado do Samsung Notes",
    kind: "mao",
    progress: 100,
    status: "lido",
    projectId: "redes",
  },
  {
    id: "slides-de-estrutura-de-dados",
    title: "Slides de Estrutura de Dados",
    author: "UNINTER",
    kind: "pdf",
    progress: 30,
    status: "lendo",
    projectId: "ed",
  },
  {
    id: "pedagogia-do-oprimido",
    title: "Pedagogia do Oprimido",
    author: "Paulo Freire",
    kind: "livro",
    progress: 0,
    status: "para-ler",
    projectId: "dissertacao",
  },
  {
    id: "anais-do-congresso-2025",
    title: "Anais do congresso 2025",
    author: "[EVENTO]",
    kind: "artigo",
    progress: 0,
    status: "para-ler",
    projectId: "congresso",
  },
];

// ---------- Anotações de exemplo ----------
// As posições são frações da página (0 a 1). Elas acompanham o texto da página 1 do PDF
// de exemplo (A4: 595 x 842 pontos). Se o script do PDF mudar, ajuste aqui.

const PAGE_W = 595;
const PAGE_H = 842;

/** Converte um ponto do PDF (y medido de baixo para cima) em fração da página. */
function fromPdf(x: number, yFromBottom: number): [number, number] {
  return [x / PAGE_W, (PAGE_H - yFromBottom) / PAGE_H];
}

/** Traço reto, com vários pontos, para o marca-texto de exemplo. */
function straightLine(x1: number, x2: number, yFromBottom: number, steps = 12): StrokePoint[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const [x, y] = fromPdf(x1 + ((x2 - x1) * i) / steps, yFromBottom);
    return [x, y, 0.5];
  });
}

/** Círculo desenhado "à mão" (um pouco mais de uma volta) em torno de um trecho. */
function handCircle(cx: number, cyFromBottom: number, rx: number, ry: number): StrokePoint[] {
  const steps = 40;
  return Array.from({ length: steps + 1 }, (_, i) => {
    // Começa no alto à esquerda e passa um pouco do ponto inicial, como num círculo à mão.
    const angle = -2.4 + (i / steps) * (Math.PI * 2 + 0.5);
    const [x, y] = fromPdf(cx + Math.cos(angle) * rx, cyFromBottom + Math.sin(angle) * ry);
    return [x, y, 0.5];
  });
}

const [noteX, noteY] = fromPdf(418, 742);

export const sampleAnnotations: Annotation[] = [
  // Marca-texto: "O cliente envia SYN, o servidor responde SYN-ACK e o cliente confirma com ACK."
  {
    id: "ex-1",
    documentId: exampleDocumentId,
    surface: "pdf",
    page: 1,
    kind: "marca",
    color: "destaque",
    points: straightLine(56, 374, 638),
  },
  {
    id: "ex-2",
    documentId: exampleDocumentId,
    surface: "pdf",
    page: 1,
    kind: "marca",
    color: "destaque",
    points: straightLine(56, 150, 617, 6),
  },
  // Caneta: círculo em "three-way handshake"
  {
    id: "ex-3",
    documentId: exampleDocumentId,
    surface: "pdf",
    page: 1,
    kind: "caneta",
    color: "preto",
    points: handCircle(107, 691, 60, 11),
  },
  // Nota na margem
  {
    id: "ex-4",
    documentId: exampleDocumentId,
    surface: "pdf",
    page: 1,
    kind: "texto",
    color: "preto",
    x: noteX,
    y: noteY,
    text: "cai na prova!\nlembrar a ordem",
    fontSize: 0.034,
  },
  // Caderno em branco (página 1): o mesmo conteúdo escrito à mão do protótipo.
  {
    id: "ex-5",
    documentId: exampleDocumentId,
    surface: "caderno",
    page: 1,
    kind: "texto",
    color: "preto",
    x: 0.08,
    y: 0.05,
    text: "Aula 12 · Redes",
    fontSize: 0.049,
  },
  {
    id: "ex-6",
    documentId: exampleDocumentId,
    surface: "caderno",
    page: 1,
    kind: "texto",
    color: "preto",
    x: 0.08,
    y: 0.125,
    text: "TCP → confiável, com conexão\nUDP → rápido, sem confirmação",
    fontSize: 0.034,
  },
  {
    id: "ex-7",
    documentId: exampleDocumentId,
    surface: "caderno",
    page: 1,
    kind: "marca",
    color: "destaque",
    points: [
      [0.085, 0.262, 0.5],
      [0.2, 0.262, 0.5],
      [0.35, 0.262, 0.5],
      [0.52, 0.262, 0.5],
    ],
  },
  {
    id: "ex-8",
    documentId: exampleDocumentId,
    surface: "caderno",
    page: 1,
    kind: "texto",
    color: "preto",
    x: 0.08,
    y: 0.24,
    text: "handshake = SYN · SYN-ACK · ACK",
    fontSize: 0.034,
  },
  {
    id: "ex-9",
    documentId: exampleDocumentId,
    surface: "caderno",
    page: 1,
    kind: "texto",
    color: "cinza",
    x: 0.08,
    y: 0.32,
    text: "dúvida: e o QUIC?",
    fontSize: 0.031,
  },
];
