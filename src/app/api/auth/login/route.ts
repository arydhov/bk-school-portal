import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { ensureSeeded } from "@/lib/db/seed";
import { getPortalDataForUser } from "@/lib/db/queries";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password tidak boleh kosong." },
        { status: 400 }
      );
    }

    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const user = rows[0];
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Email atau password salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    if (user.isActive === false) {
      return NextResponse.json(
        { error: "Akun Anda dinonaktifkan. Hubungi administrator sekolah." },
        { status: 403 }
      );
    }

    await setSessionCookie(user.id);
    const data = await getPortalDataForUser(user);
    return NextResponse.json(data);
  } catch (err) {
    console.error("[POST /api/auth/login]", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghubungkan ke database." },
      { status: 500 }
    );
  }
}
