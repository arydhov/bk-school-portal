import crypto from "crypto";
import { cookies } from "next/headers";
import { sbSelect } from "@/lib/supabase-rest";

const SESSION_COOKIE_NAME = "bk_connect_uid";

export interface DbUserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: string;
  phone_number: string | null;
  is_active: boolean | null;
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export function verifyPassword(password: string, storedHash: string): boolean {
  return hashPassword(password) === storedHash;
}

export async function setSessionCookie(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!userId) return null;

  const rows = await sbSelect<DbUserRow>(
    "users",
    `id=eq.${encodeURIComponent(userId)}&select=id,email,full_name,role,phone_number,is_active&limit=1`
  );

  const user = rows[0];
  if (!user || user.is_active === false) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.full_name,
    role: user.role,
    phoneNumber: user.phone_number,
    isActive: user.is_active,
  };
}
