"use client";

import { useEffect } from "react";
import { applyDisplayChoice } from "@/lib/display-apply";
import { useDisplayStore } from "@/lib/store/display";
import { rehydrateAllStores } from "@/lib/store/persist";
// Importar o store aqui faz ele se registrar ANTES de rehydrateAllStores() rodar.
// Sem esta linha, o código da tela podia chegar depois e os dados salvos não eram carregados.
import "@/lib/store/workspace";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Componente sem tela. Faz duas coisas:
 * 1. carrega do localStorage tudo que os stores salvaram;
 * 2. copia a aparência escolhida para o <html> (modo, paleta, tema, densidade, fonte e tamanho),
 *    que é o que o tokens.css usa para trocar as cores do app inteiro.
 */
export function StoreHydration() {
  const mode = useDisplayStore((s) => s.mode);
  const palette = useDisplayStore((s) => s.palette);
  const scheme = useDisplayStore((s) => s.scheme);
  const customPrimary = useDisplayStore((s) => s.customPrimary);
  const customPale = useDisplayStore((s) => s.customPale);
  const textScale = useDisplayStore((s) => s.textScale);
  const density = useDisplayStore((s) => s.density);
  const font = useDisplayStore((s) => s.font);

  useEffect(() => {
    rehydrateAllStores();
  }, []);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const apply = () =>
      applyDisplayChoice(
        document.documentElement,
        { mode, palette, scheme, customPrimary, customPale, textScale, density, font },
        media.matches,
      );
    apply();
    // No tema Automático, acompanha quando o sistema troca entre claro e escuro.
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [mode, palette, scheme, customPrimary, customPale, textScale, density, font]);

  return null;
}
