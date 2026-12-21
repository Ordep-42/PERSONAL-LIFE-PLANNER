import { expect, test } from "@playwright/test";

/**
 * Funções que vieram do app do grupo (V3) para Calendário, Projetos, Histórico e Buscar.
 * Cada teste começa com o navegador limpo, então os dados são os de exemplo.
 */

test("Calendário: as visões Agenda e Ano funcionam", async ({ page }) => {
  await page.goto("/calendario");
  await page.getByRole("radio", { name: "Agenda" }).click();

  const agenda = page.getByRole("region", { name: "Lista do mês" });
  await expect(agenda.getByRole("heading", { name: "Dezembro de 2026" })).toBeVisible();
  await expect(agenda.getByText("Segunda-feira, 14 de dezembro")).toBeVisible();
  // Tarefa pendente de exemplo, com data 21/12.
  await expect(agenda.getByText("Enviar o capítulo 2 para a orientadora")).toBeVisible();

  await page.getByRole("radio", { name: "Ano" }).click();
  const year = page.getByRole("region", { name: "Meses do ano" });
  await expect(year.getByRole("listitem")).toHaveCount(12);
  await expect(year.getByRole("button", { name: /dezembro/ })).toContainText("15 eventos");
  await expect(year.getByRole("button", { name: /janeiro/ })).toContainText("Nenhum evento");

  // Clicar em um mês abre a visão Mês daquele mês.
  await year.getByRole("button", { name: /março/ }).click();
  await expect(page.getByRole("radio", { name: "Mês" })).toBeChecked();
  const month = page.getByRole("region", { name: "Agenda do mês" });
  await expect(
    month.getByRole("heading", { name: "Março de 2026", level: 2 }).first(),
  ).toBeVisible();

  await month.getByRole("button", { name: "Próximo mês" }).click();
  await expect(
    month.getByRole("heading", { name: "Abril de 2026", level: 2 }).first(),
  ).toBeVisible();
  await month.getByRole("button", { name: "Voltar para o mês de hoje" }).click();
  await expect(month.getByText("Entrega cap. 2")).toBeVisible();
});

