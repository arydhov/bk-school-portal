import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { sbDelete, sbUpdate } from "@/lib/supabase-rest";
import {
  DbCaseConferenceRow,
  mapCaseConferenceRow,
} from "@/lib/db/individual-record-helpers";
import type { BapSessionItem } from "@/types";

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

    const updatedRows = await sbUpdate<DbCaseConferenceRow>(
      "case_conferences",
      `id=eq.${encodeURIComponent(id)}`,
      {
        title: String(
          body.title || "Follow Up dan Pengembangan Tindakan Pelanggaran Siswa"
        ).trim(),
        meeting_dates: String(body.meetingDates || "").trim(),
        primary_date:
          String(body.primaryDate || "").trim() ||
          new Date().toISOString().split("T")[0],
        student_names: String(body.studentNames || "").trim(),
        classes_involved: String(body.classesInvolved || "-").trim(),
        involved_parties: String(body.involvedParties || "-").trim(),
        case_articles: String(body.caseArticles || "-").trim(),
        examiner: String(body.examiner || sessionUser.fullName).trim(),
        chronology: String(body.chronology || "").trim(),
        bap_sessions: Array.isArray(body.bapSessions) ? body.bapSessions : [],
        case_timeline: String(body.caseTimeline || "-").trim(),
        psychological_impact: body.psychologicalImpact?.trim() || null,
        supporting_evidence: body.supportingEvidence?.trim() || null,
        preventive_actions: body.preventiveActions?.trim() || null,
        verdict_analysis: String(body.verdictAnalysis || "-").trim(),
        conclusion: String(body.conclusion || "-").trim(),
        recommendations: String(body.recommendations || "-").trim(),
        status: String(body.status || "MONITORING").trim(),
        document_location: String(
          body.documentLocation || "Tangerang Selatan"
        ).trim(),
        document_date: String(
          body.documentDate || body.primaryDate || new Date().toISOString().split("T")[0]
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
        { error: "Berita acara tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ caseConference: mapCaseConferenceRow(updated) });
  } catch (err) {
    console.error("[PUT /api/case-conferences/[id]]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui berita acara rapat." },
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
    await sbDelete("case_conferences", `id=eq.${encodeURIComponent(id)}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/case-conferences/[id]]", err);
    return NextResponse.json(
      { error: "Gagal menghapus berita acara rapat." },
      { status: 500 }
    );
  }
}
