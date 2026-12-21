"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { DEFAULT_NOTE_FONT_SIZE } from "@/lib/annotations";

type NoteInputProps = {
  /** Posição da nota, em fração da página (0 a 1). */
  x: number;
  y: number;
  /** Largura da página em pixels (para a letra ter o mesmo tamanho da nota salva). */
  pageWidth: number;
  /** Cor do texto. */
  color: string;
  onSave: (text: string) => void;
  onCancel: () => void;
};

/**
 * Caixa de escrever uma nota, colocada em cima da página no ponto escolhido.
 * Enter salva, Esc cancela. Sair do campo com texto também salva.
 */
export function NoteInput({ x, y, pageWidth, color, onSave, onCancel }: NoteInputProps) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  // Evita salvar duas vezes (Enter e depois a saída do campo).
  const done = useRef(false);

  // Coloca o foco na caixa assim que ela aparece, para a pessoa já poder digitar.
  useEffect(() => {
    ref.current?.focus();
  }, []);

  function finish(save: boolean) {
    if (done.current) return;
    done.current = true;
    const value = text.trim();
    if (save && value) onSave(value);
    else onCancel();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      finish(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      // Não deixa o Esc chegar ao menu lateral (que recolhe com Esc).
      event.stopPropagation();
      finish(false);
    }
  }

  const fontPx = Math.max(16, DEFAULT_NOTE_FONT_SIZE * pageWidth);

  return (
    <input
      ref={ref}
      type="text"
      aria-label="Texto da nota. Enter salva, Esc cancela."
      value={text}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={onKeyDown}
      onBlur={() => finish(true)}
      placeholder="Escreva a nota"
      className="font-hand absolute rounded-md border border-dashed border-[#8C8C8C] bg-white/90 px-1.5 leading-tight font-medium placeholder:text-[#8C8C8C]"
      style={{
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: "min(38%, 260px)",
        minWidth: 140,
        fontSize: fontPx,
        color,
      }}
    />
  );
}