test("Calendário: criar um evento, ver nas visões e apagar", async ({ page }) => {
  await page.goto("/calendario");
  await page.getByRole("button", { name: "Novo evento" }).click();
  const dialog = page.getByRole("dialog", { name: "Novo evento" });

  // Sem título: o erro aparece e o foco vai para o campo.
  await dialog.getByRole("button", { name: "Salvar evento" }).click();
  await expect(dialog.getByText("Erro: Escreva o título.")).toBeVisible();
  await expect(dialog.getByLabel("Título")).toBeFocused();

  await dialog.getByLabel("Título").fill("Consulta médica");
  await dialog.getByLabel("Data").fill("2026-12-17");
  await dialog.getByLabel("Início").fill("10:00");
  await dialog.getByLabel("Fim").fill("09:00");
  await dialog.getByLabel("Local (opcional)").fill("Clínica");
  await dialog.getByRole("button", { name: "Salvar evento" }).click();
  await expect(dialog.getByText("Erro: O fim precisa ser depois do início.")).toBeVisible();

  await dialog.getByLabel("Fim").fill("11:00");
  await dialog.getByRole("button", { name: "Salvar evento" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByText("Evento salvo: Consulta médica, 17/12, das 10h00 às 11h00."),
  ).toBeVisible();

  // Semana: aparece na coluna de quinta-feira, 17.
  await expect(
    page.getByRole("group", { name: "Quinta-feira, 17 de dezembro" }).getByText("Consulta médica"),
  ).toBeVisible();

  // Mês e Agenda.
  await page.getByRole("radio", { name: "Mês" }).click();
  await expect(
    page.getByRole("region", { name: "Agenda do mês" }).getByText("10h00 Consulta médica"),
  ).toBeVisible();
  await page.getByRole("radio", { name: "Agenda" }).click();
  await expect(
    page.getByRole("region", { name: "Lista do mês" }).getByText("Compromisso · Clínica"),
  ).toBeVisible();

  // Continua lá depois de recarregar (fica salvo no navegador).
  await page.reload();
  const mine = page.getByRole("region", { name: "Eventos criados por você" });
  await expect(mine.getByText("Consulta médica")).toBeVisible();

  // Apagar pede confirmação.
  await mine.getByRole("button", { name: "Apagar o evento Consulta médica" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Apagar este evento?" });
  await confirm.getByRole("button", { name: "Apagar evento" }).click();
  await expect(page.getByText("Evento apagado: Consulta médica.")).toBeVisible();
  await expect(mine.getByText("Nenhum ainda.")).toBeVisible();
});

test("Projetos: criar um projeto simples, somar 5% e apagar", async ({ page }) => {
  await page.goto("/projetos");
  const section = page.getByRole("region", { name: "Outros projetos" });
  await expect(section.getByText("Nenhum projeto simples cadastrado.")).toBeVisible();

  await section.getByRole("button", { name: "Novo projeto" }).click();
  const dialog = page.getByRole("dialog", { name: "Novo projeto" });
  await dialog.getByRole("button", { name: "Salvar projeto" }).click();
  await expect(dialog.getByText("Erro: Escreva o nome do projeto.")).toBeVisible();
  await expect(dialog.getByText("Erro: Escolha a data do prazo.")).toBeVisible();

  await dialog.getByLabel("Nome").fill("Artigo do congresso");
  await dialog.getByLabel("Descrição (opcional)").fill("Resumo expandido de 4 páginas.");
  await dialog.getByLabel("Prazo").fill("2027-01-10");
  await dialog.getByRole("button", { name: "Salvar projeto" }).click();
  await expect(dialog).toBeHidden();

  await expect(section.getByRole("heading", { name: "Artigo do congresso" })).toBeVisible();
  await expect(section.getByText("Prazo 10/01/2027")).toBeVisible();
  await expect(section.getByText("Em andamento")).toBeVisible();
  const bar = section.getByRole("progressbar", {
    name: "Progresso do projeto Artigo do congresso",
  });
  await expect(bar).toHaveAttribute("aria-valuenow", "0");

  await section.getByRole("button", { name: "Somar 5% ao projeto Artigo do congresso" }).click();
  await expect(bar).toHaveAttribute("aria-valuenow", "5");
  await expect(section.getByText("Artigo do congresso: progresso em 5%.")).toBeVisible();

  await section.getByRole("button", { name: "Apagar o projeto Artigo do congresso" }).click();
  await page
    .getByRole("alertdialog", { name: "Apagar este projeto?" })
    .getByRole("button", { name: "Apagar projeto" })
    .click();
  await expect(section.getByText("Nenhum projeto simples cadastrado.")).toBeVisible();
});

test("Buscar: achar um registro e abrir a tela dele", async ({ page }) => {
  await page.goto("/buscar?q=lista");
  await expect(page.getByLabel("O que você procura")).toHaveValue("lista");
  await expect(page.getByText('1 resultado para "lista".')).toBeVisible();

  const results = page.getByRole("region", { name: "Resultados da busca" });
  await results.getByRole("link", { name: /Fazer a lista 4 de Redes/ }).click();
  await expect(page).toHaveURL(/\/tarefas$/);
});

test("Buscar: sem acento, e também acha telas", async ({ page }) => {
  await page.goto("/buscar");
  await expect(page.getByText("Escreva uma palavra no campo acima.")).toBeVisible();

  await page.getByLabel("O que você procura").fill("orientacao");
  const results = page.getByRole("region", { name: "Resultados da busca" });
  await expect(results.getByRole("link", { name: /Reunião de orientação/ })).toBeVisible();

  await page.getByLabel("O que você procura").fill("calendario");
  await expect(results.getByRole("link", { name: /Tela.*Calendário/ })).toBeVisible();

  await page.getByLabel("O que você procura").fill("zzzz");
  await expect(page.getByText('Nenhum resultado para "zzzz".')).toBeVisible();

  // Enter guarda o texto no endereço.
  await page.getByLabel("O que você procura").fill("redes");
  await page.getByLabel("O que você procura").press("Enter");
  await expect(page).toHaveURL(/\/buscar\?q=redes$/);
});

test("Buscar: o campo do menu lateral leva para a tela de busca", async ({ page, viewport }) => {
  // No celular o menu lateral não aparece (a navegação é a barra de baixo).
  test.skip((viewport?.width ?? 0) < 768, "o menu lateral só existe a partir de 768px");
  await page.goto("/hoje");
  const field = page.getByRole("searchbox", { name: "Buscar em tudo" });
  // O atalho só funciona depois que a página termina de carregar: tenta até o campo ganhar o foco.
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(field).toBeFocused({ timeout: 500 });
  }).toPass();
  await field.fill("livro");
  await field.press("Enter");
  await expect(page).toHaveURL(/\/buscar\?q=livro$/);
  await expect(
    page.getByRole("region", { name: "Resultados da busca" }).getByRole("link", {
      name: /Renovar o livro na biblioteca/,
    }),
  ).toBeVisible();
});

test("Histórico: mostra o que a pessoa criou e tem o filtro Eventos", async ({ page }) => {
  await page.goto("/historico");
  const timeline = page.getByRole("region", { name: "Linha do tempo" });
  await expect(
    timeline.getByText('Concluiu a tarefa "Renovar o livro na biblioteca"'),
  ).toBeVisible();
  await expect(
    timeline.getByText('Concluiu a sessão de estudo "Revisar camada de transporte" · 45 min'),
  ).toBeVisible();
  // O dia que já existia mantém o título antigo.
  await expect(timeline.getByText("Ontem · sábado, 19")).toHaveCount(1);

  await page.getByRole("button", { name: "Eventos", exact: true }).click();
  await expect(timeline.getByText("Nada deste tipo nestes dias.")).toBeVisible();
});
