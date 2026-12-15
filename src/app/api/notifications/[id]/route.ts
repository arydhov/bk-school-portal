import { NextResponse } from "next/server";
import { sbUpdate } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await sbUpdate("notifications", `id=eq.${encodeURIComponent(id)}`, {
      is_read: true,
      read_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[PATCH /api/notifications/[id]]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui notifikasi." },
      { status: 500 }
    );
  }
}
