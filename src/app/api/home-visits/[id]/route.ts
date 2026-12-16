import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { sbDelete, sbSelect, sbUpdate } from "@/lib/supabase-rest";
import {
  DbHomeVisitRow,
  mapHomeVisitRow,
  resolveHomeVisitPhotos,
} from "@/lib/db/individual-record-helpers";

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
    const body = (await req.json()) as {
      studentId?: string;
      studentName?: string;
      classSemester?: string;
      nisNisn?: string;
      gender?: string;
      homeAddress?: string;
      parentName?: string;
      parentPhone?: string;
      serviceField?: string;
      serviceFunction?: string;
      visitDate?: string;
      duration?: string;
      participants?: string;
      familyMet?: string;
      problemOverview?: string;
      studentCounselingNotes?: string;
      parentResponse?: string;
      processEvaluation?: string;
      followUpPlan?: string;
      evidencePhotos?: { id?: string; name?: string; dataUrl: string }[];
      documentLocation?: string;
      principalName?: string;
      counselorName?: string;
    };

    const studentName = String(body.studentName || "").trim();
    let resolvedStudentId: string | null =
      body.studentId && UUID_REGEX.test(body.studentId) ? body.studentId : null;
    if (!resolvedStudentId && studentName) {
      const found = await sbSelect<{ id: string }>(
        "students",
        `full_name=ilike.${encodeURIComponent(studentName)}&select=id&limit=1`
      );
      resolvedStudentId = found[0]?.id ?? null;
    }

    const savedPhotos = await resolveHomeVisitPhotos(body.evidencePhotos || []);

    const updatedRows = await sbUpdate<DbHomeVisitRow>(
      "home_visit_reports",
      `id=eq.${encodeURIComponent(id)}`,
      {
        student_id: resolvedStudentId,
        student_name: studentName,
        class_semester: String(body.classSemester || "-").trim(),
        nis_nisn: body.nisNisn?.trim() || null,
        gender: String(body.gender || "Laki-laki").trim(),
        home_address: String(body.homeAddress || "-").trim(),
        parent_name: String(body.parentName || "-").trim(),
        parent_phone: body.parentPhone?.trim() || null,
        service_field: String(body.serviceField || "Pribadi / Sosial").trim(),
        service_function: String(
          body.serviceFunction || "Pengentasan / Pemahaman / Pencegahan / Perbaikan"
        ).trim(),
        visit_date:
          String(body.visitDate || "").trim() ||
          new Date().toISOString().split("T")[0],
        duration: String(body.duration || "2 jam").trim(),
        participants: String(body.participants || "Guru BK, Wali Kelas").trim(),
        family_met: String(body.familyMet || "Orang Tua / Wali").trim(),
        problem_overview: String(body.problemOverview || "").trim(),
        student_counseling_notes: String(
          body.studentCounselingNotes || "-"
        ).trim(),
        parent_response: String(body.parentResponse || "-").trim(),
        process_evaluation: String(body.processEvaluation || "-").trim(),
        follow_up_plan: String(body.followUpPlan || "-").trim(),
        evidence_photos: savedPhotos,
        document_location: String(
          body.documentLocation || "Tangerang Selatan"
        ).trim(),
        principal_name: String(
          body.principalName || "Dwi Kurniawati, S.Pd., Gr."
        ).trim(),
        counselor_name: String(
          body.counselorName || sessionUser.fullName
        ).trim(),
        updated_at: new Date().toISOString(),
      }
    );

    const updated = updatedRows[0];
    if (!updated) {
      return NextResponse.json(
        { error: "Laporan home visit tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ homeVisit: mapHomeVisitRow(updated) });
  } catch (err) {
    console.error("[PUT /api/home-visits/[id]]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui laporan home visit." },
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
    await sbDelete("home_visit_reports", `id=eq.${encodeURIComponent(id)}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/home-visits/[id]]", err);
    return NextResponse.json(
      { error: "Gagal menghapus laporan home visit." },
      { status: 500 }
    );
  }
}
