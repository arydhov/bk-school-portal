import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getEvidenceBucket } from "@/lib/storage/r2";
import { sbSelect } from "@/lib/supabase-rest";

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { key } = await context.params;
    const r2Key = key.join("/");
    if (!r2Key || r2Key.includes("..")) {
      return NextResponse.json({ error: "Invalid file key" }, { status: 400 });
    }

    // Jika Wali Murid, verifikasi foto benar-benar milik laporan/home visit anaknya sendiri
    if (sessionUser.role === "WALI_MURID") {
      if (r2Key.startsWith("evidence/home-visits/")) {
        const hvRows = await sbSelect<{ student_id: string | null; evidence_photos: { dataUrl?: string }[] }>(
          "home_visit_reports",
          "select=student_id,evidence_photos"
        );
        const matchedHv = hvRows.find(
          (row) =>
            Array.isArray(row.evidence_photos) &&
            row.evidence_photos.some((p) => p?.dataUrl === `/api/evidence/${r2Key}`)
        );
        if (!matchedHv?.student_id) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        const links = await sbSelect<{ student_id: string }>(
          "parent_students",
          `parent_user_id=eq.${encodeURIComponent(sessionUser.id)}&student_id=eq.${encodeURIComponent(matchedHv.student_id)}&select=student_id&limit=1`
        );
        if (links.length === 0) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
      } else {
        const attachments = await sbSelect<{ report_id: string }>(
          "report_attachments",
          `r2_key=eq.${encodeURIComponent(r2Key)}&select=report_id&limit=1`
        );
        const reportId = attachments[0]?.report_id;
        if (!reportId) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        const reports = await sbSelect<{ student_id: string; deleted_at: string | null }>(
          "counseling_reports",
          `id=eq.${encodeURIComponent(reportId)}&select=student_id,deleted_at&limit=1`
        );
        const rep = reports[0];
        if (!rep || rep.deleted_at) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        const links = await sbSelect<{ student_id: string }>(
          "parent_students",
          `parent_user_id=eq.${encodeURIComponent(sessionUser.id)}&student_id=eq.${encodeURIComponent(rep.student_id)}&select=student_id&limit=1`
        );
        if (links.length === 0) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
      }
    }

    const bucket = await getEvidenceBucket();
    if (!bucket) {
      return NextResponse.json(
        { error: "R2 Bucket unavailable" },
        { status: 503 }
      );
    }

    const object = await bucket.get(r2Key);
    if (!object) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      object.httpMetadata?.contentType || "image/jpeg"
    );
    headers.set("Cache-Control", "private, max-age=3600");

    return new NextResponse(object.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error("[GET /api/evidence/[...key]]", err);
    return NextResponse.json(
      { error: "Gagal mengambil foto dari R2." },
      { status: 500 }
    );
  }
}
