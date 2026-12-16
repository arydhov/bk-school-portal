import { AlumniPathway, AlumniRecord, ScholarshipRecord } from "@/types";

export const SUB_PATHWAY_OPTIONS: string[] = [
  "SNBP",
  "SNBT",
  "Mandiri / SM",
  "IUP / PPKB / TS",
  "International Admission",
  "Beasiswa / Scholarship",
  "Reguler PTS",
  "Kedinasan",
  "Karir / Wirausaha",
];

// Angkatan 1 graduated 2017 -> Angkatan 10 graduates 2026
const BASE_FOUNDING_GRAD_YEAR = 2016;

export function graduationYearToCohort(graduationYear: string | number): number | null {
  const yr = Number(graduationYear);
  if (!Number.isFinite(yr) || yr < 2017 || yr > 2050) return null;
  return yr - BASE_FOUNDING_GRAD_YEAR;
}

export function cohortToGraduationYear(cohort: number): string {
  if (!Number.isFinite(cohort) || cohort < 1) return "2026";
  return String(BASE_FOUNDING_GRAD_YEAR + Math.round(cohort));
}

export function getAlumniCohort(record: Pick<AlumniRecord, "graduationYear" | "cohort" | "notes">): number | null {
  if (typeof record.cohort === "number" && Number.isFinite(record.cohort) && record.cohort > 0) {
    return record.cohort;
  }
  if (record.notes) {
    const tagMatch = record.notes.match(/\[Angkatan:\s*(\d+)\]/i);
    if (tagMatch) {
      const n = Number(tagMatch[1]);
      if (n > 0) return n;
    }
  }
  return graduationYearToCohort(record.graduationYear);
}

export function parseAlumniNotes(
  rawNotes: string | undefined,
  pathway: AlumniPathway,
  institution = ""
): { subPathway: string; cleanNotes: string } {
  const raw = (rawNotes || "").trim();
  const subTagMatch = raw.match(/\[Jalur:\s*([^\]]+)\]/i);
  let clean = raw
    .replace(/\[Jalur:\s*[^\]]+\]\s*/gi, "")
    .replace(/\[Angkatan:\s*\d+\]\s*/gi, "")
    .trim();

  if (subTagMatch && subTagMatch[1]?.trim()) {
    return { subPathway: subTagMatch[1].trim(), cleanNotes: clean };
  }

  const hay = `${raw} ${institution}`.toUpperCase();
  if (/\bSNBP\b|\bSNMPTN\b|\bRAPORT?\b/.test(hay)) {
    return { subPathway: "SNBP", cleanNotes: clean };
  }
  if (/\bSNBT\b|\bSBMPTN\b|\bUTBK\b/.test(hay)) {
    return { subPathway: "SNBT", cleanNotes: clean };
  }
  if (/\bIUP\b|\bPPKB\b|\bTALENT SCOUTING\b|\bTS\b|\bJAPRES\b/.test(hay)) {
    return { subPathway: "IUP / PPKB / TS", cleanNotes: clean };
  }
  if (/\bSIMAK\b|\bSMUP\b|\bUTUL\b|\bMANDIRI\b|\bSM\s|\bSMU\b|\bTMUBK\b/.test(hay)) {
    return { subPathway: "Mandiri / SM", cleanNotes: clean };
  }
  if (/\bSCHOLARSHIP\b|\bBEASISWA\b/.test(hay)) {
    return { subPathway: "Beasiswa / Scholarship", cleanNotes: clean };
  }
  if (/\bINTERNATIONAL\b|\bINTERNASIONAL\b/.test(hay) || pathway === "Luar Negeri") {
    return { subPathway: "International Admission", cleanNotes: clean };
  }
  if (pathway === "Kedinasan") {
    return { subPathway: "Kedinasan", cleanNotes: clean };
  }
  if (pathway === "PTS") {
    return { subPathway: "Reguler PTS", cleanNotes: clean };
  }
  if (pathway === "Bekerja / Wirausaha") {
    return { subPathway: "Karir / Wirausaha", cleanNotes: clean };
  }
  return { subPathway: "Mandiri / SM", cleanNotes: clean };
}

export function serializeAlumniNotes(
  subPathway: string | undefined,
  cleanNotes: string | undefined,
  cohort?: number | null
): string | null {
  const parts: string[] = [];
  if (subPathway && subPathway.trim()) {
    parts.push(`[Jalur: ${subPathway.trim()}]`);
  }
  if (typeof cohort === "number" && cohort > 0) {
    parts.push(`[Angkatan: ${cohort}]`);
  }
  if (cleanNotes && cleanNotes.trim()) {
    parts.push(cleanNotes.trim());
  }
  return parts.length > 0 ? parts.join(" ") : null;
}

export function getAlumniSubPathway(record: AlumniRecord): string {
  if (record.subPathway && record.subPathway.trim()) {
    return record.subPathway.trim();
  }
  return parseAlumniNotes(record.notes, record.pathway, record.institution).subPathway;
}

