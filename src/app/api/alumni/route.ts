import { NextResponse } from "next/server";
import { sbInsert } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";
import {
  getAlumniCohort,
  parseAlumniNotes,
  serializeAlumniNotes,
} from "@/lib/alumni-analytics";
import { AlumniPathway } from "@/types";
import { isLegacyOrInvalidClass } from "@/lib/taxonomy";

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
      subPathway?: string;
      cohort?: number;
    };
    const lastClass = String(body.lastClass || "").trim();
    if (lastClass && !isLegacyOrInvalidClass(lastClass)) {
      await sbInsert(
        "classes",
        { grade_level: lastClass.split(" ")[0] || "XII", class_name: lastClass },
        { onConflict: "class_name", ignoreDuplicates: true }
      );
    }

    const serializedNotes = serializeAlumniNotes(
      body.subPathway,
      body.notes,
      body.cohort
    );

    const [created] = await sbInsert<DbAlumniRow>("alumni_records", {
      full_name: String(body.fullName || "").trim(),
      graduation_year: String(body.graduationYear || "").trim(),
      last_class: lastClass,
      pathway: body.pathway,
      institution: String(body.institution || "").trim(),
      major_or_role: String(body.majorOrRole || "").trim(),
      location: String(body.location || "Indonesia").trim(),
      contact: body.contact || null,
      notes: serializedNotes,
      created_by: sessionUser.id,
    });

    const createdPathway = created.pathway as AlumniPathway;
    const parsed = parseAlumniNotes(
      created.notes ?? undefined,
      createdPathway,
      created.institution
    );

    return NextResponse.json({
      alumni: {
        id: created.id,
        fullName: created.full_name,
        graduationYear: created.graduation_year,
        lastClass: created.last_class,
        pathway: createdPathway,
        institution: created.institution,
        majorOrRole: created.major_or_role,
        location: created.location ?? "Indonesia",
        contact: created.contact ?? undefined,
        notes: parsed.cleanNotes || undefined,
        subPathway: parsed.subPathway,
        cohort:
          getAlumniCohort({
            graduationYear: created.graduation_year,
            notes: created.notes ?? undefined,
          }) ?? undefined,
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
