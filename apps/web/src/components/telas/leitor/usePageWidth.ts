"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Mede a largura de um elemento e avisa quando ela muda (ex.: ao girar o celular).
 * Usamos a largura em pixels para desenhar o PDF e as anotações no tamanho certo.
 *
 * Como usar: `const { ref, width } = usePageWidth();` e depois `<div ref={ref}>`.
 */
export function usePageWidth(): { ref: (element: HTMLElement | null) => void; width: number } {
  const [width, setWidth] = useState(0);
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((element: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!element) return;
    const next = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(Math.round(entry.contentRect.width));
    });
    next.observe(element);
    observer.current = next;
  }, []);

  return { ref, width };
}
