/**
 * Cloudflare R2 Object Storage Configuration & Helper
 * Compatible with S3 API (PutObject / GetObject / DeleteObject)
 */

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
}

export function getR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.R2_BUCKET_NAME || "bk-connect-evidence";
  const publicUrl = process.env.R2_PUBLIC_URL || "";

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicUrl,
  };
}

export function getR2Endpoint(accountId: string): string {
  return `https://${accountId}.r2.cloudflarestorage.com`;
}

export function buildEvidenceObjectKey(reportNumber: string, fileName: string): string {
  const sanitizedReport = reportNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
  const sanitizedFile = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `evidence/${sanitizedReport}/${Date.now()}-${sanitizedFile}`;
}
