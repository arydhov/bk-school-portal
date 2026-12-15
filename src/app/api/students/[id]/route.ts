import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { classes, homeroomTeachers, students } from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const className = String(body.className || "").trim();
    const homeroomTeacher = String(body.homeroomTeacher || "").trim();

    await Promise.all([
      className
        ? db
            .insert(classes)
            .values({ gradeLevel: className.split(" ")[0] || "XII", className })
            .onConflictDoNothing()
        : Promise.resolve(),
      homeroomTeacher
        ? db
            .insert(homeroomTeachers)
            .values({ fullName: homeroomTeacher, createdBy: sessionUser.id })
            .onConflictDoNothing()
        : Promise.resolve(),
    ]);

    const [updated] = await db
      .update(students)
      .set({
        nis: body.nis,
        fullName: body.fullName,
        className,
        homeroomTeacher,
        learningStyle: body.learningStyle || null,
        interests: body.interests || null,
        careerGoal: body.careerGoal || null,
        personalityNotes: body.personalityNotes || null,
        achievements: body.achievements || null,
        parentPhone: body.parentPhone || null,
      })
      .where(eq(students.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Siswa tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      student: {
        id: updated.id,
        nis: updated.nis,
        fullName: updated.fullName,
        className: updated.className,
        homeroomTeacher: updated.homeroomTeacher,
        learningStyle: updated.learningStyle ?? undefined,
        interests: updated.interests ?? undefined,
        careerGoal: updated.careerGoal ?? undefined,
        personalityNotes: updated.personalityNotes ?? undefined,
        achievements: updated.achievements ?? undefined,
        parentPhone: updated.parentPhone ?? undefined,
      },
    });
  } catch (err) {
    console.error("[PUT /api/students/[id]]", err);
    return NextResponse.json({ error: "Gagal memperbarui profil siswa." }, { status: 500 });
  }
}
