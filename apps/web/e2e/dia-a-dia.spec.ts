import { expect, test } from "@playwright/test";

/**
 * Telas que vieram do app do grupo (V3), parte "Dia a dia":
 * Visão geral, Tarefas, Caixa de entrada, Notificações, Automações e as metas e hábitos
 * criados pela pessoa. Cada teste começa com os dados de exemplo (navegador limpo).
 */

test("Tarefas: cria uma tarefa, vê na lista e marca como feita", async ({ page }) => {
  await page.goto("/tarefas");
  await page.getByRole("button", { name: "Nova tarefa" }).click();

  const dialog = page.getByRole("dialog", { name: "Nova tarefa" });
  // Salvar sem título mostra o erro embaixo do campo.
  await dialog.getByRole("button", { name: "Salvar tarefa" }).click();
  await expect(dialog.getByText("Erro: Escreva o título.")).toBeVisible();

  await dialog.getByLabel("Título").fill("Imprimir o termo de consentimento");
  await dialog.getByLabel("Categoria (opcional)").fill("Mestrado");
  await dialog.getByLabel("Prioridade").selectOption("alta");
  await dialog.getByLabel("Estimativa em minutos (opcional)").fill("20");
  await dialog.getByLabel("Etiquetas (opcional)").fill("papelada, campo");
  await dialog.getByRole("button", { name: "Salvar tarefa" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByRole("status").filter({ hasText: "Tarefa salva" })).toBeVisible();
  const row = page.getByRole("listitem").filter({ hasText: "Imprimir o termo de consentimento" });
  await expect(row).toContainText("Prioridade alta");
  await expect(row).toContainText("Estimativa: 20 min");
  await expect(row).toContainText("#papelada");

  await row.getByRole("checkbox").check();
  await page.getByRole("radio", { name: "Concluídas" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Imprimir o termo de consentimento" }),
  ).toBeVisible();
  await page.getByRole("radio", { name: "Pendentes" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Imprimir o termo de consentimento" }),
  ).toHaveCount(0);
});

test("Tarefas: apagar pede confirmação", async ({ page }) => {
  await page.goto("/tarefas");
  await page
    .getByRole("button", { name: "Apagar a tarefa Comprar cartucho da impressora" })
    .click();
  const confirm = page.getByRole("alertdialog", { name: "Apagar esta tarefa?" });
  await confirm.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByText("Comprar cartucho da impressora")).toBeVisible();

  await page
    .getByRole("button", { name: "Apagar a tarefa Comprar cartucho da impressora" })
    .click();
  await confirm.getByRole("button", { name: "Apagar" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Comprar cartucho" })).toHaveCount(0);
});

test("Caixa de entrada: captura rápida aparece aqui e em Tarefas", async ({ page }) => {
  await page.goto("/tarefas/caixa-de-entrada");
  await expect(page.getByText("Ver edital do congresso")).toBeVisible();

  await page.getByRole("button", { name: "Capturar" }).click();
  const dialog = page.getByRole("dialog", { name: "Captura rápida" });
  await dialog.getByLabel("Título").fill("Perguntar sobre a bolsa");
  await dialog.getByRole("button", { name: "Salvar captura" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Perguntar sobre a bolsa" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Tarefas", exact: true }).first().click();
  await expect(page).toHaveURL(/\/tarefas$/);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Perguntar sobre a bolsa" }),
  ).toContainText("Caixa de entrada");
});

test("Notificações: cria um lembrete e marca como feito", async ({ page }) => {
  await page.goto("/notificacoes");
  await page.getByRole("button", { name: "Novo lembrete" }).click();
  const dialog = page.getByRole("dialog", { name: "Novo lembrete" });
  await dialog.getByLabel("Título").fill("Ligar para a secretaria");
  await dialog.getByLabel("Data").fill("2026-12-30");
  await dialog.getByLabel("Horário").fill("10:30");
  await dialog.getByRole("button", { name: "Salvar lembrete" }).click();

  const row = page.getByRole("listitem").filter({ hasText: "Ligar para a secretaria" });
  await expect(row).toContainText("30/12/2026 · 10h30");
  await row.getByRole("checkbox").check();
  await expect(page.getByRole("status").filter({ hasText: "Lembrete feito" })).toBeVisible();
});

test("Automações: cria uma regra e executa", async ({ page }) => {
  // Uma tarefa com prazo hoje, para a regra ter o que encontrar.
  await page.goto("/tarefas");
  await page.getByRole("button", { name: "Nova tarefa" }).click();
  const dialog = page.getByRole("dialog", { name: "Nova tarefa" });
  await dialog.getByLabel("Título").fill("Tarefa com prazo hoje");
  await dialog.getByRole("button", { name: "Salvar tarefa" }).click();
  await expect(dialog).toBeHidden();

  await page.goto("/notificacoes");
  await page.getByRole("link", { name: "Automações" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Automações");

  await page.getByLabel("Nome da nova regra").fill("Minha regra");
  await page.getByRole("button", { name: "Criar regra" }).click();
  const rule = page.getByRole("switch", { name: "Regra Minha regra" });
  await expect(rule).toHaveAttribute("aria-checked", "true");

  // Desliga a regra de exemplo: só a regra nova deve criar lembrete.
  await page.getByRole("switch", { name: "Regra Avisar das tarefas que vencem hoje" }).click();
  await page.getByRole("button", { name: "Executar regras agora" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "1 regra executada. 1 lembrete criado" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Lembretes" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Minha regra:" })).toContainText(
    "vence",
  );
});

test("Hábitos: cria uma meta, ajusta o progresso e cria um hábito", async ({ page }) => {
  await page.goto("/habitos");
  await page.getByRole("button", { name: "Nova meta" }).click();
  const goalDialog = page.getByRole("dialog", { name: "Nova meta" });
  await goalDialog.getByLabel("Título").fill("Escrever o capítulo 3");
  await goalDialog.getByLabel("Indicador de sucesso (opcional)").fill("Capítulo enviado");
  await goalDialog.getByRole("button", { name: "Salvar meta" }).click();

  const slider = page.getByLabel("Progresso de Escrever o capítulo 3");
  await expect(slider).toHaveValue("0");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("10");
  await expect(
    page.getByRole("article").filter({ hasText: "Escrever o capítulo 3" }),
  ).toContainText("10%");

  await page.getByRole("button", { name: "Novo hábito" }).click();
  const habitDialog = page.getByRole("dialog", { name: "Novo hábito" });
  await habitDialog.getByLabel("Nome do hábito").fill("Beber água");
  await habitDialog.getByLabel("Frequência").selectOption("dias-uteis");
  await habitDialog.getByRole("button", { name: "Salvar hábito" }).click();

  const habit = page.getByRole("listitem").filter({ hasText: "Beber água" });
  await expect(habit).toContainText("Dias úteis");
  // O hábito novo soma 7 dias possíveis: o total passa de 35 para 42.
  await expect(page.getByText("de 42 hábitos cumpridos")).toBeVisible();
  await habit.getByRole("button", { name: /Marcar Beber água hoje/ }).click();
  await expect(habit.getByRole("button", { name: /Marcar Beber água hoje/ })).toHaveText("1/7");

  // Os dados ficam salvos no navegador: continuam depois de recarregar.
  await page.reload();
  await expect(page.getByRole("listitem").filter({ hasText: "Beber água" })).toBeVisible();
  await expect(page.getByLabel("Progresso de Escrever o capítulo 3")).toHaveValue("10");
});

test("Visão geral: mostra os indicadores e conclui uma prioridade", async ({ page }) => {
  await page.goto("/visao-geral");
  const indicators = page.getByRole("region", { name: "Indicadores" });
  // Dados de exemplo: 5 tarefas, 1 concluída.
  await expect(
    indicators.getByRole("listitem").filter({ hasText: "Tarefas em aberto" }),
  ).toContainText("4");
  await expect(page.getByRole("img", { name: /20% das tarefas concluídas/ })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Online" })).toBeVisible();

  const priorities = page.getByRole("region", { name: "Prioridades" });
  await priorities
    .getByRole("checkbox", { name: "Tarefa feita: Enviar o capítulo 2 para a orientadora" })
    // click (e não check): a tarefa sai da lista de prioridades assim que é marcada.
    .click();
  await expect(page.getByRole("img", { name: /40% das tarefas concluídas/ })).toBeVisible();
  await expect(priorities.getByText("Enviar o capítulo 2 para a orientadora")).toHaveCount(0);

  await expect(page.getByRole("region", { name: "Lembretes" })).toContainText(
    "Reunião de orientação",
  );
});
