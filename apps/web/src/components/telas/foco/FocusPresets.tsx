"use client";

import { FOCUS_PRESET_MINUTES } from "@planner/shared/mocks/focus";

type FocusPresetsProps = {
  /** Duração escolhida, em segundos. */
  totalSeconds: number;
  onPick: (minutes: number) => void;
};

/**
 * Escolha da duração: 15, 25 ou 45 min.
 * São botões de rádio de verdade (escondidos só na aparência), então o teclado já funciona:
 * Tab entra no grupo e as setas trocam a opção.
 */
export function FocusPresets({ totalSeconds, onPick }: FocusPresetsProps) {
  return (
    <fieldset className="m-0 flex justify-center gap-2 border-0 p-0">
      <legend className="visually-hidden">Duração do foco</legend>
      {FOCUS_PRESET_MINUTES.map((minutes) => {
        const checked = totalSeconds === minutes * 60;
        return (
          <label
            key={minutes}
            className={`flex min-h-11 min-w-[76px] cursor-pointer items-center justify-center rounded-full border px-3 text-[15px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white ${
              checked
                ? "border-transparent bg-[#EDEDED] font-semibold text-[#141414]"
                : "border-[#4A4A4A] bg-transparent text-[#EDEDED]"
            }`}
          >
            <input
              type="radio"
              name="duracao-do-foco"
              value={minutes}
              checked={checked}
              onChange={() => onPick(minutes)}
              className="visually-hidden"
            />
            {minutes} min
          </label>
        );
      })}
    </fieldset>
  );
}
