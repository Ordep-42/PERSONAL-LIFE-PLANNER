import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { buildBackup } from "@/modules/planner/backup";
import { importBackupForUser } from "@/modules/planner/import";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Não autorizado.", { status: 401 });
  }

  const payload = await buildBackup(session.user.id);
  const date = new Date().toISOString().slice(0, 10);

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="personal-life-planner-backup-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { ok: false, error: "Não autorizado." },
      { status: 401 },
    );
  }

  try {
    const payload: unknown = await request.json();
    await importBackupForUser(session.user.id, payload);
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível importar o backup.",
      },
      { status: 400 },
    );
  }
}
