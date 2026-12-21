"use client";

import { useSyncExternalStore } from "react";
import { MODE_MOTION } from "@/lib/display-modes";
import { useDisplayStore } from "@/lib/store/display";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

/** No servidor não dá para saber; assumimos "sem movimento", que é a opção mais segura. */
function getServerSnapshot(): boolean {
  return true;
}

/** Retorna `true` se o sistema operacional pede menos movimento. */
export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Retorna `true` quando NÃO devemos animar:
 * - o sistema pede menos movimento (prefers-reduced-motion), ou
 * - o modo de tela atual tem "Movimento: nenhum" (Foco, Sobrecarga, Baixo estímulo).
 */
export function useReducedMotion(): boolean {
  const system = useSystemReducedMotion();
  const mode = useDisplayStore((s) => s.mode);
  return system || MODE_MOTION[mode] === "nenhum";
}
