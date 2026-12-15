import { asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  users,
  students,
  parentStudents,
  problemAspects,
  problemIndicators,
  behaviorItems,
  actionTypes,
  homeroomTeachers,
  counselingMethods,
  classes,
  counselingReports,
  reportAttachments,
  notifications,
  alumniRecords,
} from "@/lib/db/schema";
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
} from "@/types";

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

  // Load parent links & all users (names only for counselor mapping)
  const [allUsersRows, parentLinksRows, allStudentsRows] = await Promise.all([
    db.select({ id: users.id, fullName: users.fullName, role: users.role }).from(users),
    db.select().from(parentStudents),
    db.select().from(students).orderBy(asc(students.fullName)),
  ]);

  const userMap = new Map(allUsersRows.map((u) => [u.id, u]));
  const parentByStudentId = new Map<string, string>();
  for (const link of parentLinksRows) {
    parentByStudentId.set(link.studentId, link.parentUserId);
  }

  let mappedStudents: Student[] = allStudentsRows.map((s) => ({
    id: s.id,
    nis: s.nis,
    fullName: s.fullName,
    className: s.className,
    homeroomTeacher: s.homeroomTeacher,
    parentId: parentByStudentId.get(s.id),
    learningStyle: (s.learningStyle as Student["learningStyle"]) ?? undefined,
    interests: s.interests ?? undefined,
    careerGoal: s.careerGoal ?? undefined,
    personalityNotes: s.personalityNotes ?? undefined,
    achievements: s.achievements ?? undefined,
    parentPhone: s.parentPhone ?? undefined,
  }));

  if (user.role === "WALI_MURID") {
    const allowedIds = new Set(
      parentLinksRows
        .filter((l) => l.parentUserId === user.id)
        .map((l) => l.studentId)
    );
    mappedStudents = mappedStudents.filter((s) => allowedIds.has(s.id));
  }

  const studentMap = new Map(allStudentsRows.map((s) => [s.id, s]));

  // Load active counseling reports
  const reportRows = await db
    .select()
    .from(counselingReports)
    .where(isNull(counselingReports.deletedAt))
    .orderBy(desc(counselingReports.counselingDate), desc(counselingReports.createdAt));

  const visibleReportRows =
    user.role === "WALI_MURID"
      ? reportRows.filter((r) => mappedStudents.some((s) => s.id === r.studentId))
      : reportRows;

  const reportIds = visibleReportRows.map((r) => r.id);
  const attachmentRows =
    reportIds.length > 0
      ? await db
          .select()
          .from(reportAttachments)
          .where(inArray(reportAttachments.reportId, reportIds))
      : [];

  const photosByReportId = new Map<string, EvidencePhoto[]>();
  for (const att of attachmentRows) {
    const arr = photosByReportId.get(att.reportId) ?? [];
    arr.push({
      id: att.id,
      name: att.fileName,
      dataUrl: att.fileUrl,
    });
    photosByReportId.set(att.reportId, arr);
  }

  const mappedReports: CounselingReport[] = visibleReportRows.map((r) => {
    const st = studentMap.get(r.studentId);
    const counselor = userMap.get(r.counselorId);
    return {
      id: r.id,
      reportNumber: r.reportNumber,
      counselingDate: r.counselingDate,
      studentId: r.studentId,
      studentName: st?.fullName ?? "Siswa",
      className: st?.className ?? "-",
      homeroomTeacher: st?.homeroomTeacher ?? "-",
      counselorId: r.counselorId,
      counselorName: counselor?.fullName ?? "Guru BK",
      aspect: r.aspect,
      indicator: r.indicator,
      behaviorItem: r.behaviorItem,
      problemLevel: r.problemLevel as ProblemLevel,
      counselingMethod: r.counselingMethod,
      bapContent: r.bapContent,
      counselorAdvice: r.counselorAdvice,
      status: r.status as CaseStatus,
      action: r.action,
      evidencePhotos: photosByReportId.get(r.id) ?? [],
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
    };
  });

  // Load notifications
  const notifRows =
    user.role === "BK"
      ? await db.select().from(notifications).orderBy(desc(notifications.createdAt))
      : await db
          .select()
          .from(notifications)
          .where(eq(notifications.userId, user.id))
          .orderBy(desc(notifications.createdAt));

  const mappedNotifications: AppNotification[] = notifRows.map((n) => ({
    id: n.id,
    userId: n.userId,
    reportId: n.reportId ?? "",
    title: n.title,
    message: n.message,
    isRead: n.isRead ?? false,
    createdAt: n.createdAt ? n.createdAt.toISOString() : new Date().toISOString(),
  }));

  // Load dropdown options
  const [aspectRows, indicatorRows, behaviorRows, actionRows, methodRows, classRows, teacherRows, alumniRows] =
    await Promise.all([
      db.select({ name: problemAspects.name }).from(problemAspects).orderBy(asc(problemAspects.name)),
      db.select({ name: problemIndicators.name }).from(problemIndicators).orderBy(asc(problemIndicators.name)),
      db.select({ name: behaviorItems.name }).from(behaviorItems).orderBy(asc(behaviorItems.name)),
      db.select({ name: actionTypes.name }).from(actionTypes).orderBy(asc(actionTypes.name)),
      db.select({ name: counselingMethods.name }).from(counselingMethods).orderBy(asc(counselingMethods.name)),
      db.select({ className: classes.className }).from(classes).orderBy(asc(classes.className)),
      db.select({ fullName: homeroomTeachers.fullName }).from(homeroomTeachers).orderBy(asc(homeroomTeachers.fullName)),
      db.select().from(alumniRecords).orderBy(desc(alumniRecords.graduationYear), asc(alumniRecords.fullName)),
    ]);

  const dropdownOptions: DropdownOptions = {
    aspects: aspectRows.map((r) => r.name),
    indicators: indicatorRows.map((r) => r.name),
    behaviorItems: behaviorRows.map((r) => r.name),
    actions: actionRows.map((r) => r.name),
    methods: methodRows.map((r) => r.name),
    statuses: ["MONITORING", "REFERRAL", "CLEAR"],
    classes: classRows.map((r) => r.className),
    homeroomTeachers: teacherRows.map((r) => r.fullName),
  };

  const mappedAlumni: AlumniRecord[] = alumniRows.map((a) => ({
    id: a.id,
    fullName: a.fullName,
    graduationYear: a.graduationYear,
    lastClass: a.lastClass,
    pathway: a.pathway as AlumniPathway,
    institution: a.institution,
    majorOrRole: a.majorOrRole,
    location: a.location ?? "Indonesia",
    contact: a.contact ?? undefined,
    notes: a.notes ?? undefined,
  }));

  return {
    user,
    students: mappedStudents,
    reports: mappedReports,
    notifications: mappedNotifications,
    dropdownOptions,
    alumni: mappedAlumni,
  };
}
