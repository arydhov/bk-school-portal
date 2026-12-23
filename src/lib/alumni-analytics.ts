import { AlumniPathway, AlumniRecord, ScholarshipRecord } from "@/types";
import { matchKnownCampus } from "@/lib/campus-registry";

export const SUB_PATHWAY_OPTIONS: string[] = [
  "SNBP",
  "SNBT",
  "Mandiri / SM",
  "IUP / PPKB / TS",
  "International Admission",
  "Beasiswa / Scholarship",
  "Reguler PTS",
  "Kedinasan",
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
  if (!raw) return "-";
  const known = matchKnownCampus(raw);
  if (known) return known.shortName;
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

export function normalizeOverseasCountry(location: string, institution = ""): string {
  const known = institution ? matchKnownCampus(institution) : null;
  if (known) {
    if (known.region === "OVERSEAS") return known.country;
    if (known.country === "Indonesia") return "Indonesia (Kampus Cabang LN)";
  }

  const u = `${location} ${institution}`.toUpperCase();
  if (u.includes("MALAYSIA") || u.includes("KUALA LUMPUR") || u.includes("SELANGOR")) {
    return "Malaysia";
  }
  if (u.includes("NEW ZEALAND") || u.includes("SELANDIA BARU") || u.includes("WELLINGTON") || u.includes("CHRISTCHURCH") || u.includes("DUNEDIN")) {
    return "Selandia Baru";
  }
  if (
    u.includes("AUSTRALIA") ||
    u.includes("SYDNEY") ||
    u.includes("MELBOURNE") ||
    u.includes("PERTH") ||
    u.includes("BRISBANE") ||
    u.includes("ADELAIDE") ||
    u.includes("CANBERRA")
  ) {
    return "Australia";
  }
  if (
    u.includes("ENGLAND") ||
    u.includes("INGGRIS") ||
    u.includes("UNITED KINGDOM") ||
    u.includes("SCOTLAND") ||
    u.includes("LONDON") ||
    /\bUK\b/.test(u)
  ) {
    return "Inggris (UK)";
  }
  if (u.includes("BELANDA") || u.includes("NETHERLANDS") || u.includes("HOLLAND")) {
    return "Belanda";
  }
  if (u.includes("KANADA") || u.includes("CANADA") || u.includes("TORONTO") || u.includes("VANCOUVER")) {
    return "Kanada";
  }
  if (u.includes("JEPANG") || u.includes("JAPAN") || u.includes("TOKYO") || u.includes("BEPPU")) {
    return "Jepang";
  }
  if (u.includes("CHINA") || u.includes("TIONGKOK") || u.includes("BEIJING") || u.includes("HARBIN")) {
    return "Tiongkok / China";
  }
  if (u.includes("SINGAPURA") || u.includes("SINGAPORE")) return "Singapura";
  if (u.includes("AMERIKA") || u.includes("USA") || u.includes("HAWAI") || /\bUS\b/.test(u)) {
    return "Amerika Serikat";
  }
  if (u.includes("JERMAN") || u.includes("GERMANY")) return "Jerman";
  if (u.includes("FILIPINA") || u.includes("PHILIPPINES")) return "Filipina";
  if (u.includes("KOREA") || u.includes("SEOUL")) return "Korea Selatan";
  if (u.includes("TAIWAN") || u.includes("TAIPEI")) return "Taiwan";
  if (u.includes("TURKI") || u.includes("TURKEY") || u.includes("TURKIYE")) return "Turki";
  if (u.includes("MESIR") || u.includes("EGYPT")) return "Mesir";
  if (u.includes("INDONESIA")) return "Indonesia (Kampus Cabang LN)";
  const parts = location.split(",");
  return (parts[parts.length - 1] || location).trim() || "Lainnya";
}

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
