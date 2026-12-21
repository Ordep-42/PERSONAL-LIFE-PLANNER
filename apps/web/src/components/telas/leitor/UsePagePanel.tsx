"use client";

import { useState } from "react";
import { StatusNotice } from "@/components/telas/biblioteca/StatusNotice";
import { Button, ButtonLink, Card, Label } from "@/components/ui";

type UsePagePanelProps = {
  /** Nome curto da disciplina do material, quando houver. Ex.: "Redes". */
  tutorName?: string;
};

/**
 * "Usar esta página": atalhos para o tutor, flashcards e leitura em voz alta.
 * O primeiro é um link de verdade para a tela Acadêmico; os outros dois dependem
 * da IA e da voz, que entram na Fase 5, então só mostram um aviso.
 */
export function UsePagePanel({ tutorName }: UsePagePanelProps) {
  const [notice, setNotice] = useState("");
  const phaseNotice = "Flashcards e leitura em voz alta entram na Fase 5.";

  return (
    <Card
      as="section"
      aria-label="Usar esta página"
      padding="none"
      className="flex flex-col gap-2.5 px-[22px] py-5"
    >
      <Label as="h2">Usar esta página</Label>
      <ButtonLink href="/academico" size="sm">
        {tutorName ? `Perguntar ao tutor de ${tutorName}` : "Perguntar ao tutor"}
      </ButtonLink>
      <Button variant="secondary" size="sm" onClick={() => setNotice(phaseNotice)}>
        Virar 3 flashcards
      </Button>
      <Button variant="secondary" size="sm" onClick={() => setNotice(phaseNotice)}>
        Ouvir a página
      </Button>
      <StatusNotice message={notice} />
    </Card>
  );
}
