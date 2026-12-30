import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { uploadFilesForUser } from "@/modules/planner/files";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { ok: false, error: "Não autorizado." },
      { status: 401 },
    );
  }

  try {
    const formData = await request.formData();
    const count = await uploadFilesForUser(session.user.id, formData);
    revalidatePath("/", "layout");
    return Response.json({ ok: true, count });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível enviar os arquivos.",
      },
      { status: 400 },
    );
  }
}