export type PtnSelectionBucket = "SNBP" | "SNBT" | "Mandiri / Lainnya";

export function normalizePtnBucket(subPathway: string): PtnSelectionBucket {
  const u = subPathway.toUpperCase();
  if (u.includes("SNBP")) return "SNBP";
  if (u.includes("SNBT") || u.includes("UTBK")) return "SNBT";
  return "Mandiri / Lainnya";
}

export function normalizeCampusShortName(institution: string): string {
  const raw = institution.trim();
  const u = raw.toUpperCase();
  if (u.includes("UNIVERSITAS INDONESIA") || /\bUI\b/.test(u)) return "UI";
  if (u.includes("INSTITUT TEKNOLOGI BANDUNG") || /\bITB\b/.test(u)) return "ITB";
  if (u.includes("UNIVERSITAS PADJADJARAN") || /\bUNPAD\b/.test(u)) return "UNPAD";
  if (u.includes("UNIVERSITAS DIPONEGORO") || /\bUNDIP\b/.test(u)) return "UNDIP";
  if (u.includes("UNIVERSITAS BRAWIJAYA") || /\bUB\b/.test(u)) return "UB";
  if (u.includes("UNIVERSITAS GADJAH MADA") || /\bUGM\b/.test(u)) return "UGM";
  if (u.includes("UNIVERSITAS AIRLANGGA") || /\bUNAIR\b/.test(u)) return "UNAIR";
  if (u.includes("SEPULUH NOPEMBER") || /\bITS\b/.test(u)) return "ITS";
  if (u.includes("IPB") || u.includes("PERTANIAN BOGOR")) return "IPB";
  if (u.includes("UPN") && u.includes("JAKARTA")) return "UPN JKT";
  if (u.includes("UPN") && u.includes("YOGYA")) return "UPN YOGYA";
  if (u.includes("SEBELAS MARET") || /\bUNS\b/.test(u)) return "UNS";
  if (u.includes("NEGERI SEMARANG") || /\bUNNES\b/.test(u) || /\bUNES\b/.test(u)) return "UNNES";
  if (u.includes("SOEDIRMAN") || /\bUNSOED\b/.test(u)) return "UNSOED";
  if (u.includes("NEGERI SURABAYA") || /\bUNESA\b/.test(u)) return "UNESA";
  if (u.includes("NEGERI JAKARTA") || /\bUNJ\b/.test(u)) return "UNJ";
  if (u.includes("PENDIDIKAN INDONESIA") || /\bUPI\b/.test(u)) return "UPI";
  if (u.includes("UDAYANA") || /\bUNUD\b/.test(u)) return "UDAYANA (UNUD)";
  if (u.includes("BINUS") || u.includes("BINA NUSANTARA")) return "BINUS";
  if (u.includes("MERCUBUANA") || u.includes("MERCU BUANA")) return "Mercu Buana";
  if (u.includes("TARUMANAGARA") || u.includes("TARUMANEGARA") || /\bUNTAR\b/.test(u)) return "UNTAR";
  if (u.includes("ATMAJAYA") || u.includes("ATMA JAYA")) return "Atma Jaya";
  if (u.includes("PARAHYANGAN") || /\bUNPAR\b/.test(u)) return "UNPAR";
  if (u.includes("MUHAMMADIYAH JAKARTA") || /\bUMJ\b/.test(u)) return "UMJ";
  if (u.includes("PEMBANGUNAN JAYA") || /\bUPJ\b/.test(u)) return "UPJ";
  if (u.includes("TELKOM")) return "Telkom Univ";
  if (u.includes("TRISAKTI")) return "Trisakti";
  if (u.includes("PRASETIYA MULYA") || u.includes("PRASETYA MULYA")) return "Prasetiya Mulya";
  if (u.includes("PELITA HARAPAN") || /\bUPH\b/.test(u)) return "UPH";
  if (u.includes("MULTIMEDIA NUSANTARA") || /\bUMN\b/.test(u)) return "UMN";
  if (u.includes("UNIVERSITI MALAYA") || u === "UNIV. MALAYA") return "Universiti Malaya";
  if (u.includes("PUTRA MALAYA") || u.includes("PUTRA MALAYSIA")) return "UPM Malaysia";
  if (u.includes("UTARA MALAYA") || u.includes("UTARA MALAYSIA")) return "UUM Malaysia";
  if (u.includes("TEKNOLOGI MALAYA") || u.includes("TEKNOLOGI MALAYSIA") || /\bUTM\b/.test(u)) return "UTM Malaysia";
  if (u.includes("TAYLOR")) return "Taylor's Univ";
  if ((u.includes("RITSUMEIKAN") || u.includes("RISUMEIKAN") || u.includes("APU")) && !u.includes("MALAYSIA")) return "Ritsumeikan APU";
  if (u.includes("STAN")) return "PKN STAN";
  if (u.includes("IPDN")) return "IPDN";
  return raw.replace(/\s*\([^)]*\)\s*/g, "").trim() || raw;
}

