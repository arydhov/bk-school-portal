import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { sbInsert, sbSelect } from "@/lib/supabase-rest";
import {
  DbHomeVisitRow,
  mapHomeVisitRow,
  resolveHomeVisitPhotos,
} from "@/lib/db/individual-record-helpers";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = (await req.json()) as {
      visitNumber?: string;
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
    const visitDate =
      String(body.visitDate || "").trim() ||
      new Date().toISOString().split("T")[0];
    const problemOverview = String(body.problemOverview || "").trim();

    if (!studentName || !problemOverview) {
      return NextResponse.json(
        { error: "Nama siswa dan gambaran permasalahan wajib diisi." },
        { status: 400 }
      );
    }

    let resolvedStudentId: string | null =
      body.studentId && UUID_REGEX.test(body.studentId) ? body.studentId : null;
    if (!resolvedStudentId) {
      const found = await sbSelect<{ id: string }>(
        "students",
        `full_name=ilike.${encodeURIComponent(studentName)}&select=id&limit=1`
      );
      resolvedStudentId = found[0]?.id ?? null;
    }

    let visitNumber = String(body.visitNumber || "").trim();
    if (!visitNumber) {
      const existing = await sbSelect<{ id: string }>(
        "home_visit_reports",
        "select=id"
      );
      const ym = visitDate.slice(0, 7).replace("-", "/");
      visitNumber = `HV/${ym}/${String(existing.length + 1).padStart(3, "0")}`;
    }

    const savedPhotos = await resolveHomeVisitPhotos(body.evidencePhotos || []);

    const [created] = await sbInsert<DbHomeVisitRow>("home_visit_reports", {
      visit_number: visitNumber,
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
      visit_date: visitDate,
      duration: String(body.duration || "2 jam").trim(),
      participants: String(body.participants || "Guru BK, Wali Kelas").trim(),
      family_met: String(body.familyMet || "Orang Tua / Wali").trim(),
      problem_overview: problemOverview,
      student_counseling_notes: String(body.studentCounselingNotes || "-").trim(),
      parent_response: String(body.parentResponse || "-").trim(),
      process_evaluation: String(body.processEvaluation || "-").trim(),
      follow_up_plan: String(body.followUpPlan || "-").trim(),
      evidence_photos: savedPhotos,
      document_location: String(body.documentLocation || "Tangerang Selatan").trim(),
      principal_name: String(
        body.principalName || "Dwi Kurniawati, S.Pd., Gr."
      ).trim(),
      counselor_name: String(
        body.counselorName || sessionUser.fullName
      ).trim(),
      created_by: sessionUser.id,
    });

    return NextResponse.json({ homeVisit: mapHomeVisitRow(created) });
  } catch (err) {
    console.error("[POST /api/home-visits]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan laporan home visit." },
      { status: 500 }
    );
  }
}
