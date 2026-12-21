"use client";

import { useEffect } from "react";
import { MODE_MOTION } from "@/lib/display-modes";
import { useDisplayStore } from "@/lib/store/display";
import { rehydrateAllStores } from "@/lib/store/persist";

/**
 * Componente sem tela. Faz duas coisas:
 * 1. carrega do localStorage tudo que os stores salvaram;
 * 2. copia o modo de tela e a paleta para o <html> (data-mode, data-palette, data-motion),
 *    que é o que o tokens.css usa para trocar as cores do app inteiro.
 */
export function StoreHydration() {
  const mode = useDisplayStore((s) => s.mode);
  const palette = useDisplayStore((s) => s.palette);

  useEffect(() => {
    rehydrateAllStores();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    root.dataset.palette = palette;
    root.dataset.motion = MODE_MOTION[mode] === "nenhum" ? "none" : "on";
  }, [mode, palette]);

  return null;
}
