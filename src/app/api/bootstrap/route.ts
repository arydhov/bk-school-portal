import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/db/seed";
import { getSessionUser } from "@/lib/auth";
import { getPortalDataForUser } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
};

export async function GET() {
  try {
    await ensureSeeded();
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ user: null }, { headers: NO_STORE_HEADERS });
    }
    const data = await getPortalDataForUser(sessionUser);
    return NextResponse.json(data, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[GET /api/bootstrap]", err);
    return NextResponse.json(
      { error: "Gagal memuat data dari Supabase." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
