import { expect, test } from "@playwright/test";

/**
 * Testes das partes que vieram do app do grupo para o Acadêmico e para o Foco:
 * disciplinas, avaliações com peso e nota, média ponderada, sessões de estudo
 * e o painel de leitura em voz alta.
 */

test("Acadêmico: cadastra disciplina e avaliações, e mostra a média ponderada", async ({
  page,
}) => {
  await page.goto("/academico");
  await page.waitForLoadState("networkidle");

  // Sem disciplina, o formulário de avaliação ainda não aparece.
  await expect(page.getByText("Cadastre uma disciplina primeiro.")).toBeVisible();

  await page.getByLabel("Nome da disciplina").fill("Cálculo 1");
  await page.getByLabel("Código (opcional)").fill("MAT0101");
  await page.getByRole("button", { name: "Adicionar disciplina" }).click();
  await expect(page.getByText("Disciplina adicionada: Cálculo 1.")).toBeVisible();
  await expect(page.getByText("MAT0101 · Professor não informado")).toBeVisible();

  // Prova com peso 2 e nota 8.
  await page.getByLabel("Título da avaliação").fill("Prova 1");
  await page.getByLabel("Disciplina", { exact: true }).selectOption({ label: "Cálculo 1" });
  await page.getByLabel("Peso").fill("2");
  await page.getByLabel("Nota (opcional)").fill("8");
  await page.getByRole("button", { name: "Cadastrar avaliação" }).click();
  await expect(page.getByText("Avaliação cadastrada: Prova 1.")).toBeVisible();
  await expect(page.getByText("8 / 10")).toBeVisible();

  // Trabalho com peso 1, ainda sem nota: não entra na média.
  await page.getByLabel("Título da avaliação").fill("Trabalho 1");
  await page.getByLabel("Tipo").selectOption({ label: "Trabalho" });
  await page.getByRole("button", { name: "Cadastrar avaliação" }).click();
  await expect(page.getByText("Pendente")).toBeVisible();
  const summary = page.getByRole("region", { name: "Resumo das notas" });
  await expect(summary.getByText("Média 8")).toBeVisible();
  await expect(summary.getByText("1 de 2 com nota")).toBeVisible();

  // Lança a nota 5 no trabalho: (8 × 2 + 5 × 1) ÷ 3 = 7.
  await page.getByRole("button", { name: "Lançar nota de Trabalho 1" }).click();
  await page.getByLabel("Nota", { exact: true }).fill("5");
  await page.getByRole("button", { name: "Salvar nota" }).click();
  await expect(summary.getByText("Média 7")).toBeVisible();
  await expect(summary.getByText("2 de 2 com nota")).toBeVisible();

  // Altera para 9,5 (com vírgula): (16 + 9,5) ÷ 3 = 8,5.
  await page.getByRole("button", { name: "Alterar nota de Trabalho 1" }).click();
  await page.getByLabel("Nota", { exact: true }).fill("9,5");
  await page.getByRole("button", { name: "Salvar nota" }).click();
  await expect(summary.getByText("Média 8,5")).toBeVisible();

  // Fica salvo no navegador: depois de recarregar, continua lá.
  await page.reload();
  await expect(summary.getByText("Média 8,5")).toBeVisible();
  await expect(page.getByText("Cálculo 1 · Trabalho ·")).toBeVisible();

  // Apagar pede confirmação.
  await page.getByRole("button", { name: "Apagar a avaliação Prova 1" }).click();
  await page.getByRole("button", { name: "Apagar", exact: true }).click();
  await expect(page.getByText("Avaliação apagada: Prova 1.")).toBeVisible();
  await expect(summary.getByText("Média 9,5")).toBeVisible();
});

