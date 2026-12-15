import { NextResponse } from "next/server";
import { sbInsert, sbUpdate } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";

interface DbStudentRow {
  id: string;
  nis: string;
  full_name: string;
  class_name: string;
  homeroom_teacher: string;
  learning_style: string | null;
  interests: string | null;
  career_goal: string | null;
  personality_notes: string | null;
  achievements: string | null;
  parent_phone: string | null;
  metadata?: { programType?: "FULLDAY" | "BOARDING" } | null;
}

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
    const body = (await req.json()) as {
      fullName?: string;
      className?: string;
      programType?: "FULLDAY" | "BOARDING";
      homeroomTeacher?: string;
      nis?: string;
      learningStyle?: string;
      interests?: string;
      careerGoal?: string;
      personalityNotes?: string;
      achievements?: string;
      parentPhone?: string;
    };
    const className = String(body.className || "").trim();
    const homeroomTeacher = String(body.homeroomTeacher || "").trim();

    await Promise.all([
      className
        ? sbInsert(
            "classes",
            { grade_level: className.split(" ")[0] || "XII", class_name: className },
            { onConflict: "class_name", ignoreDuplicates: true }
          )
        : Promise.resolve(),
      homeroomTeacher
        ? sbInsert(
            "homeroom_teachers",
            { full_name: homeroomTeacher, created_by: sessionUser.id },
            { onConflict: "full_name", ignoreDuplicates: true }
          )
        : Promise.resolve(),
    ]);

    const updatedRows = await sbUpdate<DbStudentRow>(
      "students",
      `id=eq.${encodeURIComponent(id)}`,
      {
        nis: body.nis,
        full_name: body.fullName,
        class_name: className,
        homeroom_teacher: homeroomTeacher,
        learning_style: body.learningStyle || null,
        interests: body.interests || null,
        career_goal: body.careerGoal || null,
        personality_notes: body.personalityNotes || null,
        achievements: body.achievements || null,
        parent_phone: body.parentPhone || null,
        metadata: { programType: body.programType === "BOARDING" ? "BOARDING" : "FULLDAY" },
      }
    );

    const updated = updatedRows[0];
    if (!updated) {
      return NextResponse.json(
        { error: "Siswa tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      student: {
        id: updated.id,
        nis: updated.nis,
        fullName: updated.full_name,
        className: updated.class_name,
        programType: updated.metadata?.programType || "FULLDAY",
        homeroomTeacher: updated.homeroom_teacher,
        learningStyle: updated.learning_style ?? undefined,
        interests: updated.interests ?? undefined,
        careerGoal: updated.career_goal ?? undefined,
        personalityNotes: updated.personality_notes ?? undefined,
        achievements: updated.achievements ?? undefined,
        parentPhone: updated.parent_phone ?? undefined,
      },
    });
  } catch (err) {
    console.error("[PUT /api/students/[id]]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui profil siswa." },
      { status: 500 }
    );
  }
}
