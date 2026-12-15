import {
  Student,
  User,
  CounselingReport,
  AppNotification,
  DropdownOptions,
  AlumniRecord,
} from "@/types";
import {
  OFFICIAL_ASPECTS,
  OFFICIAL_INDICATORS,
  OFFICIAL_CLASSES,
  OFFICIAL_HOMEROOM_TEACHERS,
  OFFICIAL_ACTIONS,
  OFFICIAL_METHODS,
} from "@/lib/taxonomy";

export const MOCK_USERS: User[] = [
  {
    id: "user-bk-1",
    email: "javier.bk@sekolah.sch.id",
    fullName: "Mr. Javier S.Psi",
    role: "BK",
    phoneNumber: "081234567890",
  },
  {
    id: "user-bk-2",
    email: "novita.bk@sekolah.sch.id",
    fullName: "Novita Haryani, S.Pd",
    role: "BK",
    phoneNumber: "081234567891",
  },
  {
    id: "user-bod-1",
    email: "bod@sekolah.sch.id",
    fullName: "Dr. H. Sulaiman, M.Pd (Pimpinan Yayasan)",
    role: "BOD",
  },
  {
    id: "user-parent-1",
    email: "ortu.zufan@gmail.com",
    fullName: "Ibu Rahmawati (Wali Zufan Aji Khairan)",
    role: "WALI_MURID",
    phoneNumber: "081987654321",
  },
  {
    id: "user-parent-2",
    email: "ortu.cyrilla@gmail.com",
    fullName: "Bapak Salsabila (Wali Cyrilla Qanita)",
    role: "WALI_MURID",
    phoneNumber: "081987654322",
  },
];

export const MOCK_STUDENTS: Student[] = [
  {
    id: "std-1",
    nis: "20241001",
    fullName: "CYRILLA QANITA SALSABILA",
    className: "XII F3",
    homeroomTeacher: "Muhammad Ardiansyah S.Pd. Gr.",
    parentId: "user-parent-2",
    learningStyle: "Visual",
    interests: "Bioteknologi, Komunikasi Digital, Bahasa Inggris",
    careerGoal: "Universiti Malaya (Malaysia) — Bioteknologi / Komunikasi Digital",
    personalityNotes: "Aktif berdiskusi, memiliki target akademik jelas namun membutuhkan mediasi komunikasi dengan orangtua terkait studi luar negeri.",
    achievements: "Finalis English Debate Tingkat Kota 2025",
    parentPhone: "081987654322",
  },
  {
    id: "std-2",
    nis: "20241002",
    fullName: "Al Atha Uqail Ahmad Yudanto",
    className: "XII F1",
    homeroomTeacher: "Derisma, S.Pd. Gr.",
    learningStyle: "Auditori",
    interests: "Hubungan Internasional, Bahasa Jepang, Kebijakan Publik",
    careerGoal: "Universitas Indonesia / Waseda University (Jepang)",
    personalityNotes: "Kritis, konsisten dalam persiapan bahasa asing (IELTS & JLPT), kooperatif saat sesi konseling.",
    achievements: "Juara 2 Lomba Pidato Bahasa Inggris 2025",
  },
  {
    id: "std-3",
    nis: "20241003",
    fullName: "Zufan Aji Khairan",
    className: "XI F1",
    homeroomTeacher: "Desi Nurhaddiyanti, S.Pd. Gr.",
    parentId: "user-parent-1",
    learningStyle: "Kinestetik",
    interests: "Olahraga Futsal, Manajemen Event",
    careerGoal: "Pendidikan Kepelatihan / Manajemen Bisnis",
    personalityNotes: "Perlu pendampingan reguler terkait kontrol emosi, pergaulan luar sekolah, dan kepatuhan tata tertib.",
    achievements: "Kapten Tim Futsal Sekolah 2025",
    parentPhone: "081987654321",
  },
  {
    id: "std-4",
    nis: "20241004",
    fullName: "Didgaya Danadyaksa",
    className: "XI F1",
    homeroomTeacher: "Desi Nurhaddiyanti, S.Pd. Gr.",
    learningStyle: "Campuran",
    interests: "Desain Grafis, Informatika",
    careerGoal: "ITB / ITS — Desain Komunikasi Visual / Teknik Informatika",
    personalityNotes: "Mandiri, kreatif dalam proyek multimedia kelas, adaptasi sosial baik.",
    achievements: "Juara 1 Poster Digital OSIS 2025",
  },
  {
    id: "std-5",
    nis: "20241005",
    fullName: "KAYNDRA NADHIF ABYAKTA ARAFA",
    className: "XI F1",
    homeroomTeacher: "Desi Nurhaddiyanti, S.Pd. Gr.",
    learningStyle: "Visual",
    interests: "Sains Terapan, Robotika",
    careerGoal: "UGM / ITB — Teknik Elektro",
    personalityNotes: "Tekun, cenderung pendiam di kelas besar namun responsif dalam diskusi kelompok kecil.",
    achievements: "Peserta Olimpiade Sains Nasional (OSN) Fisika Tingkat Kabupaten",
  },
];

