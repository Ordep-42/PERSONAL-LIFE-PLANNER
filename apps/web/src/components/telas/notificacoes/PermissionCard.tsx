"use client";

import { useState } from "react";
import { Button, Card, StatusNotice } from "@/components/ui";

/**
 * Cartão que pede a permissão de notificações do navegador.
 * A pergunta do navegador só aparece quando a pessoa clica no botão (nunca sozinha).
 */
export function PermissionCard() {
  const [message, setMessage] = useState("");

  async function ask() {
    if (!("Notification" in window)) {
      setMessage("Este navegador não tem notificações.");
      return;
    }
    if (Notification.permission === "denied") {
      setMessage(
        "As notificações estão bloqueadas para este site. Para liberar, abra as configurações do site no navegador.",
      );
      return;
    }
    const permission = await Notification.requestPermission();
    setMessage(
      permission === "granted"
        ? "Permissão concedida. O Planner vai avisar quando um lembrete vencer."
        : "Permissão não concedida. Os lembretes continuam aparecendo só nesta tela.",
    );
  }

  return (
    <Card as="section" aria-label="Notificações do navegador" size="sm" padding="sm">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="min-w-0 flex-[1_1_320px]">
          <h2 className="text-[17px] font-semibold">Notificações do navegador</h2>
          <p className="text-ink-2 mt-1 text-[14px] leading-normal">
            As notificações só aparecem com o Planner aberto. Aviso com o app fechado precisa do
            servidor, que entra na Fase 2. Os avisos não tocam som.
          </p>
        </div>
        <Button variant="secondary" onClick={() => void ask()}>
          Permitir notificações do navegador
        </Button>
      </div>
      <StatusNotice message={message} className={message ? "mt-3" : undefined} />
    </Card>
  );
}
