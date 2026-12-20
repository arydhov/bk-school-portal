import { NextResponse } from "next/server";
import { sbDelete, sbInsert, sbUpdate } from "@/lib/supabase-rest";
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

    const updatedRows = await sbUpdate<DbAlumniRow>(
      "alumni_records",
      `id=eq.${encodeURIComponent(id)}`,
      {
        full_name: String(body.fullName || "").trim(),
        graduation_year: String(body.graduationYear || "").trim(),
        last_class: lastClass,
        pathway: body.pathway,
        institution: String(body.institution || "").trim(),
        major_or_role: String(body.majorOrRole || "").trim(),
        location: String(body.location || "Indonesia").trim(),
        contact: body.contact || null,
        notes: serializedNotes,
      }
    );

    const updated = updatedRows[0];
    if (!updated) {
      return NextResponse.json(
        { error: "Data alumni tidak ditemukan." },
        { status: 404 }
      );
    }

    const updatedPathway = updated.pathway as AlumniPathway;
    const parsed = parseAlumniNotes(
      updated.notes ?? undefined,
      updatedPathway,
      updated.institution
    );

    return NextResponse.json({
      alumni: {
        id: updated.id,
        fullName: updated.full_name,
        graduationYear: updated.graduation_year,
        lastClass: updated.last_class,
        pathway: updatedPathway,
        institution: updated.institution,
        majorOrRole: updated.major_or_role,
        location: updated.location ?? "Indonesia",
        contact: updated.contact ?? undefined,
        notes: parsed.cleanNotes || undefined,
        subPathway: parsed.subPathway,
        cohort:
          getAlumniCohort({
            graduationYear: updated.graduation_year,
            notes: updated.notes ?? undefined,
          }) ?? undefined,
      },
    });
  } catch (err) {
    console.error("[PUT /api/alumni/[id]]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data alumni." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const { id } = await context.params;
    await sbDelete("alumni_records", `id=eq.${encodeURIComponent(id)}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/alumni/[id]]", err);
    return NextResponse.json(
      { error: "Gagal menghapus data alumni." },
      { status: 500 }
    );
  }
}
