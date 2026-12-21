/**
 * Copia para public/pdfjs/ dois itens do pdf.js:
 *   1. o "worker" (pdf.worker.min.mjs);
 *   2. as fontes padrão (standard_fonts/), usadas quando o PDF não traz a fonte dentro dele
 *      (é o caso do nosso PDF de exemplo). Sem elas, o texto dependeria das fontes do computador.
 *
 * Como rodar (dentro de apps/web):  node scripts/copiar-worker-pdf.mjs
 *
 * O que é o worker: a parte do pdf.js que lê o PDF em segundo plano, para a tela não travar.
 * Ele precisa ser um arquivo separado, servido pelo próprio app.
 * Regra do react-pdf: a versão do worker tem de ser EXATAMENTE a mesma do pdfjs-dist que o
 * react-pdf usa. Por isso este script pega o arquivo de dentro da dependência do react-pdf.
 * Rode de novo sempre que atualizar o react-pdf.
 */
import { copyFileSync, cpSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRequire = createRequire(join(here, "..", "package.json"));
// 1º acha o react-pdf do app; 2º, a partir dele, acha o pdfjs-dist que ELE usa.
const reactPdfEntry = appRequire.resolve("react-pdf");
const pdfjsPackage = createRequire(reactPdfEntry).resolve("pdfjs-dist/package.json");
const version = JSON.parse(readFileSync(pdfjsPackage, "utf8")).version;

const from = join(dirname(pdfjsPackage), "build", "pdf.worker.min.mjs");
const to = join(here, "..", "public", "pdfjs", "pdf.worker.min.mjs");
mkdirSync(dirname(to), { recursive: true });
copyFileSync(from, to);
console.log(`Worker do pdf.js ${version} copiado para ${to}`);

const fontsFrom = join(dirname(pdfjsPackage), "standard_fonts");
const fontsTo = join(here, "..", "public", "pdfjs", "standard_fonts");
cpSync(fontsFrom, fontsTo, { recursive: true });
console.log(`Fontes padrão copiadas para ${fontsTo}`);
