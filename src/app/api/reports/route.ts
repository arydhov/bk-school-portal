import { NextResponse } from "next/server";
import { eq, ilike } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  classes,
  counselingReports,
  homeroomTeachers,
  notifications,
  parentStudents,
  reportAttachments,
  students,
  users,
} from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = await req.json();
    const studentName = String(body.studentName || "").trim();
    const className = String(body.className || "").trim();
    const homeroomTeacher = String(body.homeroomTeacher || "").trim();

    if (!studentName || !className || !homeroomTeacher || !body.bapContent || !body.counselorAdvice) {
      return NextResponse.json({ error: "Data laporan belum lengkap." }, { status: 400 });
    }

    // Ensure class & homeroomTeacher exist in master dropdown tables
    await Promise.all([
      db
        .insert(classes)
        .values({ gradeLevel: className.split(" ")[0] || "XII", className })
        .onConflictDoNothing(),
      db
        .insert(homeroomTeachers)
        .values({ fullName: homeroomTeacher, createdBy: sessionUser.id })
        .onConflictDoNothing(),
    ]);

    // Resolve or create student
    let resolvedStudent = null;
    if (body.studentId && UUID_REGEX.test(body.studentId)) {
      const existingById = await db
        .select()
        .from(students)
        .where(eq(students.id, body.studentId))
        .limit(1);
      resolvedStudent = existingById[0] ?? null;
    }

    if (!resolvedStudent) {
      const existingByName = await db
        .select()
        .from(students)
        .where(ilike(students.fullName, studentName))
        .limit(1);
      resolvedStudent = existingByName[0] ?? null;
    }

    let createdNewStudent = false;
    if (!resolvedStudent) {
      const generatedNis = String(Math.floor(20260000 + Math.random() * 89999));
      const [insertedStudent] = await db
        .insert(students)
        .values({
          nis: generatedNis,
          fullName: studentName,
          className,
          homeroomTeacher,
        })
        .returning();
      resolvedStudent = insertedStudent;
      createdNewStudent = true;
    }

    // Insert report
    const [createdReport] = await db
      .insert(counselingReports)
      .values({
        reportNumber: body.reportNumber,
        counselingDate: body.counselingDate,
        studentId: resolvedStudent.id,
        counselorId: sessionUser.id,
        aspect: body.aspect,
        indicator: body.indicator,
        behaviorItem: body.behaviorItem,
        problemLevel: body.problemLevel,
        counselingMethod: body.counselingMethod,
        bapContent: body.bapContent,
        counselorAdvice: body.counselorAdvice,
        status: body.status || "MONITORING",
        action: body.action || "CLEAR",
      })
      .returning();

    // Insert evidence photos if any
    const photosInput: { name: string; dataUrl: string }[] = Array.isArray(body.evidencePhotos)
      ? body.evidencePhotos
      : [];
    let savedPhotos: { id: string; name: string; dataUrl: string }[] = [];
    if (photosInput.length > 0) {
      const insertedPhotos = await db
        .insert(reportAttachments)
        .values(
          photosInput.map((p, idx) => ({
            reportId: createdReport.id,
            fileName: p.name || `bukti-${idx + 1}.jpg`,
            r2Key: `inline/${createdReport.id}/${idx + 1}`,
            fileUrl: p.dataUrl,
            uploadedBy: sessionUser.id,
          }))
        )
        .returning();
      savedPhotos = insertedPhotos.map((att) => ({
        id: att.id,
        name: att.fileName,
        dataUrl: att.fileUrl,
      }));
    }

    // Create notifications for linked parents & BOD users
    const [parentLinks, bodUsers] = await Promise.all([
      db
        .select()
        .from(parentStudents)
        .where(eq(parentStudents.studentId, resolvedStudent.id)),
      db.select().from(users).where(eq(users.role, "BOD")),
    ]);

    const notifValues: {
      userId: string;
      reportId: string;
      title: string;
      message: string;
      isRead: boolean;
    }[] = [];

    for (const link of parentLinks) {
      notifValues.push({
        userId: link.parentUserId,
        reportId: createdReport.id,
        title: `Laporan Konseling Baru: ${resolvedStudent.fullName}`,
        message: `${sessionUser.fullName} menambahkan catatan konseling dengan tindakan '${createdReport.action}'.`,
        isRead: false,
      });
    }

    for (const bod of bodUsers) {
      notifValues.push({
        userId: bod.id,
        reportId: createdReport.id,
        title: `Laporan Kasus [${createdReport.problemLevel}] - ${resolvedStudent.className}`,
        message: `Kasus baru: ${resolvedStudent.fullName} (${resolvedStudent.className}) oleh ${sessionUser.fullName}.`,
        isRead: false,
      });
    }

    const createdNotifications =
      notifValues.length > 0
        ? await db.insert(notifications).values(notifValues).returning()
        : [];

    return NextResponse.json({
      report: {
        id: createdReport.id,
        reportNumber: createdReport.reportNumber,
        counselingDate: createdReport.counselingDate,
        studentId: resolvedStudent.id,
        studentName: resolvedStudent.fullName,
        className: resolvedStudent.className,
        homeroomTeacher: resolvedStudent.homeroomTeacher,
        counselorId: sessionUser.id,
        counselorName: sessionUser.fullName,
        aspect: createdReport.aspect,
        indicator: createdReport.indicator,
        behaviorItem: createdReport.behaviorItem,
        problemLevel: createdReport.problemLevel,
        counselingMethod: createdReport.counselingMethod,
        bapContent: createdReport.bapContent,
        counselorAdvice: createdReport.counselorAdvice,
        status: createdReport.status,
        action: createdReport.action,
        evidencePhotos: savedPhotos,
        createdAt: createdReport.createdAt?.toISOString() || new Date().toISOString(),
      },
      createdStudent: createdNewStudent
        ? {
            id: resolvedStudent.id,
            nis: resolvedStudent.nis,
            fullName: resolvedStudent.fullName,
            className: resolvedStudent.className,
            homeroomTeacher: resolvedStudent.homeroomTeacher,
          }
        : null,
      notifications: createdNotifications.map((n) => ({
        id: n.id,
        userId: n.userId,
        reportId: n.reportId ?? "",
        title: n.title,
        message: n.message,
        isRead: n.isRead ?? false,
        createdAt: n.createdAt?.toISOString() || new Date().toISOString(),
      })),
    });
  } catch (err) {
    console.error("[POST /api/reports]", err);
    return NextResponse.json({ error: "Gagal menyimpan laporan ke Supabase." }, { status: 500 });
  }
}
