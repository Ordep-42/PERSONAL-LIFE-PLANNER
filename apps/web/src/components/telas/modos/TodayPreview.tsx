import { ProgressBar } from "@/components/ui";
import { PREVIEW_ITEMS, type ModePreview } from "@/lib/display-catalog";

/**
 * Prévia da tela Hoje no modo escolhido.
 * As cores vêm dos tokens (bg-surface, text-muted...). Como escolher um modo já troca os
 * tokens do app inteiro, a prévia muda na mesma hora, sem código extra.
 * Os "botões" aqui são só desenho (não fazem nada), por isso são <span> e não <button>.
 */
export function TodayPreview({ preview }: { preview: ModePreview }) {
  return (
    <section
      aria-label="Prévia da tela Hoje"
      className="border-line bg-surface flex min-w-0 flex-[3_1_480px] flex-col gap-[18px] rounded-[18px] border"
      style={{ padding: `clamp(20px, 5vw, ${preview.padding}px)` }}
    >
      <div className="text-accent font-mono text-[14px] font-semibold tracking-[.04em] uppercase">
        {preview.label}
      </div>
      <h2 className="leading-tight font-semibold" style={{ fontSize: preview.titleSize }}>
        {preview.title}
      </h2>
      <p className="text-muted leading-[1.55]" style={{ fontSize: preview.bodySize }}>
        {preview.step}
      </p>

      {preview.showTimer ? (
        <div className="flex items-center gap-[18px]">
          <div className="text-[60px] leading-none font-light tracking-[-0.04em] tabular-nums">
            18:42
          </div>
          <ProgressBar
            value={25}
            label="Progresso do bloco de exemplo"
            height={12}
            tone="hi"
            className="flex-1"
          />
        </div>
      ) : null}

      {preview.showList ? (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {PREVIEW_ITEMS.map((item, index) => (
            <li
              key={item.title}
              className="bg-bg flex items-center gap-3 rounded-[10px] px-3.5 py-3 text-base"
            >
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-[3px]"
                style={{ background: preview.dotColors[index] }}
              />
              <span className="flex-1">{item.title}</span>
              <span className="text-muted text-[14px]">{item.minutes}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-wrap gap-2.5">
        <span className="bg-cta text-on-cta inline-flex min-h-12 items-center justify-center rounded-full px-5 text-base font-semibold">
          {preview.cta}
        </span>
        {preview.secondaryCta ? (
          <span className="border-line text-ink inline-flex min-h-12 items-center justify-center rounded-full border bg-transparent px-5 text-base">
            {preview.secondaryCta}
          </span>
        ) : null}
      </div>
    </section>
  );
}
