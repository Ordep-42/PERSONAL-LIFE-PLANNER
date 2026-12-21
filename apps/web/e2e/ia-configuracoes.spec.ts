import { readFile, writeFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

/**
 * Telas que vieram do app do grupo: Central de IA, Assistente local,
 * Configurações e Conta e sincronização.
 */

/** Endereço falso da API, no próprio app, para o teste não depender de rede nem de CORS. */
const FAKE_API = "http://localhost:3000/api-de-teste/v1";

type SavedState = { state: { tasks: { title: string }[]; integration: { aiBaseUrl: string } } };

/** Lê o que o app salvou no localStorage. */
async function savedWorkspace(page: Page): Promise<SavedState | null> {
  return page.evaluate(() => {
    const raw = localStorage.getItem("planner:dados");
    return raw ? (JSON.parse(raw) as SavedState) : null;
  });
}

/** Ids dos arquivos guardados no IndexedDB do app. */
async function storedFileIds(page: Page): Promise<string[]> {
  return page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const request = indexedDB.open("planner-arquivos", 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore("arquivos", { keyPath: "id" });
        };
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const database = request.result;
          const all = database
            .transaction("arquivos", "readonly")
            .objectStore("arquivos")
            .getAllKeys();
          all.onsuccess = () => {
            database.close();
            resolve(all.result.map(String));
          };
          all.onerror = () => reject(all.error);
        };
      }),
  );
}

/** Guarda um arquivo de texto no IndexedDB do app, como a Biblioteca faz. */
async function storeTextFile(page: Page, id: string, text: string): Promise<void> {
  await page.evaluate(
    ({ id, text }) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("planner-arquivos", 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore("arquivos", { keyPath: "id" });
        };
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const database = request.result;
          const transaction = database.transaction("arquivos", "readwrite");
          transaction
            .objectStore("arquivos")
            .put({ id, blob: new Blob([text], { type: "text/plain" }) });
          transaction.oncomplete = () => {
            database.close();
            resolve();
          };
          transaction.onerror = () => reject(transaction.error);
        };
      }),
    { id, text },
  );
}

