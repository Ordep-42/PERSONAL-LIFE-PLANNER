"use client";

import { useEffect } from "react";
import { localDateTimeInSaoPaulo, remindersToNotify } from "@/lib/reminders";
import { useWorkspaceStore } from "@/lib/store/workspace";

/** De quanto em quanto tempo o app confere se algum lembrete venceu. */
const CHECK_EVERY_MS = 30_000;

/**
 * Componente sem tela. Enquanto o Planner está aberto, confere a cada 30 segundos se algum
 * lembrete venceu. Se a pessoa permitiu notificações do navegador, mostra um aviso por lembrete,
 * uma vez só (o campo `notified` guarda que o aviso já foi dado). Sem som.
 *
 * Limite: só funciona com o app aberto. Aviso com o app fechado precisa do servidor (Fase 2).
 */
export function ReminderNotifier() {
  useEffect(() => {
    function check() {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      // Espera os dados salvos carregarem: gravar antes disso apagaria o que estava salvo.
      if (!useWorkspaceStore.persist.hasHydrated()) return;
      // Lê o estado direto do store: se este componente existir em dois lugares,
      // o segundo já encontra o lembrete marcado como avisado.
      const { reminders, update } = useWorkspaceStore.getState();
      const due = remindersToNotify(reminders, localDateTimeInSaoPaulo(new Date()));
      for (const reminder of due) {
        update("reminders", reminder.id, { notified: true });
        new Notification("Lembrete do Planner", { body: reminder.title, silent: true });
      }
    }
    check();
    const id = window.setInterval(check, CHECK_EVERY_MS);
    return () => window.clearInterval(id);
  }, []);

  return null;
}
