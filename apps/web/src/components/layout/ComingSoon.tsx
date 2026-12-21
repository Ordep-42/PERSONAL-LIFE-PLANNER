import { PageHeader } from "@/components/ui";
import { PageShell } from "./PageShell";

type ComingSoonProps = { eyebrow: string; title: string };

/** Tela provisória: só o cabeçalho, para a navegação já funcionar. */
export function ComingSoon({ eyebrow, title }: ComingSoonProps) {
  return (
    <PageShell>
      <PageHeader eyebrow={eyebrow} title={title} description="Esta tela está sendo construída." />
    </PageShell>
  );
}
