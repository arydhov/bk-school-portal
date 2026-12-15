import { NextResponse } from "next/server";
import { eq, ilike } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  classes,
  counselingReports,
  homeroomTeachers,
  reportAttachments,
  students,
} from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    const studentName = String(body.studentName || "").trim();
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

    let resolvedStudent = null;
    if (body.studentId && UUID_REGEX.test(body.studentId)) {
      const rows = await db
        .select()
        .from(students)
        .where(eq(students.id, body.studentId))
        .limit(1);
      resolvedStudent = rows[0] ?? null;
    }
    if (!resolvedStudent && studentName) {
      const rows = await db
        .select()
        .from(students)
        .where(ilike(students.fullName, studentName))
        .limit(1);
      resolvedStudent = rows[0] ?? null;
    }
    let createdNewStudent = false;
    if (!resolvedStudent && studentName) {
      const [inserted] = await db
        .insert(students)
        .values({
          nis: String(Math.floor(20260000 + Math.random() * 89999)),
          fullName: studentName,
          className,
          homeroomTeacher,
        })
        .returning();
      resolvedStudent = inserted;
      createdNewStudent = true;
    }

    const [updated] = await db
      .update(counselingReports)
      .set({
        counselingDate: body.counselingDate,
        studentId: resolvedStudent?.id,
        aspect: body.aspect,
        indicator: body.indicator,
        behaviorItem: body.behaviorItem,
        problemLevel: body.problemLevel,
        counselingMethod: body.counselingMethod,
        bapContent: body.bapContent,
        counselorAdvice: body.counselorAdvice,
        status: body.status,
        action: body.action,
        updated_at: new Date(),
      })
      .where(eq(counselingReports.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    }

    // Replace attachments
    await db.delete(reportAttachments).where(eq(reportAttachments.reportId, id));
    const photosInput: { name: string; dataUrl: string }[] = Array.isArray(body.evidencePhotos)
      ? body.evidencePhotos
      : [];
    let savedPhotos: { id: string; name: string; dataUrl: string }[] = [];
    if (photosInput.length > 0) {
      const inserted = await db
        .insert(reportAttachments)
        .values(
          photosInput.map((p, idx) => ({
            reportId: id,
            fileName: p.name || `bukti-${idx + 1}.jpg`,
            r2Key: `inline/${id}/${idx + 1}`,
            fileUrl: p.dataUrl,
            uploadedBy: sessionUser.id,
          }))
        )
        .returning();
      savedPhotos = inserted.map((att) => ({
        id: att.id,
        name: att.fileName,
        dataUrl: att.fileUrl,
      }));
    }

    return NextResponse.json({
      report: {
        id: updated.id,
        reportNumber: updated.reportNumber,
        counselingDate: updated.counselingDate,
        studentId: updated.studentId,
        studentName: resolvedStudent?.fullName || studentName,
        className: resolvedStudent?.className || className,
        homeroomTeacher: resolvedStudent?.homeroomTeacher || homeroomTeacher,
        counselorId: updated.counselorId,
        counselorName: body.counselorName || sessionUser.fullName,
        aspect: updated.aspect,
        indicator: updated.indicator,
        behaviorItem: updated.behaviorItem,
        problemLevel: updated.problemLevel,
        counselingMethod: updated.counselingMethod,
        bapContent: updated.bapContent,
        counselorAdvice: updated.counselorAdvice,
        status: updated.status,
        action: updated.action,
        evidencePhotos: savedPhotos,
        createdAt: updated.createdAt?.toISOString() || new Date().toISOString(),
      },
      createdStudent: createdNewStudent && resolvedStudent
        ? {
            id: resolvedStudent.id,
            nis: resolvedStudent.nis,
            fullName: resolvedStudent.fullName,
            className: resolvedStudent.className,
            homeroomTeacher: resolvedStudent.homeroomTeacher,
          }
        : null,
    });
  } catch (err) {
    console.error("[PUT /api/reports/[id]]", err);
    return NextResponse.json({ error: "Gagal memperbarui laporan." }, { status: 500 });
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
    await db
      .update(counselingReports)
      .set({ deletedAt: new Date() })
      .where(eq(counselingReports.id, id));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/reports/[id]]", err);
    return NextResponse.json({ error: "Gagal menghapus laporan." }, { status: 500 });
  }
}
