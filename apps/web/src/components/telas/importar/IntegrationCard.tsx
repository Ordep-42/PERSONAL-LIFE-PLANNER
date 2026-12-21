"use client";

import { useState } from "react";
import {
  integrationKindLabel,
  type Integration,
  type IntegrationKind,
} from "@planner/shared/mocks/integrations";
import { Button, Card, Chip } from "@/components/ui";
import { cn } from "@/lib/cn";

// Os 3 tipos diferem também na claridade do fundo, não só no texto.
const kindClass: Record<IntegrationKind, string> = {
  "vai-e-volta": "bg-chip text-ink",
  "so-importa": "bg-surface text-ink border border-line",
  "por-arquivo": "bg-column text-ink-2",
};

function buttonLabel(app: Integration): string {
  if (app.connectedInExample) return "Conectado · desconectar";
  return app.id === "samsung" ? "Enviar arquivo" : "Conectar";
}

/** Cartão de um app antigo. Na Fase 1 o botão só mostra o aviso: nada conecta. */
export function IntegrationCard({ app }: { app: Integration }) {
  const [noticeVisible, setNoticeVisible] = useState(false);

  return (
    <Card as="article" size="sm" padding="none" className="flex flex-col gap-3 p-[22px]">
      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          className="bg-column text-ink flex size-[42px] shrink-0 items-center justify-center rounded-[10px] text-base font-semibold"
        >
          {app.initials}
        </div>
        <h2 className="min-w-0 flex-1 text-[19px] font-semibold">{app.name}</h2>
        <Chip className={cn(kindClass[app.kind])}>{integrationKindLabel[app.kind]}</Chip>
      </div>
      <p className="text-ink-2 text-[15px] leading-normal">{app.what}</p>
      <p className="text-muted text-[14px] leading-normal">Como: {app.how}</p>
      <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
        <Button
          variant={app.connectedInExample ? "secondary" : "primary"}
          className={app.connectedInExample ? "font-semibold" : undefined}
          onClick={() => setNoticeVisible(true)}
          aria-describedby={noticeVisible ? `aviso-${app.id}` : undefined}
        >
          {buttonLabel(app)}
        </Button>
        {/* role="status": o leitor de tela lê o aviso quando ele aparece. */}
        <p id={`aviso-${app.id}`} role="status" className="text-muted text-[14px]">
          {noticeVisible ? "Disponível na Fase 6. Nesta fase o botão não conecta nada." : ""}
        </p>
      </div>
    </Card>
  );
}
