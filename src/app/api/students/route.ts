import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { classes, homeroomTeachers, students } from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const className = String(body.className || "").trim();
    const homeroomTeacher = String(body.homeroomTeacher || "").trim();
    const nis = String(body.nis || "").trim() || String(Math.floor(20260000 + Math.random() * 89999));

    if (!fullName || !className || !homeroomTeacher) {
      return NextResponse.json({ error: "Data siswa belum lengkap." }, { status: 400 });
    }

    await Promise.all([
      db
        .insert(classes)
        .values({ gradeLevel: className.split(" ")[0] || "XII", className })
        .onConflictDoNothing(),
      db
        .insert(homeroomTeachers)
        .values({ fullName: homeroomTeacher, createdBy: sessionUser.id })
        .onConflictDoNothing(),
    ]);

    const [created] = await db
      .insert(students)
      .values({
        nis,
        fullName,
        className,
        homeroomTeacher,
        learningStyle: body.learningStyle || null,
        interests: body.interests || null,
        careerGoal: body.careerGoal || null,
        personalityNotes: body.personalityNotes || null,
        achievements: body.achievements || null,
        parentPhone: body.parentPhone || null,
      })
      .returning();

    return NextResponse.json({
      student: {
        id: created.id,
        nis: created.nis,
        fullName: created.fullName,
        className: created.className,
        homeroomTeacher: created.homeroomTeacher,
        learningStyle: created.learningStyle ?? undefined,
        interests: created.interests ?? undefined,
        careerGoal: created.careerGoal ?? undefined,
        personalityNotes: created.personalityNotes ?? undefined,
        achievements: created.achievements ?? undefined,
        parentPhone: created.parentPhone ?? undefined,
      },
    });
  } catch (err) {
    console.error("[POST /api/students]", err);
    return NextResponse.json({ error: "Gagal menyimpan data siswa." }, { status: 500 });
  }
}