export const INITIAL_ALUMNI: AlumniRecord[] = [
  {
    id: "alm-1",
    fullName: "Nadia Putri Maharani",
    graduationYear: "2025",
    lastClass: "XII F1",
    pathway: "PTN",
    institution: "Universitas Indonesia (UI)",
    majorOrRole: "S1 Kedokteran",
    location: "Depok, Jawa Barat",
    contact: "nadia.putri@alumni.sch.id",
    notes: "Jalur SNBP, aktif di BEM Fakultas.",
  },
  {
    id: "alm-2",
    fullName: "Raka Pratama Wijaya",
    graduationYear: "2025",
    lastClass: "XII F2",
    pathway: "Luar Negeri",
    institution: "Universiti Malaya (UM)",
    majorOrRole: "Bachelor of Computer Science",
    location: "Kuala Lumpur, Malaysia",
    contact: "raka.pratama@alumni.sch.id",
    notes: "Bimbingan karir intensif bersama BK sejak kelas XI.",
  },
  {
    id: "alm-3",
    fullName: "Salsabila Az-Zahra",
    graduationYear: "2024",
    lastClass: "XII F3",
    pathway: "PTN",
    institution: "Institut Teknologi Bandung (ITB)",
    majorOrRole: "Sekolah Bisnis dan Manajemen (SBM)",
    location: "Bandung, Jawa Barat",
    contact: "salsabila.az@alumni.sch.id",
  },
  {
    id: "alm-4",
    fullName: "Dimas Arya Nugraha",
    graduationYear: "2024",
    lastClass: "XII F1",
    pathway: "Kedinasan",
    institution: "Politeknik Keuangan Negara STAN",
    majorOrRole: "D-IV Akuntansi Sektor Publik",
    location: "Tangerang Selatan, Banten",
    contact: "dimas.arya@alumni.sch.id",
  },
  {
    id: "alm-5",
    fullName: "Farhan Maulana",
    graduationYear: "2023",
    lastClass: "XII F2",
    pathway: "Bekerja / Wirausaha",
    institution: "PT Mandiri Digital Nusantara",
    majorOrRole: "Junior UI/UX Designer & Freelancer",
    location: "Jakarta Selatan",
    contact: "farhan.maulana@alumni.sch.id",
  },
];

const ALL_OFFICIAL_ITEMS = Array.from(
  new Set(OFFICIAL_INDICATORS.flatMap((ind) => ind.defaultItems))
);

export const INITIAL_DROPDOWN_OPTIONS: DropdownOptions = {
  aspects: [...OFFICIAL_ASPECTS],
  indicators: OFFICIAL_INDICATORS.map((ind) => ind.label),
  behaviorItems: ALL_OFFICIAL_ITEMS,
  actions: [...OFFICIAL_ACTIONS],
  methods: [...OFFICIAL_METHODS],
  statuses: ["MONITORING", "CASE CLOSED", "REFERRAL"],
  classes: [...OFFICIAL_CLASSES],
  homeroomTeachers: [...OFFICIAL_HOMEROOM_TEACHERS],
};

