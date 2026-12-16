import { extractR2KeyFromFileUrl, uploadDataUrlToR2 } from "@/lib/storage/r2";
import type {
  BapSessionItem,
  CaseConferenceRecord,
  EvidencePhoto,
  HomeVisitReport,
} from "@/types";

export interface DbCaseConferenceRow {
  id: string;
  record_number: string;
  title: string;
  meeting_dates: string;
  primary_date: string;
  student_names: string;
  classes_involved: string;
  involved_parties: string;
  case_articles: string;
  examiner: string;
  chronology: string;
  bap_sessions: BapSessionItem[] | null;
  case_timeline: string;
  psychological_impact: string | null;
  supporting_evidence: string | null;
  preventive_actions: string | null;
  verdict_analysis: string;
  conclusion: string;
  recommendations: string;
  status: string;
  document_location: string | null;
  document_date: string;
  principal_name: string | null;
  counselor_name: string | null;
  created_at: string | null;
}

export interface DbHomeVisitRow {
  id: string;
  visit_number: string;
  student_id: string | null;
  student_name: string;
  class_semester: string;
  nis_nisn: string | null;
  gender: string | null;
  home_address: string;
  parent_name: string;
  parent_phone: string | null;
  service_field: string;
  service_function: string;
  visit_date: string;
  duration: string;
  participants: string;
  family_met: string;
  problem_overview: string;
  student_counseling_notes: string;
  parent_response: string;
  process_evaluation: string;
  follow_up_plan: string;
  evidence_photos: EvidencePhoto[] | null;
  document_location: string | null;
  principal_name: string | null;
  counselor_name: string | null;
  created_at: string | null;
}

export function mapCaseConferenceRow(row: DbCaseConferenceRow): CaseConferenceRecord {
  return {
    id: row.id,
    recordNumber: row.record_number,
    title: row.title,
    meetingDates: row.meeting_dates,
    primaryDate: row.primary_date,
    studentNames: row.student_names,
    classesInvolved: row.classes_involved,
    involvedParties: row.involved_parties,
    caseArticles: row.case_articles,
    examiner: row.examiner,
    chronology: row.chronology,
    bapSessions: Array.isArray(row.bap_sessions) ? row.bap_sessions : [],
    caseTimeline: row.case_timeline,
    psychologicalImpact: row.psychological_impact ?? undefined,
    supportingEvidence: row.supporting_evidence ?? undefined,
    preventiveActions: row.preventive_actions ?? undefined,
    verdictAnalysis: row.verdict_analysis,
    conclusion: row.conclusion,
    recommendations: row.recommendations,
    status: row.status,
    documentLocation: row.document_location || "Tangerang Selatan",
    documentDate: row.document_date,
    principalName: row.principal_name || "Dwi Kurniawati, S.Pd., Gr.",
    counselorName: row.counselor_name || "Janice Omar Javier, S.Psi.",
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export function mapHomeVisitRow(row: DbHomeVisitRow): HomeVisitReport {
  return {
    id: row.id,
    visitNumber: row.visit_number,
    studentId: row.student_id ?? undefined,
    studentName: row.student_name,
    classSemester: row.class_semester,
    nisNisn: row.nis_nisn ?? undefined,
    gender: row.gender || "Laki-laki",
    homeAddress: row.home_address,
    parentName: row.parent_name,
    parentPhone: row.parent_phone ?? undefined,
    serviceField: row.service_field || "Pribadi / Sosial",
    serviceFunction:
      row.service_function || "Pengentasan / Pemahaman / Pencegahan / Perbaikan",
    visitDate: row.visit_date,
    duration: row.duration,
    participants: row.participants,
    familyMet: row.family_met,
    problemOverview: row.problem_overview,
    studentCounselingNotes: row.student_counseling_notes,
    parentResponse: row.parent_response,
    processEvaluation: row.process_evaluation,
    followUpPlan: row.follow_up_plan,
    evidencePhotos: Array.isArray(row.evidence_photos) ? row.evidence_photos : [],
    documentLocation: row.document_location || "Tangerang Selatan",
    principalName: row.principal_name || "Dwi Kurniawati, S.Pd., Gr.",
    counselorName: row.counselor_name || "Janice Omar Javier, S.Psi.",
    createdAt: row.created_at || new Date().toISOString(),
  };
}

/** Uploads newly attached base64 photos to Cloudflare R2 while preserving existing R2 links. */
export async function resolveHomeVisitPhotos(
  photosInput: { id?: string; name?: string; dataUrl: string }[]
): Promise<EvidencePhoto[]> {
  if (!Array.isArray(photosInput) || photosInput.length === 0) return [];
  const prepared = await Promise.all(
    photosInput.map(async (p, idx) => {
      const name = p.name || `home-visit-foto-${idx + 1}.jpg`;
      if (!p.dataUrl) return null;
      const existingR2Key = extractR2KeyFromFileUrl(p.dataUrl);
      if (existingR2Key) {
        return {
          id: p.id || `r2-hv-${Date.now()}-${idx}`,
          name,
          dataUrl: p.dataUrl,
        };
      }
      const uploaded = await uploadDataUrlToR2(p.dataUrl, name, "home-visits");
      if (uploaded) {
        return {
          id: p.id || `r2-hv-${Date.now()}-${idx}`,
          name,
          dataUrl: uploaded.fileUrl,
        };
      }
      return {
        id: p.id || `hv-photo-${Date.now()}-${idx}`,
        name,
        dataUrl: p.dataUrl,
      };
    })
  );
  return prepared.filter((item): item is EvidencePhoto => Boolean(item));
}
