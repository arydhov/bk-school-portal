import { NextResponse } from "next/server";
import { sbInsert, sbSelect } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";
import {
  getAlumniCohort,
  normalizeCampusShortName,
  normalizeStudentNameKey,
  parseAlumniNotes,
  serializeAlumniNotes,
} from "@/lib/alumni-analytics";
import { AlumniPathway } from "@/types";
import { isLegacyOrInvalidClass } from "@/lib/taxonomy";

interface BulkAlumniInput {
  fullName?: string;
  graduationYear?: string;
  lastClass?: string;
  pathway?: AlumniPathway;
  institution?: string;
  majorOrRole?: string;
  location?: string;
  contact?: string;
  notes?: string;
  subPathway?: string;
  cohort?: number;
}

interface DbAlumniRow {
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

const VALID_PATHWAYS: AlumniPathway[] = [
  "PTN",
  "PTS",
  "Luar Negeri",
  "Kedinasan",
  "Bekerja / Wirausaha",
];

function normalizePathwayInput(raw?: string): AlumniPathway {
  const u = (raw || "").toUpperCase();
  if (u.includes("LUAR") || u.includes("ABROAD") || u.includes("INT")) return "Luar Negeri";
  if (u.includes("PTS") || u.includes("SWASTA")) return "PTS";
  if (u.includes("DINAS")) return "Kedinasan";
  if (u.includes("KERJA") || u.includes("WIRA") || u.includes("WORK")) {
    return "Bekerja / Wirausaha";
  }
  const exact = VALID_PATHWAYS.find((p) => p.toUpperCase() === u);
  return exact || "PTN";
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const body = (await req.json()) as {
      records?: BulkAlumniInput[];
      skipDuplicates?: boolean;
    };
    const skipDuplicates = body.skipDuplicates !== false;
    const records = Array.isArray(body.records) ? body.records.slice(0, 500) : [];
    if (records.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada baris data alumni valid untuk diimpor." },
        { status: 400 }
      );
    }

    const seenKeys = new Set<string>();
    if (skipDuplicates) {
      const existingRows = await sbSelect<{
        full_name: string;
        institution: string;
      }>("alumni_records", "select=full_name,institution");
      for (const row of existingRows) {
        const key = `${normalizeStudentNameKey(row.full_name)}::${normalizeCampusShortName(row.institution).toUpperCase()}`;
        seenKeys.add(key);
      }
    }

    const validRecords = records.filter(
      (r) => r.fullName?.trim() && r.institution?.trim() && r.majorOrRole?.trim()
    );
    const dedupedRecords: BulkAlumniInput[] = [];
    let skippedDuplicates = 0;

    for (const r of validRecords) {
      const key = `${normalizeStudentNameKey(String(r.fullName))}` +
        `::${normalizeCampusShortName(String(r.institution)).toUpperCase()}`;
      if (skipDuplicates && seenKeys.has(key)) {
        skippedDuplicates++;
        continue;
      }
      seenKeys.add(key);
      dedupedRecords.push(r);
    }

    if (dedupedRecords.length === 0) {
      return NextResponse.json({
        alumni: [],
        count: 0,
        skippedDuplicates,
      });
    }

    const uniqueClasses = Array.from(
      new Set(
        dedupedRecords
          .map((r) => String(r.lastClass || "").trim())
          .filter((cls) => cls && !isLegacyOrInvalidClass(cls))
      )
    );
    if (uniqueClasses.length > 0) {
      await sbInsert(
        "classes",
        uniqueClasses.map((cls) => ({
          grade_level: cls.split(" ")[0] || "XII",
          class_name: cls,
        })),
        { onConflict: "class_name", ignoreDuplicates: true }
      );
    }

    const insertPayload = dedupedRecords.map((r) => {
      const pathway = normalizePathwayInput(r.pathway);
      const year = String(r.graduationYear || "2026").trim();
      const serializedNotes = serializeAlumniNotes(
        r.subPathway,
        r.notes,
        r.cohort
      );
      return {
        full_name: String(r.fullName || "").trim(),
        graduation_year: year,
        last_class: String(r.lastClass || "XII F1").trim(),
        pathway,
        institution: String(r.institution || "").trim(),
        major_or_role: String(r.majorOrRole || "").trim(),
        location: String(r.location || "Indonesia").trim(),
        contact: r.contact?.trim() || null,
        notes: serializedNotes,
        created_by: sessionUser.id,
      };
    });

    const createdRows = await sbInsert<DbAlumniRow>("alumni_records", insertPayload);

    const mapped = createdRows.map((created) => {
      const pw = created.pathway as AlumniPathway;
      const parsed = parseAlumniNotes(
        created.notes ?? undefined,
        pw,
        created.institution
      );
      return {
        id: created.id,
        fullName: created.full_name,
        graduationYear: created.graduation_year,
        lastClass: created.last_class,
        pathway: pw,
        institution: created.institution,
        majorOrRole: created.major_or_role,
        location: created.location ?? "Indonesia",
        contact: created.contact ?? undefined,
        notes: parsed.cleanNotes || undefined,
        subPathway: parsed.subPathway,
        cohort:
          getAlumniCohort({
            graduationYear: created.graduation_year,
            notes: created.notes ?? undefined,
          }) ?? undefined,
      };
    });

    return NextResponse.json({
      alumni: mapped,
      count: mapped.length,
      skippedDuplicates,
    });
  } catch (err) {
    console.error("[POST /api/alumni/bulk]", err);
    return NextResponse.json(
      { error: "Gagal mengimpor data alumni secara massal." },
      { status: 500 }
    );
  }
}
