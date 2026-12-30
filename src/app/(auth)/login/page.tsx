import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Entrar — Personal Life Planner",
};

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-lg font-black text-primary-foreground">
            p.
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Personal Life Planner
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Entre para acessar seu planejador.
            </p>
          </div>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