export type DedupeFilterMode = "EXACT_CAMPUS" | "STRICT_STUDENT" | "RAW";

export function normalizeStudentNameKey(fullName: string): string {
  return fullName.trim().toLowerCase().replace(/\s+/g, " ");
}

export interface DuplicateStudentSummary {
  totalEntries: number;
  hasSameCampusDupe: boolean;
  campuses: string[];
}

export function analyzeAlumniDuplicates(records: AlumniRecord[]): {
  byStudentName: Map<string, DuplicateStudentSummary>;
  duplicateStudentCount: number;
  extraRowsCount: number;
  exactSameCampusRowsCount: number;
} {
  const grouped = new Map<string, AlumniRecord[]>();
  for (const r of records) {
    const key = normalizeStudentNameKey(r.fullName);
    if (!key) continue;
    const list = grouped.get(key) || [];
    list.push(r);
    grouped.set(key, list);
  }

  const byStudentName = new Map<string, DuplicateStudentSummary>();
  let duplicateStudentCount = 0;
  let extraRowsCount = 0;
  let exactSameCampusRowsCount = 0;

  for (const [key, list] of grouped.entries()) {
    const campuses = list.map((x) => normalizeCampusShortName(x.institution));
    const uniqueCampuses = new Set(campuses);
    const hasSameCampusDupe = uniqueCampuses.size < list.length;
    byStudentName.set(key, {
      totalEntries: list.length,
      hasSameCampusDupe,
      campuses: Array.from(uniqueCampuses),
    });
    if (list.length > 1) {
      duplicateStudentCount++;
      extraRowsCount += list.length - 1;
      if (hasSameCampusDupe) {
        exactSameCampusRowsCount += list.length - uniqueCampuses.size;
      }
    }
  }

  return {
    byStudentName,
    duplicateStudentCount,
    extraRowsCount,
    exactSameCampusRowsCount,
  };
}