test.describe("Assistente local", () => {
  test("responde com os dados do navegador, sem chamar a rede", async ({ page }) => {
    const apiCalls: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("chat/completions")) apiCalls.push(request.url());
    });

    await page.goto("/central-de-ia/assistente");
    const log = page.getByRole("log");
    await expect(log).toContainText("Pergunte sobre tarefas pendentes");

    await page.getByLabel("Sua pergunta").fill("Quais tarefas estão pendentes?");
    await page.getByRole("button", { name: "Perguntar" }).click();

    await expect(log).toContainText("Quais tarefas estão pendentes?");
    await expect(log).toContainText("Você tem 4 tarefas pendentes");
    await expect(log).toContainText(
      "Enviar o capítulo 2 para a orientadora (prioridade alta, 21/12)",
    );
    await expect(page.getByLabel("Sua pergunta")).toHaveValue("");

    // Assunto desconhecido: explica o que sabe responder.
    await page.getByLabel("Sua pergunta").fill("Qual é a capital da França?");
    await page.getByLabel("Sua pergunta").press("Enter");
    await expect(log).toContainText("Eu respondo consultas sobre os dados deste navegador");

    expect(apiCalls).toEqual([]);
  });

  test("as abas levam de uma tela para a outra", async ({ page }) => {
    await page.goto("/central-de-ia");
    const tabs = page.getByRole("navigation", { name: "Partes da Central de IA" });
    await expect(tabs.getByRole("link", { name: "Central de IA" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await tabs.getByRole("link", { name: "Assistente local" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Assistente local");
  });
});

test.describe("Central de IA", () => {
  test("sem configuração, avisa e não envia nada", async ({ page }) => {
    const apiCalls: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("chat/completions")) apiCalls.push(request.url());
    });

    await page.goto("/central-de-ia");
    await expect(page.getByText("Não configurado")).toHaveCount(2);

    // Sem pergunta: erro no campo.
    await page.getByRole("button", { name: "Enviar para a IA" }).click();
    await expect(page.getByText("Erro: Escreva a pergunta antes de enviar.")).toBeVisible();

    await page.getByLabel("Pergunta").fill("Oi");
    await page.getByRole("button", { name: "Enviar para a IA" }).click();
    await expect(
      page.getByText(
        "Falta configurar o endereço da API e o modelo em Conta e sincronização. Nenhuma resposta foi simulada.",
      ),
    ).toBeVisible();
    expect(apiCalls).toEqual([]);
  });

  test("com endereço e modelo, envia; o cabeçalho Authorization só vai quando há chave", async ({
    page,
  }) => {
    const seen: { authorization: string | undefined; body: unknown }[] = [];
    await page.route("**/chat/completions", async (route) => {
      const request = route.request();
      seen.push({
        authorization: request.headers()["authorization"],
        body: request.postDataJSON(),
      });
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          choices: [{ message: { content: "Resposta simulada pelo teste." } }],
        }),
      });
    });

    // Configura o provedor em Conta e sincronização.
    await page.goto("/configuracoes/conta");
    await page.getByLabel("Endereço base da API").fill("localhost sem http");
    await expect(
      page.getByText("Erro: O endereço precisa começar com http:// ou https://."),
    ).toBeVisible();
    await page.getByLabel("Endereço base da API").fill(`${FAKE_API}/`);
    await expect(page.getByText("Erro: O endereço precisa começar")).toHaveCount(0);
    await page.getByLabel("Modelo").fill("modelo-de-teste");
    await expect
      .poll(async () => (await savedWorkspace(page))?.state.integration.aiBaseUrl)
      .toBe(`${FAKE_API}/`);

    // Vai para a Central de IA pelo link do texto.
    await page.getByRole("link", { name: "Central de IA", exact: true }).last().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Central de IA");
    await expect(page.getByText("modelo-de-teste")).toBeVisible();

    // 1. Sem chave: sem cabeçalho Authorization.
    await page.getByLabel("Pergunta").fill("Primeira pergunta");
    await page.getByRole("button", { name: "Enviar para a IA" }).click();
    await expect(page.getByText("Resposta simulada pelo teste.")).toBeVisible();
    expect(seen).toHaveLength(1);
    expect(seen[0]?.authorization).toBeUndefined();
    expect(seen[0]?.body).toMatchObject({
      model: "modelo-de-teste",
      messages: [{ role: "system" }, { role: "user", content: "Primeira pergunta" }],
    });

    // 2. Com chave: cabeçalho Bearer.
    await page.getByLabel("Chave da API (opcional)").fill("chave-de-teste-123");
    await page.getByLabel("Pergunta").fill("Segunda pergunta");
    await page.getByRole("button", { name: "Enviar para a IA" }).click();
    await expect.poll(() => seen.length).toBe(2);
    expect(seen[1]?.authorization).toBe("Bearer chave-de-teste-123");
    await expect(page.getByText("Resposta simulada pelo teste.")).toBeVisible();

    // A chave não foi parar no armazenamento do navegador nem no endereço da página.
    const stored = await page.evaluate(() =>
      JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }),
    );
    expect(stored).not.toContain("chave-de-teste-123");
    expect(page.url()).not.toContain("chave-de-teste-123");

    // Depois de recarregar, o endereço e o modelo continuam e a chave some.
    await page.reload();
    await expect(page.getByText("modelo-de-teste")).toBeVisible();
    await expect(page.getByLabel("Chave da API (opcional)")).toHaveValue("");
  });

  test("mostra o erro quando a API responde com falha", async ({ page }) => {
    await page.route("**/chat/completions", (route) =>
      route.fulfill({ status: 500, contentType: "application/json", body: "{}" }),
    );
    await page.goto("/configuracoes/conta");
    await page.getByLabel("Endereço base da API").fill(FAKE_API);
    await page.getByLabel("Modelo").fill("modelo-de-teste");
    await page.goto("/central-de-ia");
    await expect(page.getByText("modelo-de-teste")).toBeVisible();
    await page.getByLabel("Pergunta").fill("Oi");
    await page.getByRole("button", { name: "Enviar para a IA" }).click();
    await expect(page.getByText("A API respondeu com o erro HTTP 500.")).toBeVisible();
  });
});

test.describe("Conta e sincronização", () => {
  test("o interruptor de sincronização liga, desliga e fica salvo", async ({ page }) => {
    await page.goto("/configuracoes/conta");
    const toggle = page.getByRole("switch", {
      name: "Sincronizar quando o servidor estiver pronto",
    });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await page.reload();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await expect(page.getByText("Sincronização com o servidor: não conectada")).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver a tela Entrar" })).toHaveAttribute(
      "href",
      "/entrar",
    );
  });
});

