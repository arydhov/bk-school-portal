import { NextResponse } from "next/server";
import { sbInsert, sbSelect } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";
import { extractR2KeyFromFileUrl, uploadDataUrlToR2 } from "@/lib/storage/r2";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface DbStudentRow {
  id: string;
  nis: string;
  full_name: string;
  class_name: string;
  homeroom_teacher: string;
  metadata?: { programType?: "FULLDAY" | "BOARDING" } | null;
}

interface DbReportRow {
  id: string;
  report_number: string;
  counseling_date: string;
  student_id: string;
  counselor_id: string;
  aspect: string;
  indicator: string;
  behavior_item: string;
  problem_level: string;
  counseling_method: string;
  bap_content: string;
  counselor_advice: string;
  status: string;
  action: string;
  metadata?: { programType?: "FULLDAY" | "BOARDING" } | null;
  created_at: string | null;
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = (await req.json()) as {
      studentId?: string;
      studentName?: string;
      className?: string;
      programType?: "FULLDAY" | "BOARDING";
      homeroomTeacher?: string;
      reportNumber?: string;
      counselingDate?: string;
      aspect?: string;
      indicator?: string;
      behaviorItem?: string;
      problemLevel?: string;
      counselingMethod?: string;
      bapContent?: string;
      counselorAdvice?: string;
      status?: string;
      action?: string;
      evidencePhotos?: { name: string; dataUrl: string }[];
    };
    const studentName = String(body.studentName || "").trim();
    const className = String(body.className || "").trim();
    const homeroomTeacher = String(body.homeroomTeacher || "").trim();

    if (
      !studentName ||
      !className ||
      !homeroomTeacher ||
      !body.bapContent ||
      !body.counselorAdvice
    ) {
      return NextResponse.json(
        { error: "Data laporan belum lengkap." },
        { status: 400 }
      );
    }

    await Promise.all([
      sbInsert(
        "classes",
        { grade_level: className.split(" ")[0] || "XII", class_name: className },
        { onConflict: "class_name", ignoreDuplicates: true }
      ),
      sbInsert(
        "homeroom_teachers",
        { full_name: homeroomTeacher, created_by: sessionUser.id },
        { onConflict: "full_name", ignoreDuplicates: true }
      ),
    ]);

    let resolvedStudent: DbStudentRow | null = null;
    if (body.studentId && UUID_REGEX.test(body.studentId)) {
      const rows = await sbSelect<DbStudentRow>(
        "students",
        `id=eq.${encodeURIComponent(body.studentId)}&select=*&limit=1`
      );
      resolvedStudent = rows[0] ?? null;
    }

    if (!resolvedStudent) {
      const rows = await sbSelect<DbStudentRow>(
        "students",
        `full_name=ilike.${encodeURIComponent(studentName)}&select=*&limit=1`
      );
      resolvedStudent = rows[0] ?? null;
    }

    let createdNewStudent = false;
    if (!resolvedStudent) {
      const generatedNis = String(Math.floor(20260000 + Math.random() * 89999));
      const inserted = await sbInsert<DbStudentRow>("students", {
        nis: generatedNis,
        full_name: studentName,
        class_name: className,
        homeroom_teacher: homeroomTeacher,
        metadata: { programType: body.programType === "BOARDING" ? "BOARDING" : "FULLDAY" },
      });
      resolvedStudent = inserted[0];
      createdNewStudent = true;
    }

    const programType =
      body.programType === "BOARDING" || body.programType === "FULLDAY"
        ? body.programType
        : resolvedStudent.metadata?.programType || "FULLDAY";

    const [createdReport] = await sbInsert<DbReportRow>("counseling_reports", {
      report_number: body.reportNumber,
      counseling_date: body.counselingDate,
      student_id: resolvedStudent.id,
      counselor_id: sessionUser.id,
      aspect: body.aspect,
      indicator: body.indicator,
      behavior_item: body.behaviorItem,
      problem_level: body.problemLevel,
      counseling_method: body.counselingMethod,
      bap_content: body.bapContent,
      counselor_advice: body.counselorAdvice,
      status: body.status || "MONITORING",
      action: body.action || "CLEAR",
      metadata: { programType },
    });