export function dedupeAlumniRecords(
  records: AlumniRecord[],
  mode: DedupeFilterMode
): AlumniRecord[] {
  if (mode === "RAW") return records;
  const seen = new Set<string>();
  const out: AlumniRecord[] = [];
  for (const r of records) {
    const nameKey = normalizeStudentNameKey(r.fullName);
    const campusKey = normalizeCampusShortName(r.institution).toUpperCase();
    const key = mode === "STRICT_STUDENT" ? nameKey : `${nameKey}::${campusKey}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(r);
    }
  }
  return out;
}

export function normalizeOverseasCountry(location: string): string {
  const u = location.toUpperCase();
  if (u.includes("MALAYSIA")) return "Malaysia";
  if (u.includes("AUSTRALIA")) return "Australia";
  if (u.includes("JEPANG") || u.includes("JAPAN")) return "Jepang";
  if (u.includes("CHINA") || u.includes("TIONGKOK")) return "Tiongkok / China";
  if (u.includes("SINGAPURA") || u.includes("SINGAPORE")) return "Singapura";
  if (u.includes("AMERIKA") || u.includes("USA") || u.includes("HAWAI") || /\bUS\b/.test(u)) {
    return "Amerika Serikat";
  }
  if (u.includes("JERMAN") || u.includes("GERMANY")) return "Jerman";
  if (u.includes("FILIPINA") || u.includes("PHILIPPINES")) return "Filipina";
  const parts = location.split(",");
  return (parts[parts.length - 1] || location).trim() || "Lainnya";
}

// ============================================================================
// ARSIP HISTORIS AGREGAT ANGKATAN 1-10 (BEBAS PII - DARI WORKBOOK SAC)
// ============================================================================

export interface HistoricalCohortRow {
  angkatan: number;
  label: string;
  ptnTotal: number;
  snbp: number;
  snbt: number;
  mandiri: number;
}

export const HISTORICAL_PTN_BY_COHORT: HistoricalCohortRow[] = [
  { angkatan: 1, label: "Angkatan 1", ptnTotal: 7, snbp: 0, snbt: 1, mandiri: 6 },
  { angkatan: 2, label: "Angkatan 2", ptnTotal: 19, snbp: 2, snbt: 6, mandiri: 11 },
  { angkatan: 3, label: "Angkatan 3", ptnTotal: 12, snbp: 2, snbt: 4, mandiri: 6 },
  { angkatan: 4, label: "Angkatan 4", ptnTotal: 22, snbp: 3, snbt: 6, mandiri: 13 },
  { angkatan: 5, label: "Angkatan 5", ptnTotal: 24, snbp: 2, snbt: 9, mandiri: 13 },
  { angkatan: 6, label: "Angkatan 6", ptnTotal: 25, snbp: 2, snbt: 6, mandiri: 17 },
  { angkatan: 7, label: "Angkatan 7", ptnTotal: 43, snbp: 2, snbt: 15, mandiri: 26 },
  { angkatan: 8, label: "Angkatan 8", ptnTotal: 47, snbp: 4, snbt: 13, mandiri: 30 },
  { angkatan: 9, label: "Angkatan 9", ptnTotal: 58, snbp: 7, snbt: 19, mandiri: 32 },
  { angkatan: 10, label: "Angkatan 10", ptnTotal: 65, snbp: 5, snbt: 17, mandiri: 43 },
];

export interface HistoricalCampusBreakdown {
  code: string;
  name: string;
  cohorts: string[];
  allPathways: number[];
  snbp: number[];
  snbt: number[];
  mandiri: number[];
  totalAll: number;
  totalSnbp: number;
  totalSnbt: number;
  totalMandiri: number;
}

export const HISTORICAL_CAMPUS_DRILLDOWNS: HistoricalCampusBreakdown[] = [
  {
    code: "UI",
    name: "Universitas Indonesia (UI)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
    allPathways: [0, 1, 1, 2, 5, 1, 6, 3, 8, 8],
    snbp: [0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
    snbt: [0, 0, 0, 0, 1, 0, 2, 0, 2, 1],
    mandiri: [0, 1, 1, 1, 4, 1, 4, 3, 5, 7],
    totalAll: 35,
    totalSnbp: 2,
    totalSnbt: 6,
    totalMandiri: 27,
  },
  {
    code: "ITB",
    name: "Institut Teknologi Bandung (ITB)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    allPathways: [0, 0, 1, 0, 5, 3, 0, 0, 2],
    snbp: [0, 0, 1, 0, 2, 2, 0, 0, 0],
    snbt: [0, 0, 0, 0, 1, 1, 0, 0, 1],
    mandiri: [0, 0, 0, 0, 2, 0, 0, 0, 1],
    totalAll: 11,
    totalSnbp: 5,
    totalSnbt: 3,
    totalMandiri: 3,
  },
  {
    code: "UNPAD",
    name: "Universitas Padjadjaran (UNPAD)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    allPathways: [0, 1, 3, 1, 1, 1, 1, 4, 12],
    snbp: [0, 0, 1, 0, 0, 0, 0, 0, 1],
    snbt: [0, 1, 2, 0, 1, 0, 1, 1, 2],
    mandiri: [0, 0, 0, 1, 0, 1, 0, 3, 9],
    totalAll: 24,
    totalSnbp: 2,
    totalSnbt: 8,
    totalMandiri: 14,
  },
  {
    code: "UNDIP",
    name: "Universitas Diponegoro (UNDIP)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    allPathways: [0, 0, 3, 1, 6, 5, 8, 7, 9],
    snbp: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    snbt: [0, 0, 0, 0, 0, 0, 1, 1, 3],
    mandiri: [0, 0, 3, 1, 6, 5, 7, 6, 6],
    totalAll: 39,
    totalSnbp: 0,
    totalSnbt: 5,
    totalMandiri: 34,
  },
  {
    code: "UGM",
    name: "Universitas Gadjah Mada (UGM)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    allPathways: [0, 1, 4, 0, 2, 2, 1, 2, 1],
    snbp: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    snbt: [0, 0, 3, 0, 0, 0, 1, 1, 1],
    mandiri: [0, 1, 2, 0, 2, 2, 0, 1, 0],
    totalAll: 13,
    totalSnbp: 0,
    totalSnbt: 6,
    totalMandiri: 8,
  },
  {
    code: "UNAIR",
    name: "Universitas Airlangga (UNAIR)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    allPathways: [0, 0, 4, 1, 0, 0, 1, 2, 1],
    snbp: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    snbt: [0, 0, 1, 0, 0, 0, 0, 0, 0],
    mandiri: [0, 0, 3, 1, 0, 0, 1, 2, 1],
    totalAll: 9,
    totalSnbp: 0,
    totalSnbt: 1,
    totalMandiri: 8,
  },
  {
    code: "ITS",
    name: "Institut Teknologi Sepuluh Nopember (ITS)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    allPathways: [0, 1, 0, 2, 2, 2, 1, 1, 3],
    snbp: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    snbt: [0, 0, 0, 1, 0, 0, 0, 0, 0],
    mandiri: [0, 1, 0, 1, 2, 2, 1, 1, 3],
    totalAll: 12,
    totalSnbp: 0,
    totalSnbt: 1,
    totalMandiri: 11,
  },
  {
    code: "UB",
    name: "Universitas Brawijaya (UB)",
    cohorts: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    allPathways: [0, 2, 2, 5, 4, 2, 1, 8, 8],
    snbp: [0, 0, 0, 0, 0, 0, 0, 1, 3],
    snbt: [0, 0, 1, 2, 2, 0, 1, 3, 2],
    mandiri: [0, 2, 1, 2, 2, 2, 0, 4, 3],
    totalAll: 32,
    totalSnbp: 4,
    totalSnbt: 11,
    totalMandiri: 16,
  },
];

export interface HistoricalTopCampusEntry {
  rank: number;
  name: string;
  raw: number;
  clean: number;
  uniqueStudent: number;
}

export const HISTORICAL_DUPLICATE_AUDIT = {
  rawParsedRows: 320,
  sheetSummaryTotal: 322,
  cleanSeatsTotal: 302,
  uniqueStudentsTotal: 298,
  exactDuplicatesRemoved: 18,
  multiCampusStudentsCount: 4,
  ptsRawTotal: 17,
  ptsCleanTotal: 16,
};

export const HISTORICAL_ALL_CAMPUSES_1_10: HistoricalTopCampusEntry[] = [
  { rank: 1, name: "UNDIP", raw: 46, clean: 42, uniqueStudent: 41 },
  { rank: 2, name: "UB", raw: 42, clean: 41, uniqueStudent: 41 },
  { rank: 3, name: "UI", raw: 35, clean: 32, uniqueStudent: 31 },
  { rank: 4, name: "UNPAD", raw: 32, clean: 32, uniqueStudent: 32 },
  { rank: 5, name: "ITS", raw: 16, clean: 15, uniqueStudent: 15 },
  { rank: 6, name: "IPB", raw: 14, clean: 14, uniqueStudent: 13 },
  { rank: 7, name: "UGM", raw: 14, clean: 13, uniqueStudent: 13 },
  { rank: 8, name: "ITB", raw: 13, clean: 11, uniqueStudent: 11 },
  { rank: 9, name: "UNNES", raw: 10, clean: 9, uniqueStudent: 9 },
  { rank: 10, name: "UPN JKT", raw: 10, clean: 9, uniqueStudent: 9 },
  { rank: 11, name: "UNAIR", raw: 9, clean: 9, uniqueStudent: 9 },
  { rank: 12, name: "UNSOED", raw: 8, clean: 8, uniqueStudent: 8 },
  { rank: 13, name: "ISI YOGYA", raw: 5, clean: 5, uniqueStudent: 5 },
  { rank: 14, name: "UIN JKT", raw: 5, clean: 5, uniqueStudent: 5 },
  { rank: 15, name: "UNESA", raw: 5, clean: 5, uniqueStudent: 5 },
  { rank: 16, name: "UPN YOGYA", raw: 5, clean: 5, uniqueStudent: 5 },
  { rank: 17, name: "UNS", raw: 4, clean: 4, uniqueStudent: 4 },
  { rank: 18, name: "UNJ", raw: 4, clean: 3, uniqueStudent: 3 },
  { rank: 19, name: "POLBAN BDG", raw: 3, clean: 3, uniqueStudent: 3 },
  { rank: 20, name: "UDAYANA (UNUD)", raw: 3, clean: 3, uniqueStudent: 3 },
  { rank: 21, name: "UNAND", raw: 3, clean: 3, uniqueStudent: 3 },
  { rank: 22, name: "Universiti Malaya", raw: 3, clean: 3, uniqueStudent: 3 },
  { rank: 23, name: "UPI", raw: 3, clean: 2, uniqueStudent: 1 },
  { rank: 24, name: "Ritsumeikan APU (JPN)", raw: 2, clean: 2, uniqueStudent: 2 },
  { rank: 25, name: "UNSIYAH", raw: 2, clean: 2, uniqueStudent: 2 },
  { rank: 26, name: "UPM Malaysia", raw: 2, clean: 2, uniqueStudent: 2 },
  { rank: 27, name: "UPN JATIM", raw: 2, clean: 2, uniqueStudent: 2 },
  { rank: 28, name: "UNHAS", raw: 2, clean: 1, uniqueStudent: 1 },
  { rank: 29, name: "UTM Malaysia", raw: 2, clean: 1, uniqueStudent: 1 },
  { rank: 30, name: "APU Malaysia", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 31, name: "BP3 PILOT BWI", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 32, name: "Harbin Inst. of Tech", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 33, name: "POLTEKKES KEMENKES", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 34, name: "Program Ausbildung", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 35, name: "UNTIRTA", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 36, name: "STP BDG", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 37, name: "STP NHI", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 38, name: "STPI", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 39, name: "UIN YOGYA", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 40, name: "Univ. Negeri Malang (UM)", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 41, name: "UNILA", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 42, name: "UNSRI", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 43, name: "UNTAN", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 44, name: "UUM Malaysia", raw: 1, clean: 1, uniqueStudent: 1 },
  { rank: 45, name: "Xiamen Univ. Malaysia", raw: 1, clean: 1, uniqueStudent: 1 },
];

export const HISTORICAL_TOP_CAMPUSES_1_10 = HISTORICAL_ALL_CAMPUSES_1_10.slice(0, 15).map(
  (c) => ({ name: c.name, value: c.clean })
);

export const HISTORICAL_STUDY_ABROAD_COUNTRIES = [
  { name: "Malaysia", value: 19 },
  { name: "Australia", value: 4 },
  { name: "Amerika Serikat", value: 2 },
  { name: "Jepang", value: 1 },
  { name: "Tiongkok / China", value: 1 },
  { name: "Singapura", value: 1 },
  { name: "Filipina", value: 1 },
];

export const HISTORICAL_STUDY_ABROAD_UNIVS = [
  { name: "The One Academy Malaysia", value: 6 },
  { name: "Universiti Teknologi Malaysia (UTM)", value: 5 },
  { name: "Taylor's University Malaysia", value: 4 },
  { name: "Sunway University Malaysia", value: 1 },
  { name: "Heriot-Watt Malaysia", value: 1 },
  { name: "University of Melbourne", value: 1 },
  { name: "University of Hawai'i", value: 1 },
  { name: "CSU Monterey Bay", value: 1 },
  { name: "Nankai University", value: 1 },
  { name: "Guangxi University China", value: 1 },
  { name: "Kaplan University Singapore", value: 1 },
  { name: "APU Malaysia", value: 1 },
  { name: "Griffith University", value: 1 },
  { name: "Australia Institute of Music", value: 1 },
  { name: "UCSI University Malaysia", value: 1 },
];

export const HISTORICAL_PTS_ANGKATAN_9 = [
  { name: "BINUS University", value: 8 },
  { name: "Telkom University", value: 3 },
  { name: "Universitas Trisakti", value: 2 },
  { name: "Universitas Pelita Harapan (UPH)", value: 2 },
  { name: "Prasetiya Mulya", value: 1 },
  { name: "Universitas Multimedia Nusantara (UMN)", value: 1 },
];

export const HISTORICAL_COHORT_ACCEPTANCE = [
  { angkatan: "Angkatan 1", totalStudents: 36, ptnAccepted: 7, pct: 19.4, ipa: 2, ips: 5 },
  { angkatan: "Angkatan 2", totalStudents: 58, ptnAccepted: 18, pct: 31.0, ipa: 12, ips: 6 },
  { angkatan: "Angkatan 3", totalStudents: 52, ptnAccepted: 12, pct: 23.1, ipa: 5, ips: 7 },
  { angkatan: "Angkatan 4", totalStudents: 77, ptnAccepted: 22, pct: 28.6, ipa: 15, ips: 5 },
  { angkatan: "Angkatan 5", totalStudents: 65, ptnAccepted: 22, pct: 33.8, ipa: 11, ips: 9 },
  { angkatan: "Angkatan 6", totalStudents: 67, ptnAccepted: 23, pct: 34.3, ipa: 15, ips: 7 },
  { angkatan: "Angkatan 7", totalStudents: 89, ptnAccepted: 43, pct: 48.3, ipa: null, ips: null },
  { angkatan: "Angkatan 8", totalStudents: 95, ptnAccepted: 50, pct: 52.6, ipa: null, ips: null },
];

// ============================================================================
// SCHOLARSHIP DATABASE (GIS 2 ROAD TO SCHOLARSHIP — PUBLIC INFO)
// ============================================================================

export const SCHOLARSHIP_CATALOG: ScholarshipRecord[] = [
  {
    id: "sch-1",
    number: 1,
    provider: "Korean Government",
    programName: "Global Korea Scholarship (GKS)",
    degreeLevel: "S1 / S2 / S3",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://www.studyinkorea.go.kr/ko/scholarshipmain.do",
    websiteLabel: "studyinkorea.go.kr",
  },
  {
    id: "sch-2",
    number: 2,
    provider: "Korean Government",
    programName: "Support Program for Self-Financed Students",
    degreeLevel: "S1 / S2 / S3",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://www.studyinkorea.go.kr/ko/scholarship/Gks2Gov1.do",
    websiteLabel: "studyinkorea.go.kr/Gks2Gov1",
  },
  {
    id: "sch-3",
    number: 3,
    provider: "Chinese Government Scholarship Council",
    programName: "Chinese Government Scholarship (CGS)",
    degreeLevel: "S1 / S2 / S3 / Visiting Scholar",
    countryOrRegion: "Tiongkok / China",
    websiteUrl: "https://www.campuschina.org/content/details3_74776.html",
    websiteLabel: "campuschina.org",
  },
  {
    id: "sch-4",
    number: 4,
    provider: "Malaysian Government (MOHE)",
    programName: "International Malaysia Scholarship (MIS)",
    degreeLevel: "S2 / S3",
    countryOrRegion: "Malaysia",
    websiteUrl: "https://biasiswa.mohe.gov.my/INTER/nyroModalDoc/mis.php",
    websiteLabel: "biasiswa.mohe.gov.my/mis",
  },
  {
    id: "sch-5",
    number: 5,
    provider: "Malaysian Government",
    programName: "Malaysian Technical Cooperation Program (MTCP)",
    degreeLevel: "S2 / S3 / Profesional",
    countryOrRegion: "Malaysia",
    websiteUrl: "https://biasiswa.mohe.gov.my/INTER/nyroModalDoc/mtcp.php",
    websiteLabel: "biasiswa.mohe.gov.my/mtcp",
  },
  {
    id: "sch-6",
    number: 6,
    provider: "National University of Singapore (NUS)",
    programName: "ASEAN Undergraduate Scholarship (AUS)",
    degreeLevel: "S1",
    countryOrRegion: "Singapura",
    websiteUrl: "https://www.nus.edu.sg/oam/scholarships/freshmen-sprs/asean-undergraduate-scholarship-(aus)",
    websiteLabel: "nus.edu.sg/oam/aus",
  },
  {
    id: "sch-7",
    number: 7,
    provider: "National University of Singapore (NUS)",
    programName: "Science & Technology Undergraduate Scholarship",
    degreeLevel: "S1",
    countryOrRegion: "Singapura",
    websiteUrl: "https://www.nus.edu.sg/oam/scholarships/freshmen-sprs/science-technology-(s-t)-undergraduate-scholarship",
    websiteLabel: "nus.edu.sg/oam/s-t",
  },
  {
    id: "sch-8",
    number: 8,
    provider: "GIC Singapore",
    programName: "GIC Scholarship",
    degreeLevel: "S1",
    countryOrRegion: "Singapura",
    websiteUrl: "https://brightsparks.com.sg/profile/gic/scholarship.php",
    websiteLabel: "brightsparks.com.sg/gic",
  },
  {
    id: "sch-9",
    number: 9,
    provider: "Association of Banks in Singapore (ABS)",
    programName: "Dr. Goh Keng Swee Scholarship",
    degreeLevel: "S1",
    countryOrRegion: "Singapura",
    websiteUrl: "https://abs.org.sg/dr-goh-keng-swee-scholarship",
    websiteLabel: "abs.org.sg",
  },
  {
    id: "sch-10",
    number: 10,
    provider: "Brunei Darussalam Government",
    programName: "Brunei Darussalam Government Scholarship (BDGS)",
    degreeLevel: "Diploma / S1 / S2",
    countryOrRegion: "Brunei Darussalam",
    websiteUrl: "https://www.mfa.gov.bn/Pages/bdgs.aspx",
    websiteLabel: "mfa.gov.bn/bdgs",
  },
  {
    id: "sch-11",
    number: 11,
    provider: "Azerbaijan Government",
    programName: "Heydar Aliyev International Education Grant",
    degreeLevel: "S1 / S2 / S3",
    countryOrRegion: "Azerbaijan",
    websiteUrl: "https://aida.mfa.gov.az/en/static/22",
    websiteLabel: "aida.mfa.gov.az",
  },
  {
    id: "sch-12",
    number: 12,
    provider: "Thailand Government (TICA)",
    programName: "Thailand International Postgraduate Programme (TIPP)",
    degreeLevel: "S2",
    countryOrRegion: "Thailand",
    websiteUrl: "https://tica-thaigov.mfa.go.th/en/page/scholarships-under-regional-frameworks?menu=62ffb83143573d2c700abab3",
    websiteLabel: "tica-thaigov.mfa.go.th",
  },
  {
    id: "sch-13",
    number: 13,
    provider: "Ministry of Education Taiwan",
    programName: "MoE Taiwan Scholarship",
    degreeLevel: "S1 / S2 / S3",
    countryOrRegion: "Taiwan",
    websiteUrl: "https://www.roc-taiwan.org/id_en/cat/31.html",
    websiteLabel: "roc-taiwan.org",
  },
  {
    id: "sch-14",
    number: 14,
    provider: "JASSO (Japan Student Services Org.)",
    programName: "MEXT Monbukagakusho & JASSO Honors Scholarship",
    degreeLevel: "Diploma / S1 / S2 / S3",
    countryOrRegion: "Jepang",
    websiteUrl: "https://www.studyinjapan.go.jp/en/planning/scholarship/",
    websiteLabel: "studyinjapan.go.jp",
    notes: "Mencakup G-to-G MEXT, Student Exchange Support Program, dan Tuition Reduction.",
  },
  {
    id: "sch-15",
    number: 15,
    provider: "Agency for Science, Technology & Research",
    programName: "A*STAR Singapore Scholarship",
    degreeLevel: "SMA / S1 / S2 / PhD",
    countryOrRegion: "Singapura",
    websiteUrl: "https://www.a-star.edu.sg/Scholarships",
    websiteLabel: "a-star.edu.sg/Scholarships",
  },
  {
    id: "sch-16",
    number: 16,
    provider: "DGIST Korea",
    programName: "DGIST International Undergraduate & Graduate Program",
    degreeLevel: "S1 / S2 / S3",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://www.dgist.ac.kr/iadm/html/sub02/02010402.html#tit_cont",
    websiteLabel: "dgist.ac.kr",
  },
  {
    id: "sch-17",
    number: 17,
    provider: "TIE-UPS Internasional (India–Indonesia)",
    programName: "TIE-UPS International Scholarship",
    degreeLevel: "S1",
    countryOrRegion: "India / Asia",
    websiteUrl: "http://itie-ups.com/recruitment/",
    websiteLabel: "itie-ups.com",
  },
  {
    id: "sch-18",
    number: 18,
    provider: "Mitsui & Co. Ltd. Indonesia",
    programName: "Mitsui-Bussan Scholarship Program for Indonesia",
    degreeLevel: "S1",
    countryOrRegion: "Jepang",
    websiteUrl: "https://www.mbkscholarship-id.com/",
    websiteLabel: "mbkscholarship-id.com",
  },
  {
    id: "sch-19",
    number: 19,
    provider: "Ajinomoto Foundation",
    programName: "Ajinomoto Postgraduate Scholarship",
    degreeLevel: "S2 / Research Student",
    countryOrRegion: "Jepang",
    websiteUrl: "https://www.ajinomoto.co.id/id/beasiswa",
    websiteLabel: "ajinomoto.co.id/beasiswa",
  },
  {
    id: "sch-20",
    number: 20,
    provider: "Research Grants Council Hong Kong",
    programName: "Hong Kong PhD Fellowship Scheme (HKPFS)",
    degreeLevel: "S3 / PhD",
    countryOrRegion: "Hong Kong",
    websiteUrl: "https://cerg1.ugc.edu.hk/hkpfs/",
    websiteLabel: "ugc.edu.hk/hkpfs",
    notes: "Berlaku di CityU, Lingnan, CUHK, EdUHK, PolyU, HKUST, HKBU, dan HKU.",
  },
  {
    id: "sch-21",
    number: 21,
    provider: "Korea National University of Arts (K-ARTS)",
    programName: "Art Major Asia (AMA) Scholarship",
    degreeLevel: "S1 / S2",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://www.karts.ac.kr/en/karts/ama.do",
    websiteLabel: "karts.ac.kr/ama",
  },
  {
    id: "sch-22",
    number: 22,
    provider: "University of Science & Technology (UST)",
    programName: "UST International Student Scholarship",
    degreeLevel: "S2 / S3",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://admission.ust.ac.kr/",
    websiteLabel: "admission.ust.ac.kr",
  },
  {
    id: "sch-23",
    number: 23,
    provider: "Pohang University of Science & Technology",
    programName: "POSTECH Graduate Fellowship",
    degreeLevel: "S2 / S3",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://adm-g.postech.ac.kr/ENG/admission/gist/",
    websiteLabel: "adm-g.postech.ac.kr",
  },
  {
    id: "sch-24",
    number: 24,
    provider: "Handong Global University",
    programName: "Handong Cornerstone & International Merit Scholarship",
    degreeLevel: "S1",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://www.handong.edu/eng/admission/undergraduate/under_guide/undergraduate/",
    websiteLabel: "handong.edu/eng",
    notes: "Termasuk jalur Outstanding International Students, TOPIK, & English Proficiency.",
  },
  {
    id: "sch-25",
    number: 25,
    provider: "KDI School of Public Policy & Management",
    programName: "Global Ambassador Scholarship (GAS) & Seoul G20 Fellowship",
    degreeLevel: "S2 / S3",
    countryOrRegion: "Korea Selatan",
    websiteUrl: "https://www.kdischool.ac.kr/#/admissions/cp/international/scholarship",
    websiteLabel: "kdischool.ac.kr",
  },
  {
    id: "sch-26",
    number: 26,
    provider: "Asian Institute of Technology (AIT)",
    programName: "His Majesty the King's Scholarship (Master & Doctoral)",
    degreeLevel: "S2 / S3",
    countryOrRegion: "Thailand",
    websiteUrl: "https://ait.ac.th/student/student-international-exchange/",
    websiteLabel: "ait.ac.th",
  },
  {
    id: "sch-27",
    number: 27,
    provider: "Tokyo Institute of Technology (Institute of Science Tokyo)",
    programName: "Monbukagakusho Honors (JASSO) & ADB-Japan Scholarship",
    degreeLevel: "S1 / S2",
    countryOrRegion: "Jepang",
    websiteUrl: "https://www.titech.ac.jp/english/student-support/prospective-students/scholarships/jasso",
    websiteLabel: "titech.ac.jp",
  },
  {
    id: "sch-28",
    number: 28,
    provider: "Tohoku University",
    programName: "Monbukagakusho Honors Scholarship",
    degreeLevel: "S1 / S2",
    countryOrRegion: "Jepang",
    websiteUrl: "https://www.jasso.go.jp/en/ryugaku/scholarship_j/shoreihi/about.html",
    websiteLabel: "jasso.go.jp",
  },
];
