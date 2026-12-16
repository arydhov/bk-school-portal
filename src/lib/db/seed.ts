import { sbInsert, sbSelect } from "@/lib/supabase-rest";
import { hashPassword } from "@/lib/auth";
import {
  MOCK_STUDENTS,
  INITIAL_DROPDOWN_OPTIONS,
  INITIAL_REPORTS,
  INITIAL_ALUMNI,
} from "@/lib/mock-data";

let seedPromise: Promise<void> | null = null;

async function syncOfficialTaxonomyAndDemoSemester() {
  const [bkUsers, units] = await Promise.all([
    sbSelect<{ id: string }>("users", "role=eq.BK&select=id&limit=1"),
    sbSelect<{ id: string }>("school_units", "select=id&limit=1"),
  ]);
  const counselorId = bkUsers[0]?.id ?? null;
  const unitId = units[0]?.id ?? null;

  await Promise.all([
    sbInsert(
      "problem_aspects",
      INITIAL_DROPDOWN_OPTIONS.aspects.map((name) => ({
        name,
        created_by: counselorId,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "problem_indicators",
      INITIAL_DROPDOWN_OPTIONS.indicators.map((name) => ({
        name,
        created_by: counselorId,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "behavior_items",
      INITIAL_DROPDOWN_OPTIONS.behaviorItems.map((name) => ({
        name,
        created_by: counselorId,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "action_types",
      INITIAL_DROPDOWN_OPTIONS.actions.map((name) => ({
        name,
        created_by: counselorId,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "counseling_methods",
      INITIAL_DROPDOWN_OPTIONS.methods.map((name) => ({
        name,
        created_by: counselorId,
      })),
      { onConflict: "name", ignoreDuplicates: true }
    ),
    sbInsert(
      "homeroom_teachers",
      INITIAL_DROPDOWN_OPTIONS.homeroomTeachers.map((full_name) => ({
        full_name,
        created_by: counselorId,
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

  if (!counselorId) return;

  const existingAlumni = await sbSelect<{
    id: string;
    full_name: string;
    graduation_year: string;
  }>("alumni_records", "select=id,full_name,graduation_year&limit=45");
  if (existingAlumni.length <= 10) {
    const existingKeys = new Set(
      existingAlumni.map((a) => `${a.full_name.trim().toLowerCase()}::${a.graduation_year}`)
    );
    const missingDemoAlumni = INITIAL_ALUMNI.filter(
      (a) => !existingKeys.has(`${a.fullName.trim().toLowerCase()}::${a.graduationYear}`)
    );
    if (missingDemoAlumni.length > 0) {
      await sbInsert(
        "alumni_records",
        missingDemoAlumni.map((a) => ({
          full_name: a.fullName,
          graduation_year: a.graduationYear,
          last_class: a.lastClass,
          pathway: a.pathway,
          institution: a.institution,
          major_or_role: a.majorOrRole,
          location: a.location,
          contact: a.contact ?? null,
          notes: a.notes ?? null,
          created_by: counselorId,
        }))
      );
    }
  }

  const existingReports = await sbSelect<{ id: string }>(
    "counseling_reports",
    "deleted_at=is.null&select=id&limit=6"
  );
  if (existingReports.length > 4) return;

  const demoStudents = [
    {
      nis: "20269001",
      full_name: "Rafi Pratama (Simulasi)",
      class_name: "X A",
      homeroom_teacher: "Desy Lusiana, S.Pd.",
      learning_style: "Kinestetik",
      interests: "Robotika & Olahraga",
      career_goal: "Teknik Mesin ITS / ITB",
      metadata: { programType: "FULLDAY" },
    },
    {
      nis: "20269002",
      full_name: "Alya Khairunnisa (Simulasi)",
      class_name: "X B",
      homeroom_teacher: "Icmi Kartikasari, S.Pd. Si, Gr.",
      learning_style: "Visual",
      interests: "Kedokteran & Riset Biologi",
      career_goal: "Kedokteran UI / UNAIR",
      metadata: { programType: "BOARDING" },
    },
    {
      nis: "20269003",
      full_name: "Nabila Azzahra (Simulasi)",
      class_name: "XI F2",
      homeroom_teacher: "Hani Pertiwi Hermawan, S.Pd., Gr.",
      learning_style: "Auditori",
      interests: "Psikologi & Debat Bahasa Inggris",
      career_goal: "Psikologi UNPAD / UI",
      metadata: { programType: "FULLDAY" },
    },
    {
      nis: "20269004",
      full_name: "Farel Haidar (Simulasi)",
      class_name: "XI F3",
      homeroom_teacher: "Muhammad Fuadiy, Lc., M.Ag., Gr.",
      learning_style: "Campuran",
      interests: "Tahfidz & Ekonomi Islam",
      career_goal: "Ekonomi Bisnis UGM / UNDIP",
      metadata: { programType: "BOARDING" },
    },
    {
      nis: "20269005",
      full_name: "Keisha Safitri (Simulasi)",
      class_name: "XII F2",
      homeroom_teacher: "Choerunissa, S.Pd., Gr.",
      learning_style: "Visual",
      interests: "Desain Produk & Komunikasi",
      career_goal: "FSRD ITB / Ilmu Komunikasi UNPAD",
      metadata: { programType: "FULLDAY" },
    },
    {
      nis: "20269006",
      full_name: "Daffa Maulana (Simulasi)",
      class_name: "XII F4",
      homeroom_teacher: "Dedi Sutendi, S.Th.I., Gr.",
      learning_style: "Kinestetik",
      interests: "Teknik Elektro & Energi",
      career_goal: "STEI ITB / NTU Singapura",
      metadata: { programType: "BOARDING" },
    },
  ];

  const insertedDemoStudents = await sbInsert<{ id: string; nis: string }>(
    "students",
    demoStudents.map((s) => ({ ...s, school_unit_id: unitId })),
    { onConflict: "nis", ignoreDuplicates: true }
  );

  const allDemoRows = await sbSelect<{ id: string; nis: string }>(
    "students",
    "nis=in.(20269001,20269002,20269003,20269004,20269005,20269006)&select=id,nis"
  );
  const demoByNis = new Map(
    [...insertedDemoStudents, ...allDemoRows].map((s) => [s.nis, s.id])
  );

  const sampleSemesterReports = [
    {
      report_number: "BK/2026/08/001",
      counseling_date: "2026-08-05",
      nis: "20269001",
      aspect: "PRIBADI",
      indicator: "UNDICIPLINE ( UD )",
      behavior_item: "Terlambat datang kesekolah",
      problem_level: "RINGAN",
      counseling_method: "INDIVIDUAL",
      bap_content: "Siswa simulasi tercatat terlambat datang ke sekolah pada pagi hari (07.18 WIB) dikarenakan kemacetan.",
      counselor_advice: "Diberikan pembinaan manajemen waktu dan target hadir 10 menit sebelum bel masuk.",
      status: "CASE CLOSED",
      action: "NASIHAT",
      programType: "FULLDAY",
    },
    {
      report_number: "BK/2026/08/002",
      counseling_date: "2026-08-12",
      nis: "20269002",
      aspect: "PRIBADI",
      indicator: "UNDICIPLINE ( UD )",
      behavior_item: "Praduga membawa/menggunakan gawai tanpa izin",
      problem_level: "SEDANG",
      counseling_method: "INDIVIDUAL",
      bap_content: "Ditemukan membawa gawai tambahan saat kegiatan asrama/sekolah tanpa izin pembina Ma'had.",
      counselor_advice: "Penitipan sementara gawai di kantor BK dan penandatanganan Surat Komitmen Gawai bersama wali.",
      status: "CASE CLOSED",
      action: "SURAT KOMITMEN GAWAI",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/08/003",
      counseling_date: "2026-08-19",
      nis: "20269005",
      aspect: "KARIR",
      indicator: "CAREER PATHWAYS ( CP )",
      behavior_item: "Informasi TKA",
      problem_level: "RINGAN",
      counseling_method: "CLASSICAL",
      bap_content: "Konsultasi pemilihan mata pelajaran pendukung TKA/UTBK agar linear dengan rumpun Desain & Komunikasi.",
      counselor_advice: "Disarankan fokus penguatan Bahasa Inggris Lanjut & Sosiologi sesuai syarat PTN tujuan.",
      status: "CASE CLOSED",
      action: "CLEAR",
      programType: "FULLDAY",
    },
    {
      report_number: "BK/2026/08/004",
      counseling_date: "2026-08-26",
      nis: "20269004",
      aspect: "SOSIAL",
      indicator: "AKHLAK & ADAB ( AA )",
      behavior_item: "Adab",
      problem_level: "SEDANG",
      counseling_method: "KELOMPOK",
      bap_content: "Pembinaan adab interaksi antarsantri di asrama dan kelas terkait tutur kata saat diskusi kelompok.",
      counselor_advice: "Dilakukan bimbingan kelompok dan refleksi komitmen etika komunikasi.",
      status: "CASE CLOSED",
      action: "SURAT PERNYATAAN & KOMITMEN",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/09/001",
      counseling_date: "2026-09-04",
      nis: "20269003",
      aspect: "SOSIAL",
      indicator: "BULLYING & RASIS ( BR )",
      behavior_item: "Praduga Korban Bullying",
      problem_level: "SEDANG",
      counseling_method: "INDIVIDUAL",
      bap_content: "Siswa menyampaikan rasa kurang nyaman akibat candaan berlebih dari kelompok teman di media sosial.",
      counselor_advice: "Dilakukan pendampingan penguatan diri, mediasi sebaya, serta pemantauan suasana kelas oleh wali kelas.",
      status: "MONITORING",
      action: "SURAT PERNYATAAN & KOMITMEN",
      programType: "FULLDAY",
    },
    {
      report_number: "BK/2026/09/002",
      counseling_date: "2026-09-14",
      nis: "20269006",
      aspect: "KARIR",
      indicator: "CAREER PATHWAYS ( CP )",
      behavior_item: "Informasi Jalur Masuk PTN",
      problem_level: "RINGAN",
      counseling_method: "CLASSICAL",
      bap_content: "Pemetaan peluang jalur SNBP, IUP ITB, serta persiapan skor UTBK untuk prodi teknik.",
      counselor_advice: "Menjaga konsistensi nilai rapor semester 5 dan menyusun daftar target universitas Opsi A, B, C.",
      status: "CASE CLOSED",
      action: "CLEAR",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/09/003",
      counseling_date: "2026-09-23",
      nis: "20269001",
      aspect: "PRIBADI",
      indicator: "UNDICIPLINE ( UD )",
      behavior_item: "Keterlambatan sudah 3x",
      problem_level: "RINGAN",
      counseling_method: "INDIVIDUAL",
      bap_content: "Akumulasi keterlambatan mencapai 3x dalam bulan September.",
      counselor_advice: "Diterbitkan Surat Pernyataan & Komitmen diketahui orang tua agar tidak berulang menuju batas SP.",
      status: "CASE CLOSED",
      action: "SURAT PERNYATAAN & KOMITMEN",
      programType: "FULLDAY",
    },
    {
      report_number: "BK/2026/10/001",
      counseling_date: "2026-10-06",
      nis: "20269004",
      aspect: "PRIBADI",
      indicator: "UNDICIPLINE ( UD )",
      behavior_item: "Praduga bolos sekolah/kabur dari Ma'had",
      problem_level: "BERAT",
      counseling_method: "INDIVIDUAL",
      bap_content: "Laporan musyrif asrama terkait keluar area Ma'had melewati jam malam tanpa surat izin resmi.",
      counselor_advice: "Pemanggilan orang tua ke sekolah, pemberian Surat Peringatan 1, dan pendampingan pembiasaan asrama.",
      status: "MONITORING",
      action: "SURAT PERINGATAN 1",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/10/002",
      counseling_date: "2026-10-13",
      nis: "20269002",
      aspect: "BELAJAR",
      indicator: "INTRA & INTERPERSONAL RELATIONSHIP ( IR )",
      behavior_item: "Motivasi belajar / belajar",
      problem_level: "RINGAN",
      counseling_method: "INDIVIDUAL",
      bap_content: "Siswa merasa jenuh dengan padatnya tugas akademik dan membutuhkan strategi pembagian waktu belajar.",
      counselor_advice: "Disusun jadwal belajar Pomodoro dan pemetaan prioritas tugas mingguan bersama konselor.",
      status: "CASE CLOSED",
      action: "NASIHAT",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/10/003",
      counseling_date: "2026-10-21",
      nis: "20269003",
      aspect: "PRIBADI",
      indicator: "INCLUSIVE STUDENT ( IS )",
      behavior_item: "Kontrol emosi / gejala psikosomatis",
      problem_level: "KHUSUS",
      counseling_method: "INDIVIDUAL",
      bap_content: "Siswa menunjukkan keluhan kecemasan akademik menjelang evaluasi tengah semester.",
      counselor_advice: "Rujukan konsultasi psikolog mitra sekolah serta penyesuaian pendampingan belajar yang lebih suportif.",
      status: "REFERRAL",
      action: "PEMANGGILAN ORANG TUA",
      programType: "FULLDAY",
    },
    {
      report_number: "BK/2026/10/004",
      counseling_date: "2026-10-28",
      nis: "20269005",
      aspect: "SOSIAL",
      indicator: "INTRA & INTERPERSONAL RELATIONSHIP ( IR )",
      behavior_item: "Sosialisasi",
      problem_level: "RINGAN",
      counseling_method: "KELOMPOK",
      bap_content: "Mediasi kerja sama pembagian tugas panitia kegiatan kelas agar komunikasi lebih sehat.",
      counselor_advice: "Disepakati pembagian peran objektif dan evaluasi mingguan bersama wali kelas.",
      status: "CASE CLOSED",
      action: "CLEAR",
      programType: "FULLDAY",
    },
    {
      report_number: "BK/2026/11/001",
      counseling_date: "2026-11-05",
      nis: "20269006",
      aspect: "KARIR",
      indicator: "CAREER PATHWAYS ( CP )",
      behavior_item: "Informasi Scholarship DL/LN",
      problem_level: "RINGAN",
      counseling_method: "INDIVIDUAL",
      bap_content: "Konsultasi persiapan dokumen Beasiswa Luar Negeri (transkrip paralel, IELTS, dan rekomendasi sekolah).",
      counselor_advice: "Koordinasi pengajuan surat rekomendasi akademik dan timeline pendaftaran beasiswa.",
      status: "CASE CLOSED",
      action: "CLEAR",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/11/002",
      counseling_date: "2026-11-18",
      nis: "20269001",
      aspect: "PRIBADI",
      indicator: "AKHLAK & ADAB ( AA )",
      behavior_item: "Praduga membawa/menggunakan vape/rokok elektrik",
      problem_level: "SEDANG",
      counseling_method: "INDIVIDUAL",
      bap_content: "Ditemukan kepemilikan pod vape di tas saat razia ketertiban kelas.",
      counselor_advice: "Pemanggilan wali murid dan penerbitan Surat Peringatan 1 sesuai aturan Parents Handbook.",
      status: "MONITORING",
      action: "SURAT PERINGATAN 1",
      programType: "FULLDAY",
    },
    {
      report_number: "BK/2026/11/003",
      counseling_date: "2026-11-25",
      nis: "20269004",
      aspect: "BELAJAR",
      indicator: "CAREER PATHWAYS ( CP )",
      behavior_item: "Pengenalan bakat minat",
      problem_level: "RINGAN",
      counseling_method: "CLASSICAL",
      bap_content: "Pemetaan minat RIASEC dan kecocokan jurusan kuliah rumpun ekonomi/bisnis.",
      counselor_advice: "Siswa diarahkan mengisi matriks perbandingan 3 program studi utama.",
      status: "CASE CLOSED",
      action: "CLEAR",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/12/001",
      counseling_date: "2026-12-03",
      nis: "20269002",
      aspect: "PRIBADI",
      indicator: "UNDICIPLINE ( UD )",
      behavior_item: "Kedisiplinan",
      problem_level: "RINGAN",
      counseling_method: "INDIVIDUAL",
      bap_content: "Evaluasi kedisiplinan akhir semester pasca penandatanganan Surat Komitmen Gawai.",
      counselor_advice: "Perkembangan sangat positif tanpa pelanggaran berulang; status dinyatakan selesai.",
      status: "CASE CLOSED",
      action: "CLEAR",
      programType: "BOARDING",
    },
    {
      report_number: "BK/2026/12/002",
      counseling_date: "2026-12-09",
      nis: "20269005",
      aspect: "KARIR",
      indicator: "CAREER PATHWAYS ( CP )",
      behavior_item: "Pemilihan Prodi/PTN",
      problem_level: "RINGAN",
      counseling_method: "INDIVIDUAL",
      bap_content: "Finalisasi rasionalisasi nilai rapor semester 1-5 menjelang pemeringkatan eligible SNBP.",
      counselor_advice: "Disepakati pilihan prodi pertama dan kedua sesuai rekam jejak alumni GIS 2.",
      status: "CASE CLOSED",
      action: "CLEAR",
      programType: "FULLDAY",
    },
  ];

  const rowsToInsert = sampleSemesterReports
    .map((item) => {
      const studentId = demoByNis.get(item.nis);
      if (!studentId) return null;
      return {
        report_number: item.report_number,
        counseling_date: item.counseling_date,
        student_id: studentId,
        counselor_id: counselorId,
        aspect: item.aspect,
        indicator: item.indicator,
        behavior_item: item.behavior_item,
        problem_level: item.problem_level,
        counseling_method: item.counseling_method,
        bap_content: item.bap_content,
        counselor_advice: item.counselor_advice,
        status: item.status,
        action: item.action,
        metadata: { programType: item.programType },
      };
    })
    .filter(Boolean);

  if (rowsToInsert.length > 0) {
    await sbInsert("counseling_reports", rowsToInsert, {
      onConflict: "report_number",
      ignoreDuplicates: true,
    });
  }
}

async function runSeed() {
  const existingUsers = await sbSelect<{ id: string }>(
    "users",
    "select=id&limit=1"
  );
  if (existingUsers.length > 0) {
    await syncOfficialTaxonomyAndDemoSemester();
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

  await syncOfficialTaxonomyAndDemoSemester();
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
