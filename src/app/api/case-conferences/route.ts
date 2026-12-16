import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { sbInsert, sbSelect } from "@/lib/supabase-rest";
import {
  DbCaseConferenceRow,
  mapCaseConferenceRow,
} from "@/lib/db/individual-record-helpers";
import type { BapSessionItem } from "@/types";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = (await req.json()) as {
      recordNumber?: string;
      title?: string;
      meetingDates?: string;
      primaryDate?: string;
      studentNames?: string;
      classesInvolved?: string;
      involvedParties?: string;
      caseArticles?: string;
      examiner?: string;
      chronology?: string;
      bapSessions?: BapSessionItem[];
      caseTimeline?: string;
      psychologicalImpact?: string;
      supportingEvidence?: string;
      preventiveActions?: string;
      verdictAnalysis?: string;
      conclusion?: string;
      recommendations?: string;
      status?: string;
      documentLocation?: string;
      documentDate?: string;
      principalName?: string;
      counselorName?: string;
    };

    const title = String(
      body.title || "Follow Up dan Pengembangan Tindakan Pelanggaran Siswa"
    ).trim();
    const meetingDates = String(body.meetingDates || "").trim();
    const primaryDate =
      String(body.primaryDate || "").trim() ||
      new Date().toISOString().split("T")[0];
    const studentNames = String(body.studentNames || "").trim();
    const chronology = String(body.chronology || "").trim();

    if (!meetingDates || !studentNames || !chronology) {
      return NextResponse.json(
        { error: "Tanggal meeting, daftar siswa, dan kronologi wajib diisi." },
        { status: 400 }
      );
    }

    let recordNumber = String(body.recordNumber || "").trim();
    if (!recordNumber) {
      const existing = await sbSelect<{ id: string }>(
        "case_conferences",
        "select=id"
      );
      const ym = primaryDate.slice(0, 7).replace("-", "/");
      recordNumber = `CC/${ym}/${String(existing.length + 1).padStart(3, "0")}`;
    }

    const [created] = await sbInsert<DbCaseConferenceRow>("case_conferences", {
      record_number: recordNumber,
      title,
      meeting_dates: meetingDates,
      primary_date: primaryDate,
      student_names: studentNames,
      classes_involved: String(body.classesInvolved || "-").trim(),
      involved_parties: String(body.involvedParties || "-").trim(),
      case_articles: String(body.caseArticles || "-").trim(),
      examiner: String(body.examiner || sessionUser.fullName).trim(),
      chronology,
      bap_sessions: Array.isArray(body.bapSessions) ? body.bapSessions : [],
      case_timeline: String(body.caseTimeline || "-").trim(),
      psychological_impact: body.psychologicalImpact?.trim() || null,
      supporting_evidence: body.supportingEvidence?.trim() || null,
      preventive_actions: body.preventiveActions?.trim() || null,
      verdict_analysis: String(body.verdictAnalysis || "-").trim(),
      conclusion: String(body.conclusion || "-").trim(),
      recommendations: String(body.recommendations || "-").trim(),
      status: String(body.status || "MONITORING").trim(),
      document_location: String(body.documentLocation || "Tangerang Selatan").trim(),
      document_date: String(body.documentDate || primaryDate).trim(),
      principal_name: String(
        body.principalName || "Dwi Kurniawati, S.Pd., Gr."
      ).trim(),
      counselor_name: String(
        body.counselorName || sessionUser.fullName
      ).trim(),
      created_by: sessionUser.id,
    });

    return NextResponse.json({ caseConference: mapCaseConferenceRow(created) });
  } catch (err) {
    console.error("[POST /api/case-conferences]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan berita acara rapat kasus." },
      { status: 500 }
    );
  }
}