export const INITIAL_REPORTS: CounselingReport[] = [
  {
    id: "rep-1",
    reportNumber: "BK/2026/07/001",
    counselingDate: "2026-07-17",
    studentId: "std-1",
    studentName: "CYRILLA QANITA SALSABILA",
    className: "XII F3",
    homeroomTeacher: "Muhammad Ardiansyah S.Pd. Gr.",
    counselorId: "user-bk-1",
    counselorName: "Mr. Javier S.Psi",
    aspect: "KARIR",
    indicator: "CAREER PATHWAYS ( CP )",
    behaviorItem: "Pemilihan Kelanjutan Karir",
    problemLevel: "RINGAN",
    counselingMethod: "INDIVIDUAL",
    bapContent: `1. Ingin diskusi perihal kuliah STUDY ABROAD
2. Mau mengajak orangtua untuk konsultasi
3. Pilihan kampus ke LN adalah negara Malaysia dan Prodi Bioteknologi UPB Komunikasi Digital tetapi terkendala persetujuan orangtua`,
    counselorAdvice: `1. Konselor memberikan arahan orangtua boleh diajak ke BK breakdown perihal diskusi peluang masuk ke PTN LN yaitu Universitas Malaya
2. Prasyarat untuk nilai minimal harus 87 untuk IPA dan IPS 85
3. IELTS harus 6.5
4. Konselor mengarahkan siswa untuk persiapan IELTS Preparation terlebih dahulu`,
    status: "MONITORING",
    action: "CLEAR",
    createdAt: "2026-07-17T08:30:00Z",
  },
  {
    id: "rep-2",
    reportNumber: "BK/2026/07/002",
    counselingDate: "2026-07-20",
    studentId: "std-2",
    studentName: "Al Atha Uqail Ahmad Yudanto",
    className: "XII F1",
    homeroomTeacher: "Derisma, S.Pd. Gr.",
    counselorId: "user-bk-1",
    counselorName: "Mr. Javier S.Psi",
    aspect: "KARIR",
    indicator: "CAREER PATHWAYS ( CP )",
    behaviorItem: "Pemilihan Kelanjutan Karir",
    problemLevel: "RINGAN",
    counselingMethod: "INDIVIDUAL",
    bapContent: `1. Ingin menanyakan perihal peluang masuk kampus PTN UI dan STUDY ABROAD
2. Jika ke LN, ingin ke Waseda University Jepang
3. Membutuhkan arahan persiapan sertifikasi bahasa`,
    counselorAdvice: `1. Konselor menyarankan siswa mengajak orangtua untuk diskusi perihal peluang PTN & LN
2. Persiapan bahasa Jepang dan IELTS
3. Rekomendasi kursus persiapan`,
    status: "MONITORING",
    action: "CLEAR",
    createdAt: "2026-07-20T09:15:00Z",
  },
  {
    id: "rep-3",
    reportNumber: "BK/2026/07/003",
    counselingDate: "2026-07-20",
    studentId: "std-3",
    studentName: "Zufan Aji Khairan",
    className: "XI F1",
    homeroomTeacher: "Desi Nurhaddiyanti, S.Pd. Gr.",
    counselorId: "user-bk-1",
    counselorName: "Mr. Javier S.Psi",
    aspect: "SOSIAL",
    indicator: "BULLYING & RASIS ( BR )",
    behaviorItem: "Konflik Sosial/Berkelahi",
    problemLevel: "BERAT",
    counselingMethod: "INDIVIDUAL",
    bapContent: `BAP Pendalaman Kasus:
1. Tanggal Pelaksanaan: Senin, 20 Juli 2026 pukul 09.00 - 12.00 WIB
2. Pemeriksa Kasus: Mr. Janice Omar Javier
3. Kronologi Singkat: Laporan adanya perselisihan dan konflik di luar lingkungan sekolah terkait dugaan pelanggaran asusila dan keributan antar kelompok. Dilakukan pemanggilan saksi dan klarifikasi kronologis lengkap.`,
    counselorAdvice: `Tindakan Disiplin Sekolah:
1. Pemanggilan resmi Orang Tua / Wali Murid ke sekolah.
2. Penandatanganan Surat Pernyataan Tindakan dan komitmen pembinaan karakter bersama tim TPPK.
3. Pendampingan psikologis intensif oleh Guru BK.`,
    status: "MONITORING",
    action: "SURAT PERNYATAAN TINDAKAN",
    createdAt: "2026-07-20T10:00:00Z",
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    userId: "user-parent-1",
    reportId: "rep-3",
    title: "Laporan Konseling Baru: Zufan Aji Khairan",
    message:
      "Guru BK Mr. Javier S.Psi telah mengunggah catatan konseling dengan tindakan 'SURAT PERNYATAAN TINDAKAN'. Klik untuk membaca detail.",
    isRead: false,
    createdAt: "2026-07-20T10:05:00Z",
  },
  {
    id: "notif-2",
    userId: "user-bod-1",
    reportId: "rep-3",
    title: "Laporan Kasus [BERAT] - Kelas XI F1",
    message:
      "Terdapat penanganan kasus berstatus BERAT pada siswa Zufan Aji Khairan (XI F1). Penanganan: SURAT PERNYATAAN TINDAKAN.",
    isRead: false,
    createdAt: "2026-07-20T10:05:00Z",
  },
];
