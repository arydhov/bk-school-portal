import { NextResponse } from "next/server";
import { sbInsert } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";

interface DbAlumniRow {
  id: string;
  full_name: string;
  graduation_year: string;
  last_class: string;
  pathway: string;
  institution: string;
  major_or_role: string;
  location: string | null;
  contact: string | null;
  notes: string | null;
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = (await req.json()) as {
      fullName?: string;
      graduationYear?: string;
      lastClass?: string;
      pathway?: string;
      institution?: string;
      majorOrRole?: string;
      location?: string;
      contact?: string;
      notes?: string;
    };
    const lastClass = String(body.lastClass || "").trim();
    if (lastClass) {
      await sbInsert(
        "classes",
        { grade_level: lastClass.split(" ")[0] || "XII", class_name: lastClass },
        { onConflict: "class_name", ignoreDuplicates: true }
      );
    }

    const [created] = await sbInsert<DbAlumniRow>("alumni_records", {
      full_name: String(body.fullName || "").trim(),
      graduation_year: String(body.graduationYear || "").trim(),
      last_class: lastClass,
      pathway: body.pathway,
      institution: String(body.institution || "").trim(),
      major_or_role: String(body.majorOrRole || "").trim(),
      location: String(body.location || "Indonesia").trim(),
      contact: body.contact || null,
      notes: body.notes || null,
      created_by: sessionUser.id,
    });

    return NextResponse.json({
      alumni: {
        id: created.id,
        fullName: created.full_name,
        graduationYear: created.graduation_year,
        lastClass: created.last_class,
        pathway: created.pathway,
        institution: created.institution,
        majorOrRole: created.major_or_role,
        location: created.location ?? "Indonesia",
        contact: created.contact ?? undefined,
        notes: created.notes ?? undefined,
      },
    });
  } catch (err) {
    console.error("[POST /api/alumni]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan data alumni." },
      { status: 500 }
    );
  }
}
