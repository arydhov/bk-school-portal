import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getEvidenceBucket(): Promise<R2Bucket | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    return (ctx.env as CloudflareEnv & { EVIDENCE_BUCKET?: R2Bucket }).EVIDENCE_BUCKET ?? null;
  } catch {
    return null;
  }
}

export function buildEvidenceObjectKey(folderPrefix: string, fileName: string): string {
  const safeFolder = (folderPrefix || "general").replace(/[^a-zA-Z0-9_-]/g, "_");
  const safeFile = (fileName || "bukti.jpg").replace(/[^a-zA-Z0-9._-]/g, "_");
  const rand = Math.random().toString(36).slice(2, 8);
  return `evidence/${safeFolder}/${Date.now()}-${rand}-${safeFile}`;
}

export function extractR2KeyFromFileUrl(fileUrl: string): string | null {
  if (fileUrl.startsWith("/api/evidence/")) {
    return fileUrl.slice("/api/evidence/".length);
  }
  return null;
}

export async function uploadBytesToR2(
  bytes: Uint8Array | ArrayBuffer,
  contentType: string,
  fileName: string,
  folderPrefix = "reports"
): Promise<{ r2Key: string; fileUrl: string; mimeType: string } | null> {
  const bucket = await getEvidenceBucket();
  if (!bucket) return null;

  const r2Key = buildEvidenceObjectKey(folderPrefix, fileName);
  await bucket.put(r2Key, bytes, {
    httpMetadata: {
      contentType: contentType || "image/jpeg",
    },
  });

  return {
    r2Key,
    fileUrl: `/api/evidence/${r2Key}`,
    mimeType: contentType || "image/jpeg",
  };
}

export async function uploadDataUrlToR2(
  dataUrl: string,
  fileName: string,
  folderPrefix = "reports"
): Promise<{ r2Key: string; fileUrl: string; mimeType: string } | null> {
  if (!dataUrl.startsWith("data:")) return null;
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;

  const mimeType = match[1] || "image/jpeg";
  const base64 = match[2];
  const binaryStr = atob(base64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }

  return uploadBytesToR2(bytes, mimeType, fileName, folderPrefix);
}
