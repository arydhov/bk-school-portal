import { NextResponse } from "next/server";
import { sbInsert } from "@/lib/supabase-rest";
import { getSessionUser } from "@/lib/auth";
import {
  getAlumniCohort,
  parseAlumniNotes,
  serializeAlumniNotes,
} from "@/lib/alumni-analytics";
import { AlumniPathway } from "@/types";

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

    const body = (await req.json()) as { records?: BulkAlumniInput[] };
    const records = Array.isArray(body.records) ? body.records.slice(0, 500) : [];
    if (records.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada baris data alumni valid untuk diimpor." },
        { status: 400 }
      );
    }

    const uniqueClasses = Array.from(
      new Set(records.map((r) => String(r.lastClass || "").trim()).filter(Boolean))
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

    const insertPayload = records
      .filter((r) => r.fullName?.trim() && r.institution?.trim() && r.majorOrRole?.trim())
      .map((r) => {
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

    if (insertPayload.length === 0) {
      return NextResponse.json(
        { error: "Pastikan kolom Nama, Institusi, dan Jurusan terisi." },
        { status: 400 }
      );
    }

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

    return NextResponse.json({ alumni: mapped, count: mapped.length });
  } catch (err) {
    console.error("[POST /api/alumni/bulk]", err);
    return NextResponse.json(
      { error: "Gagal mengimpor data alumni secara massal." },
      { status: 500 }
    );
  }
}
