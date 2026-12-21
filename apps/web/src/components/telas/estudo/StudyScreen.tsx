import { Suspense } from "react";
import { studyNote } from "@planner/shared/mocks/study";
import { PageShell } from "@/components/layout/PageShell";
import { Card } from "@/components/ui";
import { AskSources } from "./AskSources";
import { AudioSummaryCard } from "./AudioSummaryCard";
import { NoteEditor } from "./NoteEditor";
import { NotebooksSection } from "./NotebooksSection";
import { SourcesPanel } from "./SourcesPanel";
import { StaticNote } from "./StaticNote";

/**
 * Tela Estudo e notas (DESIGN.md 5.9; protótipo Estudo.dc.html).
 * Três colunas: fontes, documento e assistente. Em telas estreitas elas se empilham.
 * Embaixo fica a seção "Cadernos": notas de texto simples criadas pela pessoa.
 */
export function StudyScreen() {
  return (
    <PageShell>
      {/* O título da página existe para leitores de tela; na tela, o destaque é o documento. */}
      <h1 className="visually-hidden">Estudo e notas</h1>
      <div className="flex flex-wrap items-start gap-5">
        <SourcesPanel />

        <Card
          as="section"
          aria-label="Documento"
          size="sm"
          padding="none"
          className="flex min-w-0 flex-[3_1_420px] flex-col gap-4 px-5 py-6 md:px-8 md:py-7"
        >
          <div className="text-muted flex flex-wrap items-center gap-2 text-[14px]">
            <span>{studyNote.folderPath.join(" / ")} /</span>
            <strong className="text-ink">{studyNote.title}</strong>
            <span className="ml-auto">{studyNote.savedText}</span>
          </div>
          {/*
            O editor (Tiptap) gera números aleatórios por dentro quando liga. O Next.js 16 exige
            um <Suspense> em volta de componentes assim: enquanto o editor não liga no navegador,
            a pessoa vê o mesmo texto, só que parado (StaticNote).
          */}
          <Suspense fallback={<StaticNote content={studyNote.content} />}>
            <NoteEditor note={studyNote} />
          </Suspense>
        </Card>

        <section
          aria-label="Assistente de estudo"
          className="flex min-w-0 flex-[2_1_320px] flex-col gap-4"
        >
          <AudioSummaryCard />
          <AskSources />
        </section>
      </div>

      <NotebooksSection />
    </PageShell>
  );
}
