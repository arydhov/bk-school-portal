import type { CaseStatus, CounselingReport, ProblemLevel, ProgramCategory, Student } from "@/types";

export interface IndicatorDefinition {
  code: string;
  label: string;
  shortLabel: string;
  aspects: string[];
  description: string;
  defaultItems: string[];
}

export const OFFICIAL_ASPECTS = ["PRIBADI", "SOSIAL", "BELAJAR", "KARIR"] as const;

export const OFFICIAL_INDICATORS: IndicatorDefinition[] = [
  {
    code: "BR",
    label: "BULLYING & RASIS ( BR )",
    shortLabel: "Bullying & Rasis (BR)",
    aspects: ["SOSIAL"],
    description:
      "Perilaku agresif atau perundungan (fisik/verbal/sosial/siber) secara berulang, konflik sosial, serta sikap diskriminatif.",
    defaultItems: [
      "Praduga Melakukan Tindakan Bullying",
      "Praduga Korban Bullying",
      "Konflik Sosial/Berkelahi",
      "Bully verbal",
      "Bully Fisik",
      "Kekerasan fisik",
      "Cyberbullying / Deepfake AI",
      "Bad group dan senioritas",
    ],
  },
  {
    code: "SB",
    label: "SEXUAL BEHAVIOR ( SB )",
    shortLabel: "Sexual Behavior (SB)",
    aspects: ["PRIBADI", "SOSIAL"],
    description:
      "Perilaku yang didorong hasrat seksual, bercanda menyentuh bagian sensitif, perilaku asusila, maupun akses konten pornografi.",
    defaultItems: [
      "Praduga kedapatan/melakukan tindakan asusila",
      "Bercanda berlebihan dengan menyentuh bagian sensitif",
      "Kebiasaan memperagakan/memainkan bagian sensitif",
      "Mengakses media sosial berkonotasi kelainan seksual",
      "Mengakses internet konten pornografi",
      "Adiksi terhadap video porno dan masturbasi",
    ],
  },
  {
    code: "IR",
    label: "INTRA & INTERPERSONAL RELATIONSHIP ( IR )",
    shortLabel: "Intra & Interpersonal (IR)",
    aspects: ["SOSIAL", "PRIBADI", "BELAJAR"],
    description:
      "Relasi intrapersonal (kepercayaan diri, adaptasi, motivasi belajar) dan interpersonal (sosialisasi sebaya, relasi lawan jenis).",
    defaultItems: [
      "Sosialisasi",
      "Informasi terkait adanya dugaan perilaku berpacaran",
      "Praduga bercanda berlebihan",
      "Kurang kepercayaan diri",
      "Kebiasaan merenung",
      "Adaptasi",
      "Motivasi belajar / belajar",
      "Prestasi menurun",
      "Tidak tahu gaya belajarnya",
      "Konflik relasi teman sebaya",
    ],
  },
  {
    code: "UD",
    label: "UNDICIPLINE ( UD )",
    shortLabel: "Undiscipline (UD)",
    aspects: ["PRIBADI", "BELAJAR"],
    description:
      "Ketidaktaatan terhadap peraturan/tata tertib sekolah seperti keterlambatan, gawai tanpa izin, bolos kelas, dan gaduh saat KBM.",
    defaultItems: [
      "Terlambat datang kesekolah",
      "Keterlambatan sudah 3x",
      "Praduga membawa/menggunakan gawai tanpa izin",
      "Kedisiplinan",
      "Praduga bolos sekolah/keluar area tanpa izin",
      "Gaduh dikelas",
      "Sering izin keluar kelas saat KBM",
      "Memainkan alat olahraga dikelas",
      "Kesulitan mengatur waktu belajar & ibadah",
    ],
  },
  {
    code: "AA",
    label: "AKHLAK & ADAB ( AA )",
    shortLabel: "Akhlak & Adab (AA)",
    aspects: ["PRIBADI", "SOSIAL"],
    description:
      "Kepatuhan pada adab, kesopanan, kejujuran, larangan vape/rokok/zat adiktif, vandalisme fasilitas sekolah, dan norma syar'i.",
    defaultItems: [
      "Adab",
      "Cyberbullying berkata kasar kepada Guru",
      "Praduga membawa/menggunakan vape/rokok elektrik",
      "Merokok/memiliki rokok/vape",
      "Penggunaan zat adiktif",
      "Merusak fasilitas sekolah",
      "Mencuri",
      "Praduga korban pencurian",
      "Menghina/tidak patuh kepada guru",
      "Berbohong / keterangan palsu",
      "Penampilan tidak sesuai aturan sekolah",
    ],
  },
  {
    code: "CP",
    label: "CAREER PATHWAYS ( CP )",
    shortLabel: "Career Pathways (CP)",
    aspects: ["KARIR", "BELAJAR"],
    description:
      "Perencanaan studi lanjut, penjurusan mapel pilihan TKA/SNBP/SNBT, informasi kampus DN/LN, beasiswa, dan bakat minat.",
    defaultItems: [
      "Pemilihan Kelanjutan Karir",
      "Informasi TKA",
      "Informasi Jalur Masuk PTN",
      "Informasi Scholarship DL/LN",
      "Pemilihan Prodi/PTN",
      "Informasi Perlombaan/Student Exchange",
      "Informasi Study Abroad",
      "Penjurusan kuliah",
      "Pengenalan bakat minat",
      "Perbedaan pendapat siswa & wali terkait jurusan",
    ],
  },
  {
    code: "IS",
    label: "INCLUSIVE STUDENT ( IS )",
    shortLabel: "Inclusive Student (IS)",
    aspects: ["PRIBADI", "BELAJAR"],
    description:
      "Kebutuhan khusus dan indikasi klinis peserta didik (ADHD, kecemasan/depresi, slow learner, gangguan tidur/makan) yang butuh rujukan/pendampingan khusus.",
    defaultItems: [
      "Special Needs",
      "Praduga memiliki gejala depresi",
      "Praduga memiliki gejala ADHD",
      "Praduga memiliki gejala slow learner",
      "Praduga memiliki gejala PTSD",
      "Praduga memiliki gejala Autism / Asperger",
      "Praduga memiliki gejala OCD",
      "Praduga memiliki gangguan tidur / makan",
      "Kontrol emosi / gejala psikosomatis",
    ],
  },
];

