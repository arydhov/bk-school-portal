import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { uploadBytesToR2, uploadDataUrlToR2 } from "@/lib/storage/r2";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "BK") {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const folder = String(formData.get("folder") || "counseling");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
      }
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan." },
          { status: 400 }
        );
      }
      const buffer = await file.arrayBuffer();
      const uploaded = await uploadBytesToR2(buffer, file.type, file.name, folder);
      if (!uploaded) {
        return NextResponse.json(
          { error: "R2 Bucket belum tersedia di environment ini." },
          { status: 503 }
        );
      }
      return NextResponse.json({
        id: `r2-${Date.now()}`,
        name: file.name,
        r2Key: uploaded.r2Key,
        dataUrl: uploaded.fileUrl,
      });
    }

    const body = (await req.json()) as {
      name?: string;
      dataUrl?: string;
      folder?: string;
    };
    const name = String(body.name || "bukti.jpg");
    const dataUrl = String(body.dataUrl || "");
    const folder = String(body.folder || "counseling");

    const uploaded = await uploadDataUrlToR2(dataUrl, name, folder);
    if (!uploaded) {
      return NextResponse.json(
        { error: "Gagal mengunggah foto ke R2 Storage." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      id: `r2-${Date.now()}`,
      name,
      r2Key: uploaded.r2Key,
      dataUrl: uploaded.fileUrl,
    });
  } catch (err) {
    console.error("[POST /api/evidence]", err);
    return NextResponse.json(
      { error: "Gagal mengunggah file ke Cloudflare R2." },
      { status: 500 }
    );
  }
}
