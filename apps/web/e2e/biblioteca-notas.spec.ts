import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * Biblioteca com arquivos de verdade, leitor de arquivo enviado e Cadernos (veio do app do grupo).
 * Cada teste começa com o navegador limpo (o Playwright cria um perfil novo por teste),
 * então nada do que é criado aqui fica no seu navegador.
 */

const PDF_PATH = path.join(process.cwd(), "public", "exemplos", "apostila-redes-cap3.pdf");
const PDF_NAME = "apostila-redes-cap3.pdf";

/** Abre a tela e espera o app terminar de ligar (para os cliques e campos funcionarem). */
async function open(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

/** A página não pode ser mais larga que a tela (sem rolagem para os lados). */
async function expectNoSideScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, "a página não pode ser mais larga que a tela").toBeLessThanOrEqual(0);
}

test("Biblioteca: enviar PDF, pasta, etiqueta, link, leitor com comentários e apagar", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await open(page, "/biblioteca");
  const section = page.getByRole("region", { name: "Seus arquivos" });
  await expect(section).toBeVisible();
  await expect(section.getByText("Você ainda não adicionou nenhum arquivo ou link.")).toBeVisible();

  // 1. Enviar um PDF.
  await section.locator('input[type="file"]').setInputFiles(PDF_PATH);
  await expect(
    section.getByText("1 arquivo guardado neste navegador, na pasta Geral."),
  ).toBeVisible();
  const row = section.getByRole("listitem").filter({ hasText: PDF_NAME });
  await expect(row.getByRole("heading", { name: PDF_NAME })).toBeVisible();
  await expect(row).toContainText("PDF");
  await expect(row).toContainText("Pasta: Geral");
  await expect(section.getByText("1 item · 1 arquivo neste navegador")).toBeVisible();

  // 2. Nova pasta (com erro de nome repetido antes).
  await section.getByRole("button", { name: "Nova pasta" }).click();
  const folderDialog = page.getByRole("dialog", { name: "Nova pasta" });
  await folderDialog.getByLabel("Nome da pasta").fill("Geral");
  await folderDialog.getByRole("button", { name: "Criar pasta" }).click();
  await expect(folderDialog.getByText("Já existe uma pasta com este nome.")).toBeVisible();
  await folderDialog.getByLabel("Nome da pasta").fill("Redes");
  await folderDialog.getByRole("button", { name: "Criar pasta" }).click();
  await expect(folderDialog).toBeHidden();

  // 3. Mover para a pasta nova e filtrar.
  await row.getByRole("button", { name: /Mover para pasta/ }).click();
  const moveDialog = page.getByRole("dialog", { name: "Mover para pasta" });
  await moveDialog.getByLabel("Pasta de destino").selectOption("Redes");
  await moveDialog.getByRole("button", { name: "Mover", exact: true }).click();
  await expect(row).toContainText("Pasta: Redes");
  await section.getByLabel("Mostrar a pasta").selectOption("Geral");
  await expect(section.getByText("Nenhum item nesta pasta.")).toBeVisible();
  await section.getByLabel("Mostrar a pasta").selectOption("Redes");
  await expect(row).toBeVisible();
  await section.getByLabel("Mostrar a pasta").selectOption("");

  // 4. Etiqueta.
  await row.getByRole("button", { name: /Adicionar etiqueta/ }).click();
  const tagDialog = page.getByRole("dialog", { name: "Adicionar etiqueta" });
  await tagDialog.getByLabel("Etiqueta").fill("#prova");
  await tagDialog.getByRole("button", { name: "Adicionar", exact: true }).click();
  await expect(row.getByRole("list", { name: "Etiquetas" })).toContainText("prova");

  // 5. Link: recusa endereço sem http e aceita o completo.
  await section.getByRole("button", { name: "Adicionar link" }).click();
  const linkDialog = page.getByRole("dialog", { name: "Adicionar link" });
  await linkDialog.getByLabel("Nome").fill("Artigo sobre TCP");
  await linkDialog.getByLabel("Endereço (URL)").fill("exemplo.org/tcp");
  await linkDialog.getByRole("button", { name: "Salvar link" }).click();
  await expect(linkDialog.getByText(/começando com http:\/\/ ou https:\/\//)).toBeVisible();
  await linkDialog.getByLabel("Endereço (URL)").fill("https://exemplo.org/tcp");
  await linkDialog.getByRole("button", { name: "Salvar link" }).click();
  await expect(linkDialog).toBeHidden();
  const linkRow = section.getByRole("listitem").filter({ hasText: "Artigo sobre TCP" });
  const external = linkRow.getByRole("link", { name: /Abrir Artigo sobre TCP/ });
  await expect(external).toHaveAttribute("href", "https://exemplo.org/tcp");
  await expect(external).toHaveAttribute("target", "_blank");
  await expect(external).toHaveAttribute("rel", "noopener noreferrer");

  // Com arquivo e link na lista, nada vaza para os lados (importante no celular).
  await expectNoSideScroll(page);

  // 6. Abrir o PDF no leitor do Planner.
  await row.getByRole("link", { name: /Abrir .* no leitor/ }).click();
  await expect(page).toHaveURL(/\/biblioteca\/arquivo\?id=arq-/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Arquivo da biblioteca");
  await expect(page.getByRole("heading", { level: 2, name: PDF_NAME })).toBeVisible();
  const sheet = page.getByRole("region", { name: "Página" });
  await expect(sheet.locator("canvas")).toBeVisible();
  await expect(page.getByText("página 1 de 3")).toBeVisible();

  // 7. Ir para a página 2 e comentar.
  await page.getByRole("button", { name: "Próxima página" }).click();
  await expect(page.getByText("página 2 de 3")).toBeVisible();
  const comments = page.getByRole("region", { name: "Comentários" });
  await comments.getByRole("button", { name: "Salvar comentário" }).click();
  await expect(comments.getByText("Erro: Escreva o comentário.")).toBeVisible();
  await comments.getByLabel("Comentário para a página 2").fill("Rever a figura do handshake.");
  await comments.getByRole("button", { name: "Salvar comentário" }).click();
  await expect(comments.getByText("Comentário salvo na página 2.")).toBeVisible();
  await expect(comments.getByRole("listitem")).toContainText("Pág. 2");
  await expect(comments.getByRole("listitem")).toContainText("Rever a figura do handshake.");

  await expectNoSideScroll(page);

  // 8. Exportar os comentários em Markdown.
  const download = page.waitForEvent("download");
  await comments.getByRole("button", { name: "Exportar comentários" }).click();
  expect((await download).suggestedFilename()).toBe("apostila-redes-cap3-comentarios.md");

  // 9. Recarregar: o arquivo reabre na página 2, com o comentário.
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("página 2 de 3")).toBeVisible();
  await expect(page.getByRole("region", { name: "Página" }).locator("canvas")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Comentários" }).getByRole("listitem"),
  ).toContainText("Rever a figura do handshake.");

  // 10. Apagar o comentário (com confirmação).
  await page.getByRole("button", { name: /Apagar comentário da página 2/ }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Apagar" }).click();
  await expect(page.getByText("Nenhum comentário neste arquivo.")).toBeVisible();

  // 11. Voltar e apagar o arquivo.
  await page.getByRole("link", { name: "‹ Biblioteca" }).click();
  await expect(page).toHaveURL(/\/biblioteca$/);
  const rowAgain = page.getByRole("listitem").filter({ hasText: PDF_NAME });
  await rowAgain.getByRole("button", { name: `Apagar ${PDF_NAME}` }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Apagar" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: PDF_NAME })).toHaveCount(0);
  await expect(page.getByText("1 item · 0 arquivos neste navegador")).toBeVisible();

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Leitor de arquivo: avisa quando falta o id ou o arquivo não existe", async ({ page }) => {
  await open(page, "/biblioteca/arquivo");
  await expect(page.getByText(/Nenhum arquivo foi escolhido/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Voltar para a Biblioteca" })).toBeVisible();

  await open(page, "/biblioteca/arquivo?id=nao-existe");
  await expect(page.getByText(/não está na sua Biblioteca neste navegador/)).toBeVisible();
});

test("Leitor de exemplo: lembra a página e exporta as notas de texto", async ({ page }) => {
  await open(page, "/biblioteca/apostila-redes-cap3");
  await expect(page.getByText("página 1 de 3")).toBeVisible();
  await page.getByRole("button", { name: "Próxima página" }).click();
  await expect(page.getByText("página 2 de 3")).toBeVisible();

  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("página 2 de 3")).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar anotações" }).click();
  expect((await download).suggestedFilename()).toBe("apostila-de-redes-cap-3-anotacoes.md");
  await expect(page.getByText(/notas de texto exportadas em um arquivo \.md/)).toBeVisible();
});

test("Cadernos: criar, editar, exportar e apagar uma nota", async ({ page }) => {
  await open(page, "/estudo");
  const section = page.getByRole("region", { name: "Cadernos" });
  await expect(section.getByText("Nenhuma nota criada.")).toBeVisible();

  // Criar (com erro de título vazio antes).
  await section.getByRole("button", { name: "Nova nota" }).click();
  const dialog = page.getByRole("dialog", { name: "Nova nota" });
  await dialog.getByRole("button", { name: "Salvar nota" }).click();
  await expect(dialog.getByText("Erro: Escreva o título.")).toBeVisible();
  await dialog.getByLabel("Título").fill("Resumo de TCP");
  await dialog.getByLabel("Conteúdo").fill("TCP confirma a entrega.\nUDP não confirma.");
  await dialog.getByLabel("Caderno").fill("Redes");
  await dialog.getByLabel("Etiqueta (opcional)").fill("prova");
  await dialog.getByRole("button", { name: "Salvar nota" }).click();
  await expect(dialog).toBeHidden();

  const notebook = section.getByRole("region", { name: "Caderno Redes" });
  const card = notebook.getByRole("article");
  await expect(card.getByRole("heading", { name: "Resumo de TCP" })).toBeVisible();
  await expect(card).toContainText("prova");
  await expect(card).toContainText("TCP confirma a entrega.");
  await expect(section.getByText("1 nota em 1 caderno")).toBeVisible();
  await expectNoSideScroll(page);

  // Editar.
  await card.getByRole("button", { name: /Editar a nota/ }).click();
  const editDialog = page.getByRole("dialog", { name: "Editar nota" });
  await expect(editDialog.getByLabel("Título")).toHaveValue("Resumo de TCP");
  await editDialog.getByLabel("Título").fill("Resumo de TCP e UDP");
  await editDialog.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(card.getByRole("heading", { name: "Resumo de TCP e UDP" })).toBeVisible();

  // Continua lá depois de recarregar (fica salvo no navegador).
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "Resumo de TCP e UDP" })).toBeVisible();

  // Exportar.
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Exportar a nota/ }).click();
  expect((await download).suggestedFilename()).toBe("resumo-de-tcp-e-udp.md");

  // Apagar.
  await page.getByRole("button", { name: /Apagar a nota/ }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Apagar" }).click();
  await expect(page.getByText("Nenhuma nota criada.")).toBeVisible();
});
