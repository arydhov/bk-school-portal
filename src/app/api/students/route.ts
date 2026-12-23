import { NextResponse } from "next/server";
import { sbInsert } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";
import { isLegacyOrInvalidClass } from "@/lib/taxonomy";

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
  metadata?: { programType?: "FULLDAY" } | null;
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = (await req.json()) as {
      fullName?: string;
      className?: string;
      programType?: "FULLDAY";
      homeroomTeacher?: string;
      nis?: string;
      learningStyle?: string;
      interests?: string;
      careerGoal?: string;
      personalityNotes?: string;
      achievements?: string;
      parentPhone?: string;
    };
    const fullName = String(body.fullName || "").trim();
    const className = String(body.className || "").trim();
    const homeroomTeacher = String(body.homeroomTeacher || "").trim();
    const nis =
      String(body.nis || "").trim() ||
      String(Math.floor(20260000 + Math.random() * 89999));

    if (!fullName || !className || !homeroomTeacher) {
      return NextResponse.json(
        { error: "Data siswa belum lengkap." },
        { status: 400 }
      );
    }

    await Promise.all([
      !isLegacyOrInvalidClass(className)
        ? sbInsert(
            "classes",
            { grade_level: className.split(" ")[0] || "XII", class_name: className },
            { onConflict: "class_name", ignoreDuplicates: true }
          )
        : Promise.resolve(),
      sbInsert(
        "homeroom_teachers",
        { full_name: homeroomTeacher, created_by: sessionUser.id },
        { onConflict: "full_name", ignoreDuplicates: true }
      ),
    ]);

    const [created] = await sbInsert<DbStudentRow>("students", {
      nis,
      full_name: fullName,
      class_name: className,
      homeroom_teacher: homeroomTeacher,
      learning_style: body.learningStyle || null,
      interests: body.interests || null,
      career_goal: body.careerGoal || null,
      personality_notes: body.personalityNotes || null,
      achievements: body.achievements || null,
      parent_phone: body.parentPhone || null,
      metadata: { programType: "FULLDAY" },
    });

    return NextResponse.json({
      student: {
        id: created.id,
        nis: created.nis,
        fullName: created.full_name,
        className: created.class_name,
        programType: "FULLDAY",
        homeroomTeacher: created.homeroom_teacher,
        learningStyle: created.learning_style ?? undefined,
        interests: created.interests ?? undefined,
        careerGoal: created.career_goal ?? undefined,
        personalityNotes: created.personality_notes ?? undefined,
        achievements: created.achievements ?? undefined,
        parentPhone: created.parent_phone ?? undefined,
      },
    });
  } catch (err) {
    console.error("[POST /api/students]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan data siswa." },
      { status: 500 }
    );
  }
}
