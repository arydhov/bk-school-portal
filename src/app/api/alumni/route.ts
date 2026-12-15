import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { alumniRecords, classes } from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = await req.json();
    const lastClass = String(body.lastClass || "").trim();
    if (lastClass) {
      await db
        .insert(classes)
        .values({ gradeLevel: lastClass.split(" ")[0] || "XII", className: lastClass })
        .onConflictDoNothing();
    }

    const [created] = await db
      .insert(alumniRecords)
      .values({
        fullName: String(body.fullName || "").trim(),
        graduationYear: String(body.graduationYear || "").trim(),
        lastClass,
        pathway: body.pathway,
        institution: String(body.institution || "").trim(),
        majorOrRole: String(body.majorOrRole || "").trim(),
        location: String(body.location || "Indonesia").trim(),
        contact: body.contact || null,
        notes: body.notes || null,
        createdBy: sessionUser.id,
      })
      .returning();

    return NextResponse.json({
      alumni: {
        id: created.id,
        fullName: created.fullName,
        graduationYear: created.graduationYear,
        lastClass: created.lastClass,
        pathway: created.pathway,
        institution: created.institution,
        majorOrRole: created.majorOrRole,
        location: created.location ?? "Indonesia",
        contact: created.contact ?? undefined,
        notes: created.notes ?? undefined,
      },
    });
  } catch (err) {
    console.error("[POST /api/alumni]", err);
    return NextResponse.json({ error: "Gagal menyimpan data alumni." }, { status: 500 });
  }
}
