import { db } from "@/lib/db";
import {
  schoolUnits,
  academicYears,
  classes,
  users,
  students,
  parentStudents,
  problemAspects,
  problemIndicators,
  behaviorItems,
  actionTypes,
  homeroomTeachers,
  counselingMethods,
  counselingReports,
  notifications,
  alumniRecords,
} from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth";
import {
  MOCK_STUDENTS,
  INITIAL_DROPDOWN_OPTIONS,
  INITIAL_REPORTS,
  INITIAL_ALUMNI,
} from "@/lib/mock-data";

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  const existingUsers = await db.select({ id: users.id }).from(users).limit(1);
  if (existingUsers.length > 0) {
    return;
  }

  // 1. Default School Unit & Academic Year
  const [unit] = await db
    .insert(schoolUnits)
    .values({
      code: "SMA-MAIN",
      name: "Unit Sekolah Utama",
      address: "Jl. Pendidikan No. 1",
    })
    .onConflictDoNothing()
    .returning();

  if (unit) {
    await db
      .insert(academicYears)
      .values({
        schoolUnitId: unit.id,
        name: "2026/2027",
        semester: "Ganjil",
        isActive: true,
      })
      .onConflictDoNothing();
  }

  // 2. Seed Users
  const seedUsersData = [
    {
      email: "javier.bk@sekolah.sch.id",
      passwordHash: hashPassword("bk123"),
      fullName: "Mr. Javier S.Psi",
      role: "BK",
      phoneNumber: "081234567890",
    },
    {
      email: "novita.bk@sekolah.sch.id",
      passwordHash: hashPassword("bk123"),
      fullName: "Novita Haryani, S.Pd",
      role: "BK",
      phoneNumber: "081234567891",
    },
    {
      email: "bod@sekolah.sch.id",
      passwordHash: hashPassword("bod123"),
      fullName: "Dr. H. Sulaiman, M.Pd (Pimpinan Yayasan)",
      role: "BOD",
      phoneNumber: null,
    },
    {
      email: "ortu.zufan@gmail.com",
      passwordHash: hashPassword("ortu123"),
      fullName: "Ibu Rahmawati (Wali Zufan Aji Khairan)",
      role: "WALI_MURID",
      phoneNumber: "081987654321",
    },
    {
      email: "ortu.cyrilla@gmail.com",
      passwordHash: hashPassword("ortu123"),
      fullName: "Bapak Salsabila (Wali Cyrilla Qanita)",
      role: "WALI_MURID",
      phoneNumber: "081987654322",
    },
  ];

  const insertedUsers = await db
    .insert(users)
    .values(seedUsersData)
    .onConflictDoNothing()
    .returning();

  // Another concurrent worker already seeded the database
  if (insertedUsers.length === 0) {
    return;
  }

  const userByEmail = new Map(insertedUsers.map((u) => [u.email, u]));
  const defaultCounselor = userByEmail.get("javier.bk@sekolah.sch.id") || insertedUsers[0];
  const bodUser = userByEmail.get("bod@sekolah.sch.id");
  const parentZufan = userByEmail.get("ortu.zufan@gmail.com");
  const parentCyrilla = userByEmail.get("ortu.cyrilla@gmail.com");

  // 3. Seed Dropdown Master Data
  await db
    .insert(problemAspects)
    .values(
      INITIAL_DROPDOWN_OPTIONS.aspects.map((name) => ({
        name,
        createdBy: defaultCounselor?.id,
      }))
    )
    .onConflictDoNothing();

  await db
    .insert(problemIndicators)
    .values(
      INITIAL_DROPDOWN_OPTIONS.indicators.map((name) => ({
        name,
        createdBy: defaultCounselor?.id,
      }))
    )
    .onConflictDoNothing();

  await db
    .insert(behaviorItems)
    .values(
      INITIAL_DROPDOWN_OPTIONS.behaviorItems.map((name) => ({
        name,
        createdBy: defaultCounselor?.id,
      }))
    )
    .onConflictDoNothing();

  await db
    .insert(actionTypes)
    .values(
      INITIAL_DROPDOWN_OPTIONS.actions.map((name) => ({
        name,
        createdBy: defaultCounselor?.id,
      }))
    )
    .onConflictDoNothing();

  await db
    .insert(counselingMethods)
    .values(
      INITIAL_DROPDOWN_OPTIONS.methods.map((name) => ({
        name,
        createdBy: defaultCounselor?.id,
      }))
    )
    .onConflictDoNothing();

  await db
    .insert(homeroomTeachers)
    .values(
      INITIAL_DROPDOWN_OPTIONS.homeroomTeachers.map((fullName) => ({
        fullName,
        createdBy: defaultCounselor?.id,
      }))
    )
    .onConflictDoNothing();

  await db
    .insert(classes)
    .values(
      INITIAL_DROPDOWN_OPTIONS.classes.map((className) => ({
        schoolUnitId: unit?.id,
        gradeLevel: className.split(" ")[0] || "XII",
        className,
      }))
    )
    .onConflictDoNothing();

  // 4. Seed Students & Parent Relations
  const insertedStudents = await db
    .insert(students)
    .values(
      MOCK_STUDENTS.map((s) => ({
        schoolUnitId: unit?.id,
        nis: s.nis,
        fullName: s.fullName,
        className: s.className,
        homeroomTeacher: s.homeroomTeacher,
        learningStyle: s.learningStyle,
        interests: s.interests,
        careerGoal: s.careerGoal,
        personalityNotes: s.personalityNotes,
        achievements: s.achievements,
        parentPhone: s.parentPhone,
      }))
    )
    .onConflictDoNothing()
    .returning();

  const studentByMockId = new Map<string, (typeof insertedStudents)[0]>();
  for (const s of MOCK_STUDENTS) {
    const match = insertedStudents.find((ins) => ins.nis === s.nis);
    if (match) studentByMockId.set(s.id, match);
  }

  const cyrilla = studentByMockId.get("std-1");
  const zufan = studentByMockId.get("std-3");

  const parentLinks: { parentUserId: string; studentId: string }[] = [];
  if (parentZufan && zufan) {
    parentLinks.push({ parentUserId: parentZufan.id, studentId: zufan.id });
  }
  if (parentCyrilla && cyrilla) {
    parentLinks.push({ parentUserId: parentCyrilla.id, studentId: cyrilla.id });
  }
  if (parentLinks.length > 0) {
    await db.insert(parentStudents).values(parentLinks).onConflictDoNothing();
  }

  // 5. Seed Initial Counseling Reports
  const insertedReports = [];
  for (const rep of INITIAL_REPORTS) {
    const targetStudent = studentByMockId.get(rep.studentId);
    if (!targetStudent || !defaultCounselor) continue;

    const [createdRep] = await db
      .insert(counselingReports)
      .values({
        reportNumber: rep.reportNumber,
        counselingDate: rep.counselingDate,
        studentId: targetStudent.id,
        counselorId: defaultCounselor.id,
        aspect: rep.aspect,
        indicator: rep.indicator,
        behaviorItem: rep.behaviorItem,
        problemLevel: rep.problemLevel,
        counselingMethod: rep.counselingMethod,
        bapContent: rep.bapContent,
        counselorAdvice: rep.counselorAdvice,
        status: rep.status,
        action: rep.action,
      })
      .onConflictDoNothing()
      .returning();

    if (createdRep) insertedReports.push({ mockId: rep.id, created: createdRep });
  }

  // 6. Seed Initial Notifications (for report rep-3)
  const heavyReport = insertedReports.find((r) => r.mockId === "rep-3")?.created;
  if (heavyReport) {
    const notifRows = [];
    if (parentZufan) {
      notifRows.push({
        userId: parentZufan.id,
        reportId: heavyReport.id,
        title: "Laporan Konseling Baru: Zufan Aji Khairan",
        message:
          "Guru BK Mr. Javier S.Psi telah mengunggah catatan konseling dengan tindakan 'SURAT PERNYATAAN TINDAKAN'. Klik untuk membaca detail.",
        isRead: false,
      });
    }
    if (bodUser) {
      notifRows.push({
        userId: bodUser.id,
        reportId: heavyReport.id,
        title: "Laporan Kasus [BERAT] - Kelas XI F1",
        message:
          "Terdapat penanganan kasus berstatus BERAT pada siswa Zufan Aji Khairan (XI F1). Penanganan: SURAT PERNYATAAN TINDAKAN.",
        isRead: false,
      });
    }
    if (notifRows.length > 0) {
      await db.insert(notifications).values(notifRows);
    }
  }

  // 7. Seed Initial Alumni Records
  await db.insert(alumniRecords).values(
    INITIAL_ALUMNI.map((a) => ({
      fullName: a.fullName,
      graduationYear: a.graduationYear,
      lastClass: a.lastClass,
      pathway: a.pathway,
      institution: a.institution,
      majorOrRole: a.majorOrRole,
      location: a.location,
      contact: a.contact,
      notes: a.notes,
      createdBy: defaultCounselor?.id,
    }))
  );
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