export const OFFICIAL_CLASSES = [
  "X A",
  "X B",
  "X C",
  "X D",
  "XI F1",
  "XI F2",
  "XI F3",
  "XI F4",
  "XII F1",
  "XII F2",
  "XII F3",
  "XII F4",
] as const;

const OFFICIAL_CLASS_SET = new Set<string>(OFFICIAL_CLASSES);

/** Blocks legacy curriculum classes (IPA/IPS) and stale demo X F1-F3 entries from school class dropdowns. */
export function isLegacyOrInvalidClass(cls: string): boolean {
  const norm = cls.trim().toUpperCase();
  if (!norm) return true;
  if (OFFICIAL_CLASS_SET.has(norm)) return false;
  return /\b(IPA|IPS)\b/i.test(norm) || /^X\s*F\d+/i.test(norm);
}

/** Returns clean sorted class dropdown options anchored by the 12 official school classes. */
export function normalizeClassOptions(rawClasses: string[]): string[] {
  const merged = new Set<string>(OFFICIAL_CLASSES);
  for (const raw of rawClasses) {
    const trimmed = raw.trim();
    if (trimmed && !isLegacyOrInvalidClass(trimmed)) {
      merged.add(trimmed);
    }
  }
  const orderMap = new Map<string, number>(OFFICIAL_CLASSES.map((c, i) => [c, i]));
  return Array.from(merged).sort((a, b) => {
    const ia = orderMap.get(a);
    const ib = orderMap.get(b);
    if (ia !== undefined && ib !== undefined) return ia - ib;
    if (ia !== undefined) return -1;
    if (ib !== undefined) return 1;
    return a.localeCompare(b);
  });
}

export const OFFICIAL_HOMEROOM_TEACHERS = [
  "Desy Lusiana, S.Pd.",
  "Icmi Kartikasari, S.Pd. Si, Gr.",
  "Entis Saputra, S.S.",
  "Fandi Ahmad, M.Pd. Gr.",
  "Desi Nurhaddiyanti, S.Pd., Gr.",
  "Hani Pertiwi Hermawan, S.Pd., Gr.",
  "Muhammad Fuadiy, Lc., M.Ag., Gr.",
  "Resti Amin, S.Pd. Gr.",
  "Derisma, S.Pd. Gr.",
  "Choerunissa, S.Pd., Gr.",
  "Muhammad Ardiansyah S.Pd. Gr.",
  "Dedi Sutendi, S.Th.I., Gr.",
] as const;

export const OFFICIAL_ACTIONS = [
  "CLEAR",
  "NASIHAT",
  "SURAT KOMITMEN GAWAI",
  "SURAT PERNYATAAN TINDAKAN",
  "SURAT PERNYATAAN & KOMITMEN",
  "SP 1",
  "SP 2",
  "SP 3",
  "SURAT PERINGATAN 1",
  "SURAT PERINGATAN 2",
  "PEMANGGILAN ORANG TUA",
  "DIKEMBALIKAN KE ORANG TUA",
  "CASE CLOSED",
] as const;

export const OFFICIAL_METHODS = [
  "INDIVIDUAL",
  "CLASSICAL",
  "KELOMPOK",
  "HOME VISIT",
  "PARENTING",
] as const;

export function normalizeStatusLabel(status: string): "CASE CLOSED" | "MONITORING" | "REFERRAL" {
  const up = status.trim().toUpperCase();
  if (up === "CLEAR" || up === "CASE CLOSED" || up === "SELESAI") return "CASE CLOSED";
  if (up.includes("REFERRAL")) return "REFERRAL";
  return "MONITORING";
}

