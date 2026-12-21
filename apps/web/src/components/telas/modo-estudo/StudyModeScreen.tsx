import { BlockQuiz } from "./BlockQuiz";
import { StudyAssistant } from "./StudyAssistant";
import { StudyMaterial } from "./StudyMaterial";
import { StudyModeHeader } from "./StudyModeHeader";

/**
 * Tela Modo estudo (DESIGN.md 5.10; protótipo ModoEstudo.dc.html).
 * Tela cheia, sem o menu lateral: só o material e o assistente.
 */
export function StudyModeScreen() {
  return (
    <div className="bg-bg flex min-h-dvh flex-col">
      <StudyModeHeader />
      <main
        id="conteudo"
        className="flex flex-1 flex-wrap items-start gap-6 px-4 py-6 md:px-10 md:py-7"
      >
        <StudyMaterial />
        <section
          aria-label="Assistente de estudo"
          className="flex min-w-0 flex-[2_1_360px] flex-col gap-4"
        >
          <StudyAssistant />
          <BlockQuiz />
        </section>
      </main>
    </div>
  );
}
