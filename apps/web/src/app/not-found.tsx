import type { Metadata } from "next";
import { ButtonLink, Card } from "@/components/ui";

export const metadata: Metadata = { title: "Página não encontrada" };

/** Aparece quando o endereço não existe (ex.: um material que não está na biblioteca). */
export default function NotFound() {
  return (
    <main id="conteudo" className="flex min-h-dvh items-center justify-center px-4 py-10">
      <Card padding="none" className="flex w-full max-w-[440px] flex-col items-start gap-4 p-8">
        <p className="label-mono">Erro 404</p>
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">
          Página não encontrada
        </h1>
        <p className="text-ink-2 text-base">
          Este endereço não existe no Planner. Nada foi apagado e nada mudou de lugar.
        </p>
        <ButtonLink href="/hoje">Ir para Hoje</ButtonLink>
      </Card>
    </main>
  );
}