export function normalizeLevelLabel(level: string): ProblemLevel {
  const up = level.trim().toUpperCase();
  if (up === "BERAT" || up === "TINGGI") return "BERAT";
  if (up === "SEDANG") return "SEDANG";
  if (up === "KHUSUS") return "KHUSUS";
  return "RINGAN";
}

export function normalizeMethodLabel(method: string): string {
  const up = method.trim().toUpperCase();
  if (up.includes("INDIVIDU")) return "INDIVIDUAL";
  if (up.includes("CLASSIC") || up.includes("KLASIKAL")) return "CLASSICAL";
  if (up.includes("KELOMPOK")) return "KELOMPOK";
  return up || "INDIVIDUAL";
}

export function getGradeTier(className: string): "10" | "11" | "12" | "Lainnya" {
  const norm = className.trim().toUpperCase();
  if (norm.startsWith("XII") || norm.startsWith("12")) return "12";
  if (norm.startsWith("XI") || norm.startsWith("11")) return "11";
  if (norm.startsWith("X") || norm.startsWith("10")) return "10";
  return "Lainnya";
}

export function getIndicatorCode(indicator: string): string {
  const up = indicator.toUpperCase();
  for (const def of OFFICIAL_INDICATORS) {
    if (up.includes(`(${def.code})`) || up.includes(`( ${def.code} )`) || up.startsWith(def.shortLabel.toUpperCase().split(" (")[0])) {
      return def.code;
    }
  }
  if (up.includes("BULLY")) return "BR";
  if (up.includes("SEXUAL") || up.includes("ASUSILA")) return "SB";
  if (up.includes("INTRA") || up.includes("INTERPERSONAL")) return "IR";
  if (up.includes("UNDICIPLINE") || up.includes("DISIPLIN")) return "UD";
  if (up.includes("AKHLAK") || up.includes("ADAB")) return "AA";
  if (up.includes("CAREER") || up.includes("PATWHAY") || up.includes("KARIR")) return "CP";
  if (up.includes("INCLUSIVE") || up.includes("ABK")) return "IS";
  return indicator;
}

export function findIndicatorDef(indicator: string): IndicatorDefinition | undefined {
  const code = getIndicatorCode(indicator);
  return OFFICIAL_INDICATORS.find((d) => d.code === code);
}

export function getIndicatorsForAspect(aspect: string, allIndicators: string[]): string[] {
  const up = aspect.trim().toUpperCase();
  const primary = OFFICIAL_INDICATORS.filter((d) => d.aspects[0] === up).map((d) => d.label);
  const secondary = OFFICIAL_INDICATORS.filter(
    (d) => d.aspects[0] !== up && d.aspects.includes(up)
  ).map((d) => d.label);
  const preferred = [...primary, ...secondary];
  if (preferred.length === 0) return allIndicators;
  const preferredCodes = new Set(OFFICIAL_INDICATORS.filter((d) => d.aspects.includes(up)).map((d) => d.code));
  const rest = allIndicators.filter((ind) => !preferredCodes.has(getIndicatorCode(ind)));
  return Array.from(new Set([...preferred, ...rest]));
}

export function getBehaviorItemsForIndicator(indicator: string, allItems: string[]): string[] {
  const def = findIndicatorDef(indicator);
  if (!def) return allItems;
  const defSet = new Set(def.defaultItems.map((i) => i.toLowerCase()));
  const matchedFromAll = allItems.filter((item) => defSet.has(item.toLowerCase()));
  const rest = allItems.filter((item) => !defSet.has(item.toLowerCase()));
  return Array.from(new Set([...def.defaultItems, ...matchedFromAll, ...rest]));
}

export function resolveReportProgramType(): ProgramCategory {
  return "FULLDAY";
}

export const INDONESIAN_MONTHS = [
  "JANUARI",
  "FEBRUARI",
  "MARET",
  "APRIL",
  "MEI",
  "JUNI",
  "JULI",
  "AGUSTUS",
  "SEPTEMBER",
  "OKTOBER",
  "NOVEMBER",
  "DESEMBER",
] as const;

export const SHORT_MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OKT",
  "NOV",
  "DES",
] as const;

export function getMonthKey(dateStr: string): string {
  return dateStr?.slice(0, 7) || "";
}

export function formatMonthLabel(monthKey: string, short = false): string {
  const parts = monthKey.split("-");
  if (parts.length < 2) return monthKey;
  const idx = parseInt(parts[1], 10) - 1;
  if (idx < 0 || idx > 11) return monthKey;
  return short ? SHORT_MONTHS[idx] : `${INDONESIAN_MONTHS[idx]} ${parts[0]}`;
}

export function isClosedCaseStatus(status: CaseStatus | string): boolean {
  const norm = normalizeStatusLabel(status);
  return norm === "CASE CLOSED";
}
