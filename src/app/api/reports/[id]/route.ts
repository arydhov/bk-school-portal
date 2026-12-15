import { NextResponse } from "next/server";
import { sbDelete, sbInsert, sbSelect, sbUpdate } from "@/lib/supabase-rest";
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
      studentId?: string;
      studentName?: string;
      className?: string;
      programType?: "FULLDAY" | "BOARDING";
      homeroomTeacher?: string;
      counselorName?: string;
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

    await Promise.all([
      className
        ? sbInsert(
            "classes",
            { grade_level: className.split(" ")[0] || "XII", class_name: className },
            { onConflict: "class_name", ignoreDuplicates: true }
          )
        : Promise.resolve(),
      homeroomTeacher
        ? sbInsert(
            "homeroom_teachers",
            { full_name: homeroomTeacher, created_by: sessionUser.id },
            { onConflict: "full_name", ignoreDuplicates: true }
          )
        : Promise.resolve(),
    ]);

    let resolvedStudent: DbStudentRow | null = null;
    if (body.studentId && UUID_REGEX.test(body.studentId)) {
      const rows = await sbSelect<DbStudentRow>(
        "students",
        `id=eq.${encodeURIComponent(body.studentId)}&select=*&limit=1`
      );
      resolvedStudent = rows[0] ?? null;
    }
    if (!resolvedStudent && studentName) {
      const rows = await sbSelect<DbStudentRow>(
        "students",
        `full_name=ilike.${encodeURIComponent(studentName)}&select=*&limit=1`
      );
      resolvedStudent = rows[0] ?? null;
    }
    let createdNewStudent = false;
    if (!resolvedStudent && studentName) {
      const inserted = await sbInsert<DbStudentRow>("students", {
        nis: String(Math.floor(20260000 + Math.random() * 89999)),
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
        : resolvedStudent?.metadata?.programType || "FULLDAY";

    const patch: Record<string, unknown> = {
      counseling_date: body.counselingDate,
      aspect: body.aspect,
      indicator: body.indicator,
      behavior_item: body.behaviorItem,
      problem_level: body.problemLevel,
      counseling_method: body.counselingMethod,
      bap_content: body.bapContent,
      counselor_advice: body.counselorAdvice,
      status: body.status,
      action: body.action,
      metadata: { programType },
      updated_at: new Date().toISOString(),
    };
    if (resolvedStudent?.id) {
      patch.student_id = resolvedStudent.id;
    }

    const updatedRows = await sbUpdate<DbReportRow>(
      "counseling_reports",
      `id=eq.${encodeURIComponent(id)}`,
      patch
    );

    const updated = updatedRows[0];
    if (!updated) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan." },
        { status: 404 }
      );
    }

    await sbDelete("report_attachments", `report_id=eq.${encodeURIComponent(id)}`);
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
              report_id: id,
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
            updated.report_number
          );
          if (uploaded) {
            return {
              report_id: id,
              file_name: fileName,
              r2_key: uploaded.r2Key,
              file_url: uploaded.fileUrl,
              mime_type: uploaded.mimeType,
              uploaded_by: sessionUser.id,
            };
          }
          return {
            report_id: id,
            file_name: fileName,
            r2_key: `inline/${id}/${idx + 1}`,
            file_url: p.dataUrl,
            mime_type: "image/jpeg",
            uploaded_by: sessionUser.id,
          };
        })
      );

      const inserted = await sbInsert<{
        id: string;
        file_name: string;
        file_url: string;
      }>("report_attachments", preparedPhotos);
      savedPhotos = inserted.map((att) => ({
        id: att.id,
        name: att.file_name,
        dataUrl: att.file_url,
      }));
    }

    return NextResponse.json({
      report: {
        id: updated.id,
        reportNumber: updated.report_number,
        counselingDate: updated.counseling_date,
        studentId: updated.student_id,
        studentName: resolvedStudent?.full_name || studentName,
        className: resolvedStudent?.class_name || className,
        programType: updated.metadata?.programType || programType,
        homeroomTeacher: resolvedStudent?.homeroom_teacher || homeroomTeacher,
        counselorId: updated.counselor_id,
        counselorName: body.counselorName || sessionUser.fullName,
        aspect: updated.aspect,
        indicator: updated.indicator,
        behaviorItem: updated.behavior_item,
        problemLevel: updated.problem_level,
        counselingMethod: updated.counseling_method,
        bapContent: updated.bap_content,
        counselorAdvice: updated.counselor_advice,
        status: updated.status,
        action: updated.action,
        evidencePhotos: savedPhotos,
        createdAt: updated.created_at || new Date().toISOString(),
      },
      createdStudent:
        createdNewStudent && resolvedStudent
          ? {
              id: resolvedStudent.id,
              nis: resolvedStudent.nis,
              fullName: resolvedStudent.full_name,
              className: resolvedStudent.class_name,
              programType: resolvedStudent.metadata?.programType || programType,
              homeroomTeacher: resolvedStudent.homeroom_teacher,
            }
          : null,
    });
  } catch (err) {
    console.error("[PUT /api/reports/[id]]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui laporan." },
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
    await sbUpdate("counseling_reports", `id=eq.${encodeURIComponent(id)}`, {
      deleted_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/reports/[id]]", err);
    return NextResponse.json(
      { error: "Gagal menghapus laporan." },
      { status: 500 }
    );
  }
}
