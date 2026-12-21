import { expect, test } from "@playwright/test";
import { ROTAS } from "./rotas";

/**
 * Para cada tela, em cada tamanho (celular 390px, tablet 768px e computador 1440px):
 * 1. a tela abre e o título aparece;
 * 2. nada vaza para os lados (sem rolagem horizontal);
 * 3. regras básicas de acessibilidade valem (um h1, botões e links com nome, campos com rótulo);
 * 4. o navegador não registra nenhum erro.
 */
for (const rota of ROTAS) {
  test(`${rota.path} abre, cabe na tela e é acessível`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    await page.goto(rota.path);

    // 1. Título da aba e título principal.
    await expect(page).toHaveTitle(rota.tabTitle);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(heading).toContainText(rota.heading);

    // Espera as fontes e o que carrega depois (ex.: o PDF) antes de medir.
    await page.waitForLoadState("networkidle");

    // 2. Sem rolagem horizontal.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, "a página não pode ser mais larga que a tela").toBeLessThanOrEqual(0);

    // 3. Acessibilidade básica.
    const problems = await page.evaluate(() => {
      const found: string[] = [];
      const visible = (el: Element) => {
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0;
      };
      const nameOf = (el: Element): string => {
        const labelledBy = el.getAttribute("aria-labelledby");
        const fromIds = labelledBy
          ? labelledBy
              .split(" ")
              .map((id) => document.getElementById(id)?.textContent ?? "")
              .join(" ")
          : "";
        return (
          el.getAttribute("aria-label") ||
          fromIds ||
          el.textContent ||
          el.getAttribute("title") ||
          ""
        ).trim();
      };

      // Botões e links precisam de um nome que o leitor de tela consiga ler.
      for (const el of document.querySelectorAll("button, a[href], [role=button], [role=radio]")) {
        if (visible(el) && nameOf(el) === "") found.push(`sem nome: ${el.outerHTML.slice(0, 120)}`);
      }

      // Campos de formulário precisam de rótulo.
      for (const el of document.querySelectorAll("input, select, textarea")) {
        if (!visible(el) || el.getAttribute("type") === "hidden") continue;
        const id = el.getAttribute("id");
        const hasLabel =
          (id !== null && document.querySelector(`label[for="${CSS.escape(id)}"]`) !== null) ||
          el.closest("label") !== null ||
          el.hasAttribute("aria-label") ||
          el.hasAttribute("aria-labelledby");
        if (!hasLabel) found.push(`campo sem rótulo: ${el.outerHTML.slice(0, 120)}`);
      }

      // Nada de clique em <div> ou <span> (regra do CLAUDE.md, seção 8).
      for (const el of document.querySelectorAll("div[onclick], span[onclick]")) {
        found.push(`onclick em elemento que não é botão: ${el.outerHTML.slice(0, 120)}`);
      }

      // Alvos de toque: botões e links de ação com no mínimo 44px de altura
      // (o próprio elemento ou a área invisível ao redor dele, feita com ::before).
      for (const el of document.querySelectorAll("button, [role=radio]")) {
        if (!visible(el)) continue;
        const rect = el.getBoundingClientRect();
        const before = window.getComputedStyle(el, "::before");
        // Altura da área de toque: a do próprio botão ou a da área invisível (::before), a maior.
        const touchHeight =
          before.content !== "none"
            ? Math.max(rect.height, parseFloat(before.height) || 0)
            : rect.height;
        // Opções dentro de um grupo em pílula somam o espaço interno do grupo (4px em cima e embaixo).
        const inGroup = el.parentElement?.getAttribute("role") === "radiogroup" ? 8 : 0;
        if (touchHeight + inGroup < 43.5) {
          found.push(`alvo de toque com ${Math.round(rect.height)}px: ${nameOf(el).slice(0, 40)}`);
        }
      }
      return found;
    });
    expect(problems, problems.join("\n")).toEqual([]);

    // 4. Sem erros no navegador.
    expect(errors, errors.join("\n")).toEqual([]);
  });
}
