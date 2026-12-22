import { sbSelect } from "@/lib/supabase-rest";
import { getAlumniCohort, parseAlumniNotes } from "@/lib/alumni-analytics";
import { normalizeClassOptions } from "@/lib/taxonomy";
import {
  DbCaseConferenceRow,
  DbHomeVisitRow,
  mapCaseConferenceRow,
  mapHomeVisitRow,
} from "@/lib/db/individual-record-helpers";
import type {
  User,
  UserRole,
  Student,
  CounselingReport,
  AppNotification,
  DropdownOptions,
  AlumniRecord,
  AlumniPathway,
  ProblemLevel,
  CaseStatus,
  EvidencePhoto,
  CaseConferenceRecord,
  HomeVisitReport,
} from "@/types";

interface DbStudent {
  id: string;
  nis: string;
  full_name: string;
  class_name: string;
  homeroom_teacher: string;
  learning_style: string | null;
  interests: string | null;
  career_goal: string | null;
  personality_notes: string | null;
  achievements: string | null;
  parent_phone: string | null;
  metadata?: { programType?: "FULLDAY" } | null;
}

interface DbReport {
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
  metadata?: { programType?: "FULLDAY" } | null;
  created_at: string | null;
}

interface DbAttachment {
  id: string;
  report_id: string;
  file_name: string;
  file_url: string;
}

interface DbNotification {
  id: string;
  user_id: string;
  report_id: string | null;
  title: string;
  message: string;
  is_read: boolean | null;
  created_at: string | null;
}

interface DbAlumni {
  id: string;
  full_name: string;
  graduation_year: string;
  last_class: string;
  pathway: string;
  institution: string;
  major_or_role: string;
  location: string | null;
  contact: string | null;
  notes: string | null;
}

