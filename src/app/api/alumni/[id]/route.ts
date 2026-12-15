import { NextResponse } from "next/server";
import { sbDelete, sbInsert, sbUpdate } from "@/lib/supabase-rest";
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
    };
    const lastClass = String(body.lastClass || "").trim();
    if (lastClass) {
      await sbInsert(
        "classes",
        { grade_level: lastClass.split(" ")[0] || "XII", class_name: lastClass },
        { onConflict: "class_name", ignoreDuplicates: true }
      );
    }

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
        notes: body.notes || null,
      }
    );

    const updated = updatedRows[0];
    if (!updated) {
      return NextResponse.json(
        { error: "Data alumni tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      alumni: {
        id: updated.id,
        fullName: updated.full_name,
        graduationYear: updated.graduation_year,
        lastClass: updated.last_class,
        pathway: updated.pathway,
        institution: updated.institution,
        majorOrRole: updated.major_or_role,
        location: updated.location ?? "Indonesia",
        contact: updated.contact ?? undefined,
        notes: updated.notes ?? undefined,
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
