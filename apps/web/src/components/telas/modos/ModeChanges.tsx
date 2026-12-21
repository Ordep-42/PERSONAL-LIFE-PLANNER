import type { ModeChange } from "@/lib/display-catalog";

type ModeChangesProps = {
  modeName: string;
  changes: readonly ModeChange[];
  tip: string;
};

/** Lista "O que muda no modo X": cores, tela, sons, avisos e movimento. */
export function ModeChanges({ modeName, changes, tip }: ModeChangesProps) {
  return (
    <section
      aria-label="O que muda neste modo"
      className="border-line bg-surface flex min-w-0 flex-[2_1_320px] flex-col gap-3.5 rounded-[18px] border px-5 py-6 md:px-7"
    >
      <h2 className="text-[20px] font-semibold">O que muda no modo {modeName}</h2>
      <dl className="m-0 flex flex-col gap-3.5">
        {changes.map((change) => (
          <div key={change.topic} className="flex gap-3 text-[15px] leading-normal">
            <dt className="w-[110px] shrink-0 font-semibold">{change.topic}</dt>
            <dd className="text-muted m-0">{change.text}</dd>
          </div>
        ))}
      </dl>
      <p className="bg-bg text-muted mt-1.5 rounded-xl p-3.5 text-[14px] leading-normal">{tip}</p>
    </section>
  );
}
