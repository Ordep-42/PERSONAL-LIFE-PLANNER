"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Card } from "@/components/ui";

const inputClass =
  "border-border bg-surface text-ink placeholder:text-muted min-h-11 w-full rounded-xl border px-3.5 text-base";

/**
 * Tela "Entrar" (DESIGN.md 5.15). Na Fase 1 é só a tela: o botão leva para /hoje.
 * O login de verdade (Auth.js, cadastro por convite) entra na Fase 2.
 */
export function LoginScreen() {
  const router = useRouter();
  const [inviteNotice, setInviteNotice] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push("/hoje");
  }

  return (
    <main id="conteudo" className="flex min-h-dvh items-center justify-center px-4 py-10">
      <Card padding="none" className="flex w-full max-w-[400px] flex-col gap-6 p-8">
        <div className="flex flex-col items-start gap-3">
          <div
            aria-hidden="true"
            className="bg-accent text-on-accent flex size-14 items-center justify-center rounded-2xl"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">
            Personal Life Planner
          </h1>
          <p className="text-muted text-[15px]">Entre com o e-mail e a senha do seu convite.</p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="entrar-email" className="text-[14px] font-semibold">
              E-mail
            </label>
            <input
              id="entrar-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="entrar-senha" className="text-[14px] font-semibold">
              Senha
            </label>
            <input
              id="entrar-senha"
              name="senha"
              type="password"
              autoComplete="current-password"
              className={inputClass}
            />
          </div>
          <Button type="submit" className="mt-1 w-full">
            Entrar
          </Button>
        </form>

        <div className="flex flex-col items-start gap-1">
          <button
            type="button"
            onClick={() => setInviteNotice(true)}
            className="text-ink min-h-11 bg-transparent text-[15px] underline underline-offset-4"
          >
            Tenho um convite
          </button>
          <p role="status" className="text-muted text-[14px]">
            {inviteNotice ? "O cadastro por convite entra na Fase 2." : ""}
          </p>
          <p className="text-muted text-[13px]">
            Nesta fase não existe login de verdade: o botão Entrar abre a tela Hoje.
          </p>
        </div>
      </Card>
    </main>
  );
}
