"use server";

import { db } from "@/db";
import { folders, integrationSettings, preferences } from "@/db/schema";
import { DEFAULT_FOLDERS } from "@/modules/core/defaults";

import { clearUserData } from "./import";
import type { ActionResult } from "./schema";
import { withUser } from "./with-user";

export async function resetUserDataAction(): Promise<ActionResult> {
  return withUser(async (userId) => {
    await db.transaction(async (tx) => {
      await clearUserData(tx, userId);
      await tx.insert(preferences).values({ userId });
      await tx.insert(integrationSettings).values({ userId });
      await tx.insert(folders).values(
        DEFAULT_FOLDERS.map((name) => ({
          userId,
          name,
        })),
      );
    });
  });
}
