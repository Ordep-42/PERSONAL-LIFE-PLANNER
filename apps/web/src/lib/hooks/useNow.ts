"use client";

import { useEffect, useState } from "react";

/**
 * Retorna a data e hora atuais, ou `null` enquanto a página ainda não apareceu no navegador.
 *
 * Por que `null` no começo: o Next.js 16 monta o HTML antes, no servidor, e lá "agora" seria
 * a hora do servidor, não a do usuário. Então só lemos o relógio depois que a tela carrega.
 * Regra do projeto: nunca chame `new Date()` ou `Date.now()` direto no corpo de um componente.
 *
 * @param intervalMs de quanto em quanto tempo atualizar (padrão: 30 segundos).
 */
export function useNow(intervalMs = 30_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}
