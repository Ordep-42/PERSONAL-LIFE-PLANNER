import type { ReactNode } from "react";

/** Texto centralizado dentro da "folha" (carregando, erro ou material sem arquivo). */
export function PageMessage({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-8 text-center font-sans text-[15px] leading-normal text-[#3D3D3D]">
      <p className="max-w-[420px]">{children}</p>
    </div>
  );
}