test("Acadêmico: mostra o erro embaixo do campo quando falta informação", async ({ page }) => {
  await page.goto("/academico");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "Adicionar disciplina" }).click();
  await expect(page.getByText("Erro: Escreva o nome da disciplina.")).toBeVisible();
  await expect(page.getByLabel("Nome da disciplina")).toBeFocused();

  await page.getByLabel("Nome da disciplina").fill("Redes");
  await page.getByRole("button", { name: "Adicionar disciplina" }).click();

  await page.getByLabel("Peso").fill("zero");
  await page.getByLabel("Nota (opcional)").fill("11");
  await page.getByRole("button", { name: "Cadastrar avaliação" }).click();
  await expect(page.getByText("Erro: Escreva o título.")).toBeVisible();
  await expect(page.getByText("Erro: Escolha a disciplina.")).toBeVisible();
  await expect(page.getByText("Erro: O peso precisa ser um número maior que zero.")).toBeVisible();
  await expect(page.getByText("Erro: A nota precisa ser um número de 0 a 10.")).toBeVisible();
  await expect(page.getByText("Nenhuma avaliação cadastrada.")).toBeVisible();
});

test("Sessões de estudo: cria uma sessão, marca como feita e apaga", async ({ page }) => {
  await page.goto("/academico");
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Sessões de estudo" }).click();
  await expect(page).toHaveURL(/\/academico\/sessoes$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sessões de estudo");
  await page.waitForLoadState("networkidle");

  // Dados de exemplo: 2 sessões, 1 feita, 45 + 50 minutos.
  await expect(page.getByText("1 feita de 2 · 95 minutos no total")).toBeVisible();

  await page.getByRole("button", { name: "Nova sessão" }).click();
  // Salvar sem título mostra o erro e não fecha a janela.
  await page.getByRole("button", { name: "Salvar sessão" }).click();
  await expect(page.getByText("Erro: Escreva o título.")).toBeVisible();

  await page.getByLabel("O que você vai estudar").fill("Resolver a lista 4");
  await page.getByLabel("Disciplina (opcional)").fill("Redes");
  await page.getByLabel("Tipo").selectOption({ label: "Exercícios" });
  await page.getByLabel("Duração em minutos").fill("30");
  await page.getByRole("button", { name: "Salvar sessão" }).click();

  await expect(page.getByText("Sessão salva: Resolver a lista 4.")).toBeVisible();
  await expect(page.getByText("1 feita de 3 · 125 minutos no total")).toBeVisible();
  await expect(
    page.getByText(/Redes · Exercícios · 30 minutos · \d{2}\/\d{2}\/\d{4}/),
  ).toBeVisible();

  await page.getByRole("checkbox", { name: "Resolver a lista 4" }).check();
  await expect(page.getByText("2 feitas de 3 · 125 minutos no total")).toBeVisible();

  // Fica salvo no navegador.
  await page.reload();
  await expect(page.getByText("2 feitas de 3 · 125 minutos no total")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Resolver a lista 4" })).toBeChecked();

  await page.getByRole("button", { name: "Apagar a sessão Resolver a lista 4" }).click();
  await page.getByRole("button", { name: "Apagar", exact: true }).click();
  await expect(page.getByText("1 feita de 2 · 95 minutos no total")).toBeVisible();
});

test("Foco: o painel de leitura em voz alta aparece com os 4 botões", async ({ page }) => {
  await page.goto("/foco");
  await page.waitForLoadState("networkidle");

  const panel = page.getByRole("region", { name: "Leitura em voz alta" });
  await expect(panel).toBeVisible();
  for (const name of ["Ler", "Pausar", "Retomar", "Parar"]) {
    await expect(panel.getByRole("button", { name, exact: true })).toBeVisible();
  }
  await expect(panel.getByLabel("Texto para ouvir")).toBeVisible();
  await expect(panel.getByLabel("Voz")).toBeVisible();
  await expect(panel.getByText("Leitura parada.")).toBeVisible();

  // Sem texto, "Ler" mostra o erro e não começa nenhum som.
  await panel.getByRole("button", { name: "Ler", exact: true }).click();
  await expect(
    panel.getByText("Erro: escreva ou cole um texto antes de clicar em Ler."),
  ).toBeVisible();
  await expect(panel.getByText("Leitura parada.")).toBeVisible();

  // A velocidade vai de 0,75x a 2x e o valor aparece escrito.
  const speed = panel.getByLabel(/Velocidade/);
  await expect(speed).toHaveAttribute("min", "0.75");
  await expect(speed).toHaveAttribute("max", "2");
  await speed.fill("1.5");
  await expect(panel.getByText("1,5x", { exact: true })).toBeVisible();

  // O cronômetro continua na tela, sem mudança.
  await expect(page.getByRole("button", { name: "Começar", exact: true })).toBeVisible();
});
