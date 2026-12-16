import { sbInsert, sbSelect } from "@/lib/supabase-rest";
import { hashPassword } from "@/lib/auth";
import { INITIAL_DROPDOWN_OPTIONS } from "@/lib/mock-data";

let seedPromise: Promise<void> | null = null;

async function syncOfficialTaxonomy() {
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
}

async function runSeed() {
  const existingUsers = await sbSelect<{ id: string }>(
    "users",
    "select=id&limit=1"
  );
  if (existingUsers.length > 0) {
    await syncOfficialTaxonomy();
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

  await sbInsert<{ id: string; email: string }>(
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

  await syncOfficialTaxonomy();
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