test.describe("Configurações", () => {
  test("exporta o backup, importa de volta e apaga os dados locais", async ({ page }, testInfo) => {
    await page.goto("/configuracoes");
    await expect(page.getByRole("link", { name: "Modos de tela e paletas" })).toHaveAttribute(
      "href",
      "/modos",
    );
    await expect(page.getByText("Conexão:")).toBeVisible();
    await storeTextFile(page, "arquivo-de-teste", "oi");

    // 1. Exportar.
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Exportar backup completo" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(
      /^personal-life-planner-backup-\d{4}-\d{2}-\d{2}\.json$/,
    );
    await expect(page.getByRole("status").filter({ hasText: "Backup exportado" })).toContainText(
      "11 registros e 1 arquivo.",
    );
    const exportedPath = testInfo.outputPath("backup.json");
    await download.saveAs(exportedPath);
    const backup = JSON.parse(await readFile(exportedPath, "utf8")) as {
      format: string;
      version: number;
      data: { tasks: { title: string }[] };
      files: { id: string; type: string; data: string }[];
    };
    expect(backup.format).toBe("personal-life-planner-backup");
    expect(backup.version).toBe(4);
    expect(backup.data.tasks).toHaveLength(5);
    expect(backup.files).toEqual([{ id: "arquivo-de-teste", type: "text/plain", data: "b2k=" }]);

    // 2. Arquivo que não é backup: erro literal e nada muda.
    const wrongPath = testInfo.outputPath("errado.json");
    await writeFile(wrongPath, JSON.stringify({ format: "outro" }));
    await page.getByLabel("Importar backup").setInputFiles(wrongPath);
    await expect(page.getByText("não é um backup deste Planner")).toBeVisible();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);

    // 3. Apagar os dados locais: pede confirmação; "Cancelar" não apaga.
    await page.getByRole("button", { name: "Apagar dados locais" }).click();
    const eraseDialog = page.getByRole("alertdialog", { name: "Apagar os dados locais?" });
    await eraseDialog.getByRole("button", { name: "Cancelar" }).click();
    expect(await storedFileIds(page)).toEqual(["arquivo-de-teste"]);
    await page.getByRole("button", { name: "Apagar dados locais" }).click();
    await eraseDialog.getByRole("button", { name: "Apagar" }).click();
    await expect(page.getByText("Dados locais apagados.")).toBeVisible();
    expect(await storedFileIds(page)).toEqual([]);

    // 4. Importar o backup, com um título trocado para dar para ver a diferença.
    backup.data.tasks[0]!.title = "Tarefa que veio do backup";
    const changedPath = testInfo.outputPath("alterado.json");
    await writeFile(changedPath, JSON.stringify(backup));
    await page.getByLabel("Importar backup").setInputFiles(changedPath);
    const importDialog = page.getByRole("alertdialog", { name: "Importar este backup?" });
    await expect(importDialog).toContainText("11 registros e 1 arquivo");
    // Antes de confirmar, nada mudou.
    expect((await savedWorkspace(page))?.state.tasks[0]?.title ?? "").not.toBe(
      "Tarefa que veio do backup",
    );
    await importDialog.getByRole("button", { name: "Importar e trocar os dados" }).click();
    await expect(page.getByText("Backup importado: 11 registros e 1 arquivo.")).toBeVisible();
    await expect
      .poll(async () => (await savedWorkspace(page))?.state.tasks[0]?.title)
      .toBe("Tarefa que veio do backup");
    expect(await storedFileIds(page)).toEqual(["arquivo-de-teste"]);

    // O assistente local enxerga o dado importado.
    await page.goto("/central-de-ia/assistente");
    await page.getByLabel("Sua pergunta").fill("tarefas");
    await page.getByRole("button", { name: "Perguntar" }).click();
    await expect(page.getByRole("log")).toContainText("Tarefa que veio do backup");

    // 5. Apagar de novo: volta para os dados de exemplo.
    await page.goto("/configuracoes");
    await page.getByRole("button", { name: "Apagar dados locais" }).click();
    await page
      .getByRole("alertdialog", { name: "Apagar os dados locais?" })
      .getByRole("button", { name: "Apagar" })
      .click();
    await expect(page.getByText("Dados locais apagados.")).toBeVisible();
    await expect
      .poll(async () => (await savedWorkspace(page))?.state.tasks[0]?.title)
      .toBe("Enviar o capítulo 2 para a orientadora");
    expect(await storedFileIds(page)).toEqual([]);
  });
});
