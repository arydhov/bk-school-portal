import { sbInsert, sbSelect } from "@/lib/supabase-rest";
import { hashPassword } from "@/lib/auth";
import {
  MOCK_STUDENTS,
  INITIAL_DROPDOWN_OPTIONS,
  INITIAL_REPORTS,
  INITIAL_ALUMNI,
} from "@/lib/mock-data";

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  const existingUsers = await sbSelect<{ id: string }>(
    "users",
    "select=id&limit=1"
  );
  if (existingUsers.length > 0) {
    return;
  }

  const insertedUnits = await sbInsert<{ id: string }>(
    "school_units",
    {
      code: "SMA-MAIN",
      name: "Unit Sekolah Utama",
      address: "Jl. Pendidikan No. 1",
    },
    { onConflict: "code", ignoreDuplicates: true }
  );
  const unitId = insertedUnits[0]?.id ?? null;

  if (unitId) {
    await sbInsert(
      "academic_years",
      {
        school_unit_id: unitId,
        name: "2026/2027",
        semester: "Ganjil",
        is_active: true,
      },
      { ignoreDuplicates: true }
    );
  }

  const insertedUsers = await sbInsert<{ id: string; email: string }>(
    "users",
    [
      {
        email: "javier.bk@sekolah.sch.id",
        password_hash: hashPassword("bk123"),
        full_name: "Mr. Javier S.Psi",
        role: "BK",
        phone_number: "081234567890",
      },
      {
        email: "novita.bk@sekolah.sch.id",
        password_hash: hashPassword("bk123"),
        full_name: "Novita Haryani, S.Pd",
        role: "BK",
        phone_number: "081234567891",
      },
      {
        email: "bod@sekolah.sch.id",
        password_hash: hashPassword("bod123"),
        full_name: "Dr. H. Sulaiman, M.Pd (Pimpinan Yayasan)",
        role: "BOD",
        phone_number: null,
      },
      {
        email: "ortu.zufan@gmail.com",
        password_hash: hashPassword("ortu123"),
        full_name: "Ibu Rahmawati (Wali Zufan Aji Khairan)",
        role: "WALI_MURID",
        phone_number: "081987654321",
      },
      {
        email: "ortu.cyrilla@gmail.com",
        password_hash: hashPassword("ortu123"),
        full_name: "Bapak Salsabila (Wali Cyrilla Qanita)",
        role: "WALI_MURID",
        phone_number: "081987654322",
      },
    ],
    { onConflict: "email", ignoreDuplicates: true }
  );

  if (insertedUsers.length === 0) {
    return;
  }

  const userByEmail = new Map(insertedUsers.map((u) => [u.email, u]));
  const defaultCounselor =
    userByEmail.get("javier.bk@sekolah.sch.id") || insertedUsers[0];
  const bodUser = userByEmail.get("bod@sekolah.sch.id");
  const parentZufan = userByEmail.get("ortu.zufan@gmail.com");
  const parentCyrilla = userByEmail.get("ortu.cyrilla@gmail.com");

  await Promise.all([
    sbInsert(
      "problem_aspects",
      INITIAL_DROPDOWN_OPTIONS.aspects.map((name) => ({
        name,
        created_by: defaultCounselor?.id,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "problem_indicators",
      INITIAL_DROPDOWN_OPTIONS.indicators.map((name) => ({
        name,
        created_by: defaultCounselor?.id,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "behavior_items",
      INITIAL_DROPDOWN_OPTIONS.behaviorItems.map((name) => ({
        name,
        created_by: defaultCounselor?.id,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "action_types",
      INITIAL_DROPDOWN_OPTIONS.actions.map((name) => ({
        name,
        created_by: defaultCounselor?.id,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "counseling_methods",
      INITIAL_DROPDOWN_OPTIONS.methods.map((name) => ({
        name,
        created_by: defaultCounselor?.id,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "homeroom_teachers",
      INITIAL_DROPDOWN_OPTIONS.homeroomTeachers.map((full_name) => ({
        full_name,
        created_by: defaultCounselor?.id,
      })),
      { onConflict: "full_name", ignoreDuplicates: true }
    ),
    sbInsert(
      "classes",
      INITIAL_DROPDOWN_OPTIONS.classes.map((class_name) => ({
        school_unit_id: unitId,
        grade_level: class_name.split(" ")[0] || "XII",
        class_name,
      })),
      { onConflict: "class_name", ignoreDuplicates: true }
    ),
  ]);

  const insertedStudents = await sbInsert<{ id: string; nis: string }>(
    "students",
    MOCK_STUDENTS.map((s) => ({
      school_unit_id: unitId,
      nis: s.nis,
      full_name: s.fullName,
      class_name: s.className,
      homeroom_teacher: s.homeroomTeacher,
      learning_style: s.learningStyle ?? null,
      interests: s.interests ?? null,
      career_goal: s.careerGoal ?? null,
      personality_notes: s.personalityNotes ?? null,
      achievements: s.achievements ?? null,
      parent_phone: s.parentPhone ?? null,
    })),
    { onConflict: "nis", ignoreDuplicates: true }
  );

  const studentByMockId = new Map<string, { id: string; nis: string }>();
  for (const s of MOCK_STUDENTS) {
    const match = insertedStudents.find((ins) => ins.nis === s.nis);
    if (match) studentByMockId.set(s.id, match);
  }

  const parentLinks: { parent_user_id: string; student_id: string }[] = [];
  const cyrilla = studentByMockId.get("std-1");
  const zufan = studentByMockId.get("std-3");
  if (parentZufan && zufan) {
    parentLinks.push({ parent_user_id: parentZufan.id, student_id: zufan.id });
  }
  if (parentCyrilla && cyrilla) {
    parentLinks.push({ parent_user_id: parentCyrilla.id, student_id: cyrilla.id });
  }
  if (parentLinks.length > 0) {
    await sbInsert("parent_students", parentLinks, { ignoreDuplicates: true });
  }

  const insertedReports: { mockId: string; id: string }[] = [];
  for (const rep of INITIAL_REPORTS) {
    const targetStudent = studentByMockId.get(rep.studentId);
    if (!targetStudent || !defaultCounselor) continue;

    const created = await sbInsert<{ id: string }>(
      "counseling_reports",
      {
        report_number: rep.reportNumber,
        counseling_date: rep.counselingDate,
        student_id: targetStudent.id,
        counselor_id: defaultCounselor.id,
        aspect: rep.aspect,
        indicator: rep.indicator,
        behavior_item: rep.behaviorItem,
        problem_level: rep.problemLevel,
        counseling_method: rep.counselingMethod,
        bap_content: rep.bapContent,
        counselor_advice: rep.counselorAdvice,
        status: rep.status,
        action: rep.action,
      },
      { onConflict: "report_number", ignoreDuplicates: true }
    );
    if (created[0]) insertedReports.push({ mockId: rep.id, id: created[0].id });
  }

  const heavyReport = insertedReports.find((r) => r.mockId === "rep-3");
  if (heavyReport) {
    const notifRows = [];
    if (parentZufan) {
      notifRows.push({
        user_id: parentZufan.id,
        report_id: heavyReport.id,
        title: "Laporan Konseling Baru: Zufan Aji Khairan",
        message:
          "Guru BK Mr. Javier S.Psi telah mengunggah catatan konseling dengan tindakan 'SURAT PERNYATAAN TINDAKAN'. Klik untuk membaca detail.",
        is_read: false,
      });
    }
    if (bodUser) {
      notifRows.push({
        user_id: bodUser.id,
        report_id: heavyReport.id,
        title: "Laporan Kasus [BERAT] - Kelas XI F1",
        message:
          "Terdapat penanganan kasus berstatus BERAT pada siswa Zufan Aji Khairan (XI F1). Penanganan: SURAT PERNYATAAN TINDAKAN.",
        is_read: false,
      });
    }
    if (notifRows.length > 0) {
      await sbInsert("notifications", notifRows);
    }
  }

  await sbInsert(
    "alumni_records",
    INITIAL_ALUMNI.map((a) => ({
      full_name: a.fullName,
      graduation_year: a.graduationYear,
      last_class: a.lastClass,
      pathway: a.pathway,
      institution: a.institution,
      major_or_role: a.majorOrRole,
      location: a.location,
      contact: a.contact ?? null,
      notes: a.notes ?? null,
      created_by: defaultCounselor?.id,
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
