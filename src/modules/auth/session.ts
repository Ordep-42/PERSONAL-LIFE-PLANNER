import "server-only";

import { auth } from "@/auth";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
};

export async function requireUser(): Promise<CurrentUser> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Sessão expirada. Entre novamente.");
  }
  return {
    id: session.user.id,
    name: session.user.name ?? session.user.email ?? "Você",
    email: session.user.email ?? "",
  };
}

export async function requireUserId(): Promise<string> {
  return (await requireUser()).id;
}
