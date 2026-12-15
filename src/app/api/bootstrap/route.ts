import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/db/seed";
import { getSessionUser } from "@/lib/auth";
import { getPortalDataForUser } from "@/lib/db/queries";

export async function GET() {
  try {
    await ensureSeeded();
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ user: null });
    }
    const data = await getPortalDataForUser(sessionUser);
    return NextResponse.json(data);
  } catch (err) {
    console.error("[GET /api/bootstrap]", err);
    return NextResponse.json(
      { error: "Gagal memuat data dari Supabase." },
      { status: 500 }
    );
  }
}
