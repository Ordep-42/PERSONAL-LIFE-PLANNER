import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUserId } from "@/modules/auth/session";

import type { ActionResult } from "./schema";

export async function withUser<T>(
  operation: (userId: string) => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    const userId = await requireUserId();
    const data = await operation(userId);
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        ok: false,
        error: error.issues[0]?.message ?? "Dados inválidos.",
      };
    }
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Não foi possível salvar a alteração.",
    };
  }
}
