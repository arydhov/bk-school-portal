import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { alumniRecords, classes } from "@/lib/db/schema";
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
    const lastClass = String(body.lastClass || "").trim();
    if (lastClass) {
      await db
        .insert(classes)
        .values({ gradeLevel: lastClass.split(" ")[0] || "XII", className: lastClass })
        .onConflictDoNothing();
    }

    const [updated] = await db
      .update(alumniRecords)
      .set({
        fullName: String(body.fullName || "").trim(),
        graduationYear: String(body.graduationYear || "").trim(),
        lastClass,
        pathway: body.pathway,
        institution: String(body.institution || "").trim(),
        majorOrRole: String(body.majorOrRole || "").trim(),
        location: String(body.location || "Indonesia").trim(),
        contact: body.contact || null,
        notes: body.notes || null,
      })
      .where(eq(alumniRecords.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Data alumni tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      alumni: {
        id: updated.id,
        fullName: updated.fullName,
        graduationYear: updated.graduationYear,
        lastClass: updated.lastClass,
        pathway: updated.pathway,
        institution: updated.institution,
        majorOrRole: updated.majorOrRole,
        location: updated.location ?? "Indonesia",
        contact: updated.contact ?? undefined,
        notes: updated.notes ?? undefined,
      },
    });
  } catch (err) {
    console.error("[PUT /api/alumni/[id]]", err);
    return NextResponse.json({ error: "Gagal memperbarui data alumni." }, { status: 500 });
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
    await db.delete(alumniRecords).where(eq(alumniRecords.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/alumni/[id]]", err);
    return NextResponse.json({ error: "Gagal menghapus data alumni." }, { status: 500 });
  }
}
