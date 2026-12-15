import { NextResponse } from "next/server";
import { sbSelect } from "@/lib/supabase-rest";
import { ensureSeeded } from "@/lib/db/seed";
import { getPortalDataForUser } from "@/lib/db/queries";
import { DbUserRow, setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password tidak boleh kosong." },
        { status: 400 }
      );
    }

    const rows = await sbSelect<DbUserRow>(
      "users",
      `email=eq.${encodeURIComponent(email)}&select=*&limit=1`
    );

    const user = rows[0];
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Email atau password salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    if (user.is_active === false) {
      return NextResponse.json(
        { error: "Akun Anda dinonaktifkan. Hubungi administrator sekolah." },
        { status: 403 }
      );
    }

    await setSessionCookie(user.id);
    const data = await getPortalDataForUser({
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      phoneNumber: user.phone_number,
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("[POST /api/auth/login]", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghubungkan ke database." },
      { status: 500 }
    );
  }
}
