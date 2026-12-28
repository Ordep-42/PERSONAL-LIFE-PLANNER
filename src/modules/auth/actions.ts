"use server";

import { AuthError } from "next-auth";
import { cookies } from "next/headers";

import { signIn, signOut } from "@/auth";
import { APPEARANCE_COOKIE } from "@/modules/core/appearance";

import { type LoginInput, loginSchema } from "./schema";

export type LoginResult = { error: string } | undefined;

export async function loginAction(input: LoginInput): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email.trim().toLowerCase(),
      password: parsed.data.password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "E-mail ou senha inválidos." };
    }
    throw error;
  }

  return undefined;
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(APPEARANCE_COOKIE, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
  });
  await signOut({ redirectTo: "/login" });
}
