/**
 * Gera o PDF de exemplo do leitor: public/exemplos/apostila-redes-cap3.pdf
 *
 * Como rodar (dentro de apps/web):  node scripts/gerar-pdf-exemplo.mjs
 *
 * Não usa nenhuma biblioteca. Um PDF é um arquivo de texto com "objetos" numerados
 * e, no fim, uma tabela (xref) que diz em que posição do arquivo cada objeto começa.
 * Este script monta os objetos, mede as posições e escreve a tabela.
 *
 * O texto é material de teste escrito para o projeto (conteúdo livre).
 * As posições das linhas da página 1 são usadas pelas anotações de exemplo em
 * packages/shared/src/mocks/library.ts. Se mudar aqui, ajuste lá.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outFile = join(here, "..", "public", "exemplos", "apostila-redes-cap3.pdf");

// Página A4 em pontos (1 ponto = 1/72 de polegada).
const PAGE_W = 595;
const PAGE_H = 842;
const LEFT = 54;

/** Escapa os caracteres que têm significado especial dentro de um texto de PDF. */
function esc(text) {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/** Comando de PDF que escreve uma linha de texto. `font`: F1 normal, F2 negrito, F3 mono. */
function line(font, size, x, y, text) {
  return `BT /${font} ${size} Tf ${x} ${y} Td (${esc(text)}) Tj ET`;
}

/**
 * Monta o conteúdo de uma página: cabeçalho mono, título, parágrafos e número da página.
 * Cada parágrafo é uma lista de linhas já quebradas à mão (o PDF não quebra linha sozinho).
 */
function pageContent({ header, title, paragraphs, number }) {
  const out = ["0.11 g"]; // cor do texto: quase preto
  out.push(line("F3", 8, LEFT, 772, header));
  out.push(line("F2", 17, LEFT, 742, title));
  let y = 708;
  for (const paragraph of paragraphs) {
    for (const text of paragraph) {
      out.push(line("F1", 12.5, LEFT, y, text));
      y -= 21;
    }
    y -= 11; // espaço entre parágrafos
  }
  out.push("0.54 g"); // cinza para o rodapé
  out.push(line("F3", 8, PAGE_W / 2 - 3, 36, String(number)));
  return out.join("\n");
}

const pages = [
  {
    header: "CAPÍTULO 3 · CAMADA DE TRANSPORTE",
    title: "3.4 Estabelecimento de conexão",
    number: 1,
    paragraphs: [
      [
        "Antes de enviar dados, o TCP realiza um procedimento chamado",
        "three-way handshake, no qual cliente e servidor trocam três",
        "segmentos.",
      ],
      [
        "O cliente envia SYN, o servidor responde SYN-ACK e o cliente",
        "confirma com ACK. Só então a transferência começa.",
      ],
      [
        "Esse processo garante que os dois lados estão prontos e",
        "sincroniza os números de sequência usados depois.",
      ],
      ["[CONTINUAÇÃO DO MATERIAL]"],
    ],
  },
  {
    header: "CAPÍTULO 3 · CAMADA DE TRANSPORTE",
    title: "3.5 Encerramento de conexão",
    number: 2,
    paragraphs: [
      [
        "Para encerrar, cada lado avisa que não tem mais dados para",
        "enviar. Quem quer fechar envia um segmento FIN e o outro lado",
        "confirma com ACK.",
      ],
      [
        "Como a conexão tem dois sentidos, o encerramento costuma usar",
        "quatro segmentos: FIN e ACK em um sentido, FIN e ACK no outro.",
      ],
      [
        "Depois do último ACK, quem fechou primeiro espera um tempo",
        "antes de liberar a porta. Isso evita confundir segmentos",
        "atrasados com os de uma conexão nova.",
      ],
      ["[CONTINUAÇÃO DO MATERIAL]"],
    ],
  },
  {
    header: "CAPÍTULO 3 · CAMADA DE TRANSPORTE",
    title: "3.6 UDP: envio sem conexão",
    number: 3,
    paragraphs: [
      [
        "O UDP não estabelece conexão. Ele coloca os dados em um",
        "datagrama e envia, sem esperar confirmação do outro lado.",
      ],
      [
        "Por isso o UDP é mais simples e mais rápido, mas não garante",
        "a entrega nem a ordem dos datagramas.",
      ],
      [
        "Ele é usado quando perder um pouco de informação é aceitável,",
        "como em chamadas de voz, vídeo ao vivo e consultas de DNS.",
      ],
      ["[FIM DO MATERIAL DE EXEMPLO]"],
    ],
  },
];

// ---------- Montagem dos objetos ----------
// 1 = catálogo, 2 = lista de páginas, 3 a 5 = fontes, depois 2 objetos por página.
const FIRST_PAGE_OBJ = 6;
const objects = [];
const pageRefs = pages.map((_, i) => `${FIRST_PAGE_OBJ + i * 2} 0 R`).join(" ");

objects[1] = "<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>";
objects[2] = `<< /Type /Pages /Kids [${pageRefs}] /Count ${pages.length} >>`;
// As 3 fontes são "padrão" do PDF (não precisam ir dentro do arquivo).
// WinAnsiEncoding permite as letras acentuadas do português.
objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>";
objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>";
objects[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>";

pages.forEach((page, i) => {
  const pageObj = FIRST_PAGE_OBJ + i * 2;
  const contentObj = pageObj + 1;
  const stream = pageContent(page);
  // /Length é o tamanho do conteúdo em bytes (latin1: 1 caractere = 1 byte).
  const length = Buffer.byteLength(stream, "latin1");
  objects[pageObj] =
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
    `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObj} 0 R >>`;
  objects[contentObj] = `<< /Length ${length} >>\nstream\n${stream}\nendstream`;
});

const infoObj = objects.length;
objects[infoObj] =
  "<< /Title (Apostila de Redes - cap. 3 \\(exemplo\\)) /Producer (Personal Life Planner) >>";

// ---------- Escrita do arquivo, medindo onde cada objeto começa ----------
let body = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; // a 2ª linha avisa que o arquivo tem bytes "binários"
const offsets = [];
for (let n = 1; n < objects.length; n++) {
  offsets[n] = Buffer.byteLength(body, "latin1");
  body += `${n} 0 obj\n${objects[n]}\nendobj\n`;
}

const xrefStart = Buffer.byteLength(body, "latin1");
let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
for (let n = 1; n < objects.length; n++) {
  xref += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
}
const trailer =
  `trailer\n<< /Size ${objects.length} /Root 1 0 R /Info ${infoObj} 0 R >>\n` +
  `startxref\n${xrefStart}\n%%EOF\n`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, Buffer.from(body + xref + trailer, "latin1"));
console.log(`PDF gerado: ${outFile} (${pages.length} páginas)`);