    const photosInput: { name: string; dataUrl: string }[] = Array.isArray(
      body.evidencePhotos
    )
      ? body.evidencePhotos
      : [];
    let savedPhotos: { id: string; name: string; dataUrl: string }[] = [];
    if (photosInput.length > 0) {
      const preparedPhotos = await Promise.all(
        photosInput.map(async (p, idx) => {
          const fileName = p.name || `bukti-${idx + 1}.jpg`;
          const existingR2Key = extractR2KeyFromFileUrl(p.dataUrl);
          if (existingR2Key) {
            return {
              report_id: createdReport.id,
              file_name: fileName,
              r2_key: existingR2Key,
              file_url: p.dataUrl,
              mime_type: "image/jpeg",
              uploaded_by: sessionUser.id,
            };
          }
          const uploaded = await uploadDataUrlToR2(
            p.dataUrl,
            fileName,
            createdReport.report_number
          );
          if (uploaded) {
            return {
              report_id: createdReport.id,
              file_name: fileName,
              r2_key: uploaded.r2Key,
              file_url: uploaded.fileUrl,
              mime_type: uploaded.mimeType,
              uploaded_by: sessionUser.id,
            };
          }
          return {
            report_id: createdReport.id,
            file_name: fileName,
            r2_key: `inline/${createdReport.id}/${idx + 1}`,
            file_url: p.dataUrl,
            mime_type: "image/jpeg",
            uploaded_by: sessionUser.id,
          };
        })
      );

      const insertedPhotos = await sbInsert<{
        id: string;
        file_name: string;
        file_url: string;
      }>("report_attachments", preparedPhotos);
      savedPhotos = insertedPhotos.map((att) => ({
        id: att.id,
        name: att.file_name,
        dataUrl: att.file_url,
      }));
    }

    const [parentLinks, bodUsers] = await Promise.all([
      sbSelect<{ parent_user_id: string }>(
        "parent_students",
        `student_id=eq.${encodeURIComponent(resolvedStudent.id)}&select=parent_user_id`
      ),
      sbSelect<{ id: string }>("users", "role=eq.BOD&select=id"),
    ]);

    const notifValues: {
      user_id: string;
      report_id: string;
      title: string;
      message: string;
      is_read: boolean;
    }[] = [];

    for (const link of parentLinks) {
      notifValues.push({
        user_id: link.parent_user_id,
        report_id: createdReport.id,
        title: `Laporan Konseling Baru: ${resolvedStudent.full_name}`,
        message: `${sessionUser.fullName} menambahkan catatan konseling dengan tindakan '${createdReport.action}'.`,
        is_read: false,
      });
    }

    for (const bod of bodUsers) {
      notifValues.push({
        user_id: bod.id,
        report_id: createdReport.id,
        title: `Laporan Kasus [${createdReport.problem_level}] - ${resolvedStudent.class_name}`,
        message: `Kasus baru: ${resolvedStudent.full_name} (${resolvedStudent.class_name}) oleh ${sessionUser.fullName}.`,
        is_read: false,
      });
    }

    const createdNotifications =
      notifValues.length > 0
        ? await sbInsert<{
            id: string;
            user_id: string;
            report_id: string | null;
            title: string;
            message: string;
            is_read: boolean | null;
            created_at: string | null;
          }>("notifications", notifValues)
        : [];

    return NextResponse.json({
      report: {
        id: createdReport.id,
        reportNumber: createdReport.report_number,
        counselingDate: createdReport.counseling_date,
        studentId: resolvedStudent.id,
        studentName: resolvedStudent.full_name,
        className: resolvedStudent.class_name,
        programType: createdReport.metadata?.programType || programType,
        homeroomTeacher: resolvedStudent.homeroom_teacher,
        counselorId: sessionUser.id,
        counselorName: sessionUser.fullName,
        aspect: createdReport.aspect,
        indicator: createdReport.indicator,
        behaviorItem: createdReport.behavior_item,
        problemLevel: createdReport.problem_level,
        counselingMethod: createdReport.counseling_method,
        bapContent: createdReport.bap_content,
        counselorAdvice: createdReport.counselor_advice,
        status: createdReport.status,
        action: createdReport.action,
        evidencePhotos: savedPhotos,
        createdAt: createdReport.created_at || new Date().toISOString(),
      },
      createdStudent: createdNewStudent
        ? {
            id: resolvedStudent.id,
            nis: resolvedStudent.nis,
            fullName: resolvedStudent.full_name,
            className: resolvedStudent.class_name,
            programType: resolvedStudent.metadata?.programType || programType,
            homeroomTeacher: resolvedStudent.homeroom_teacher,
          }
        : null,
      notifications: createdNotifications.map((n) => ({
        id: n.id,
        userId: n.user_id,
        reportId: n.report_id ?? "",
        title: n.title,
        message: n.message,
        isRead: n.is_read ?? false,
        createdAt: n.created_at || new Date().toISOString(),
      })),
    });
  } catch (err) {
    console.error("[POST /api/reports]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan laporan ke Supabase." },
      { status: 500 }
    );
  }
}
