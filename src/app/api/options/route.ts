import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  actionTypes,
  behaviorItems,
  classes,
  counselingMethods,
  homeroomTeachers,
  problemAspects,
  problemIndicators,
} from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = await req.json();
    const category = String(body.category || "");
    const value = String(body.value || "").trim();
    if (!category || !value) {
      return NextResponse.json({ error: "Category & value wajib diisi." }, { status: 400 });
    }

    switch (category) {
      case "aspects":
        await db.insert(problemAspects).values({ name: value, createdBy: sessionUser.id }).onConflictDoNothing();
        break;
      case "indicators":
        await db.insert(problemIndicators).values({ name: value, createdBy: sessionUser.id }).onConflictDoNothing();
        break;
      case "behaviorItems":
        await db.insert(behaviorItems).values({ name: value, createdBy: sessionUser.id }).onConflictDoNothing();
        break;
      case "actions":
        await db.insert(actionTypes).values({ name: value, createdBy: sessionUser.id }).onConflictDoNothing();
        break;
      case "methods":
        await db.insert(counselingMethods).values({ name: value, createdBy: sessionUser.id }).onConflictDoNothing();
        break;
      case "classes":
        await db
          .insert(classes)
          .values({ gradeLevel: value.split(" ")[0] || "XII", className: value })
          .onConflictDoNothing();
        break;
      case "homeroomTeachers":
        await db
          .insert(homeroomTeachers)
          .values({ fullName: value, createdBy: sessionUser.id })
          .onConflictDoNothing();
        break;
      default:
        return NextResponse.json({ error: "Kategori tidak valid." }, { status: 400 });
    }

    return NextResponse.json({ ok: true, category, value });
  } catch (err) {
    console.error("[POST /api/options]", err);
    return NextResponse.json({ error: "Gagal menyimpan opsi." }, { status: 500 });
  }
}