export async function getPortalDataForUser(currentUser: {
  id: string;
  email: string;
  fullName: string;
  role: string;
  phoneNumber: string | null;
}) {
  const user: User = {
    id: currentUser.id,
    email: currentUser.email,
    fullName: currentUser.fullName,
    role: currentUser.role as UserRole,
    phoneNumber: currentUser.phoneNumber ?? undefined,
  };

  const [allUsersRows, parentLinksRows, allStudentsRows] = await Promise.all([
    sbSelect<{ id: string; full_name: string; role: string }>(
      "users",
      "select=id,full_name,role"
    ),
    sbSelect<{ parent_user_id: string; student_id: string }>(
      "parent_students",
      "select=parent_user_id,student_id"
    ),
    sbSelect<DbStudent>("students", "select=*&order=full_name.asc&limit=5000"),
  ]);

  const userMap = new Map(allUsersRows.map((u) => [u.id, u]));
  const parentByStudentId = new Map<string, string>();
  for (const link of parentLinksRows) {
    parentByStudentId.set(link.student_id, link.parent_user_id);
  }

  let mappedStudents: Student[] = allStudentsRows.map((s) => ({
    id: s.id,
    nis: s.nis,
    fullName: s.full_name,
    className: s.class_name,
    programType: "FULLDAY",
    homeroomTeacher: s.homeroom_teacher,
    parentId: parentByStudentId.get(s.id),
    learningStyle: (s.learning_style as Student["learningStyle"]) ?? undefined,
    interests: s.interests ?? undefined,
    careerGoal: s.career_goal ?? undefined,
    personalityNotes: s.personality_notes ?? undefined,
    achievements: s.achievements ?? undefined,
    parentPhone: s.parent_phone ?? undefined,
  }));

  if (user.role === "WALI_MURID") {
    const allowedIds = new Set(
      parentLinksRows
        .filter((l) => l.parent_user_id === user.id)
        .map((l) => l.student_id)
    );
    mappedStudents = mappedStudents.filter((s) => allowedIds.has(s.id));
  }

  const studentMap = new Map(allStudentsRows.map((s) => [s.id, s]));

  const reportRows = await sbSelect<DbReport>(
    "counseling_reports",
    "deleted_at=is.null&select=*&order=counseling_date.desc,created_at.desc&limit=5000"
  );

  const visibleReportRows =
    user.role === "WALI_MURID"
      ? reportRows.filter((r) => mappedStudents.some((s) => s.id === r.student_id))
      : reportRows;

  const reportIdSet = new Set(visibleReportRows.map((r) => r.id));
  const rawAttachmentRows =
    reportIdSet.size > 0
      ? await sbSelect<DbAttachment>(
          "report_attachments",
          "select=id,report_id,file_name,file_url"
        )
      : [];
  const attachmentRows = rawAttachmentRows.filter((att) =>
    reportIdSet.has(att.report_id)
  );

  const photosByReportId = new Map<string, EvidencePhoto[]>();
  for (const att of attachmentRows) {
    const arr = photosByReportId.get(att.report_id) ?? [];
    arr.push({
      id: att.id,
      name: att.file_name,
      dataUrl: att.file_url,
    });
    photosByReportId.set(att.report_id, arr);
  }

  const mappedReports: CounselingReport[] = visibleReportRows.map((r) => {
    const st = studentMap.get(r.student_id);
    const counselor = userMap.get(r.counselor_id);
    return {
      id: r.id,
      reportNumber: r.report_number,
      counselingDate: r.counseling_date,
      studentId: r.student_id,
      studentName: st?.full_name ?? "Siswa",
      className: st?.class_name ?? "-",
      programType: "FULLDAY",
      homeroomTeacher: st?.homeroom_teacher ?? "-",
      counselorId: r.counselor_id,
      counselorName: counselor?.full_name ?? "Guru BK",
      aspect: r.aspect,
      indicator: r.indicator,
      behaviorItem: r.behavior_item,
      problemLevel: r.problem_level as ProblemLevel,
      counselingMethod: r.counseling_method,
      bapContent: r.bap_content,
      counselorAdvice: r.counselor_advice,
      status: r.status as CaseStatus,
      action: r.action,
      evidencePhotos: photosByReportId.get(r.id) ?? [],
      createdAt: r.created_at || new Date().toISOString(),
    };
  });

  const notifRows =
    user.role === "BK"
      ? await sbSelect<DbNotification>(
          "notifications",
          "select=*&order=created_at.desc"
        )
      : await sbSelect<DbNotification>(
          "notifications",
          `user_id=eq.${encodeURIComponent(user.id)}&select=*&order=created_at.desc`
        );

  const mappedNotifications: AppNotification[] = notifRows.map((n) => ({
    id: n.id,
    userId: n.user_id,
    reportId: n.report_id ?? "",
    title: n.title,
    message: n.message,
    isRead: n.is_read ?? false,
    createdAt: n.created_at || new Date().toISOString(),
  }));

  const [
    aspectRows,
    indicatorRows,
    behaviorRows,
    actionRows,
    methodRows,
    classRows,
    teacherRows,
    alumniRows,
    caseConferenceRows,
    homeVisitRows,
  ] = await Promise.all([
    sbSelect<{ name: string }>("problem_aspects", "select=name&order=name.asc"),
    sbSelect<{ name: string }>("problem_indicators", "select=name&order=name.asc"),
    sbSelect<{ name: string }>("behavior_items", "select=name&order=name.asc"),
    sbSelect<{ name: string }>("action_types", "select=name&order=name.asc"),
    sbSelect<{ name: string }>("counseling_methods", "select=name&order=name.asc"),
    sbSelect<{ class_name: string }>("classes", "select=class_name&order=class_name.asc"),
    sbSelect<{ full_name: string }>("homeroom_teachers", "select=full_name&order=full_name.asc"),
    sbSelect<DbAlumni>(
      "alumni_records",
      "select=*&order=graduation_year.desc,created_at.desc,full_name.asc&limit=5000"
    ),
    user.role === "WALI_MURID"
      ? Promise.resolve([] as DbCaseConferenceRow[])
      : sbSelect<DbCaseConferenceRow>(
          "case_conferences",
          "select=*&order=primary_date.desc,created_at.desc&limit=2000"
        ),
    sbSelect<DbHomeVisitRow>(
      "home_visit_reports",
      "select=*&order=visit_date.desc,created_at.desc&limit=2000"
    ),
  ]);

  const allowedStudentIdSet = new Set(mappedStudents.map((s) => s.id));
  const mappedCaseConferences: CaseConferenceRecord[] =
    user.role === "WALI_MURID" ? [] : caseConferenceRows.map(mapCaseConferenceRow);
  const mappedHomeVisits: HomeVisitReport[] = (
    user.role === "WALI_MURID"
      ? homeVisitRows.filter((hv) => Boolean(hv.student_id && allowedStudentIdSet.has(hv.student_id)))
      : homeVisitRows
  ).map(mapHomeVisitRow);

  const dropdownOptions: DropdownOptions = {
    aspects: aspectRows.map((r) => r.name),
    indicators: indicatorRows.map((r) => r.name),
    behaviorItems: behaviorRows.map((r) => r.name),
    actions: actionRows.map((r) => r.name),
    methods: methodRows.map((r) => r.name),
    statuses: ["MONITORING", "CASE CLOSED", "REFERRAL"],
    classes: normalizeClassOptions(classRows.map((r) => r.class_name)),
    homeroomTeachers: teacherRows.map((r) => r.full_name),
  };

  const mappedAlumni: AlumniRecord[] = alumniRows.map((a) => {
    const pathway = a.pathway as AlumniPathway;
    const parsed = parseAlumniNotes(a.notes ?? undefined, pathway, a.institution);
    return {
      id: a.id,
      fullName: a.full_name,
      graduationYear: a.graduation_year,
      lastClass: a.last_class,
      pathway,
      institution: a.institution,
      majorOrRole: a.major_or_role,
      location: a.location ?? "Indonesia",
      contact: a.contact ?? undefined,
      notes: parsed.cleanNotes || undefined,
      subPathway: parsed.subPathway,
      cohort:
        getAlumniCohort({
          graduationYear: a.graduation_year,
          notes: a.notes ?? undefined,
        }) ?? undefined,
    };
  });

  return {
    user,
    students: mappedStudents,
    reports: mappedReports,
    notifications: mappedNotifications,
    dropdownOptions,
    alumni: mappedAlumni,
    caseConferences: mappedCaseConferences,
    homeVisits: mappedHomeVisits,
  };
}
