import { NextResponse } from "next/server";
import { sbInsert } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";
import { isLegacyOrInvalidClass } from "@/lib/taxonomy";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = (await req.json()) as { category?: string; value?: string };
    const category = String(body.category || "");
    const value = String(body.value || "").trim();
    if (!category || !value) {
      return NextResponse.json(
        { error: "Category & value wajib diisi." },
        { status: 400 }
      );
    }

    switch (category) {
      case "aspects":
        await sbInsert(
          "problem_aspects",
          { name: value, created_by: sessionUser.id },
          { onConflict: "name", ignoreDuplicates: true }
        );
        break;
      case "indicators":
        await sbInsert(
          "problem_indicators",
          { name: value, created_by: sessionUser.id },
          { onConflict: "name", ignoreDuplicates: true }
        );
        break;
      case "behaviorItems":
        await sbInsert(
          "behavior_items",
          { name: value, created_by: sessionUser.id },
          { onConflict: "name", ignoreDuplicates: true }
        );
        break;
      case "actions":
        await sbInsert(
          "action_types",
          { name: value, created_by: sessionUser.id },
          { onConflict: "name", ignoreDuplicates: true }
        );
        break;
      case "methods":
        await sbInsert(
          "counseling_methods",
          { name: value, created_by: sessionUser.id },
          { onConflict: "name", ignoreDuplicates: true }
        );
        break;
      case "classes":
        if (isLegacyOrInvalidClass(value)) {
          return NextResponse.json(
            { error: "Kelas tidak sesuai kurikulum aktif sekolah (X A–D, XI F1–F4, XII F1–F4)." },
            { status: 400 }
          );
        }
        await sbInsert(
          "classes",
          { grade_level: value.split(" ")[0] || "XII", class_name: value },
          { onConflict: "class_name", ignoreDuplicates: true }
        );
        break;
      case "homeroomTeachers":
        await sbInsert(
          "homeroom_teachers",
          { full_name: value, created_by: sessionUser.id },
          { onConflict: "full_name", ignoreDuplicates: true }
        );
        break;
      default:
        return NextResponse.json(
          { error: "Kategori tidak valid." },
          { status: 400 }
        );
    }

    return NextResponse.json({ ok: true, category, value });
  } catch (err) {
    console.error("[POST /api/options]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan opsi." },
      { status: 500 }
    );
  }
}
