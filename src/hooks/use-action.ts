"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import type { ActionResult } from "@/modules/planner/schema";

export function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run<T>(
    action: () => Promise<ActionResult<T>>,
    options?: { success?: string; onSuccess?: (data: T) => void },
  ) {
    return new Promise<boolean>((resolve) => {
      startTransition(async () => {
        try {
          const result = await action();
          if (!result.ok) {
            toast.error(result.error);
            resolve(false);
            return;
          }
          if (options?.success) {
            toast.success(options.success);
          }
          options?.onSuccess?.(result.data);
          router.refresh();
          resolve(true);
        } catch {
          toast.error("Não foi possível concluir a ação.");
          router.refresh();
          resolve(false);
        }
      });
    });
  }

  return { run, pending };
}
