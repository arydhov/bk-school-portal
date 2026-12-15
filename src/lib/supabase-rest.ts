function getEnvVar(name: string): string | undefined {
  if (process.env[name]) return process.env[name];
  const cfCtx = (
    globalThis as Record<symbol, { env?: Record<string, string | undefined> } | undefined>
  )[Symbol.for("__cloudflare-context__")];
  return cfCtx?.env?.[name];
}

function getSupabaseConfig() {
  const url = getEnvVar("NEXT_PUBLIC_SUPABASE_URL");
  const key =
    getEnvVar("SUPABASE_SECRET_KEY") ||
    getEnvVar("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

  if (!url || !key) {
    throw new Error(
      "Supabase env vars (NEXT_PUBLIC_SUPABASE_URL / key) belum dikonfigurasi."
    );
  }
  return { url: url.replace(/\/$/, ""), key };
}

export async function sbRequest<T = unknown>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    prefer?: string;
  } = {}
): Promise<T> {
  const { url, key } = getSupabaseConfig();
  const headers: Record<string, string> = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
  if (options.prefer) {
    headers["Prefer"] = options.prefer;
  }

  const res = await fetch(`${url}/rest/v1/${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase REST error (${res.status}): ${errText}`);
  }

  if (res.status === 204) {
    return [] as unknown as T;
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : []) as T;
}

export async function sbSelect<T = Record<string, unknown>>(
  table: string,
  query = "select=*"
): Promise<T[]> {
  return sbRequest<T[]>(`${table}?${query}`, { method: "GET" });
}

export async function sbInsert<T = Record<string, unknown>>(
  table: string,
  rows: unknown,
  options?: { onConflict?: string; ignoreDuplicates?: boolean; returning?: boolean }
): Promise<T[]> {
  const preferParts: string[] = [];
  if (options?.ignoreDuplicates) {
    preferParts.push("resolution=ignore-duplicates");
  }
  if (options?.returning !== false) {
    preferParts.push("return=representation");
  }
  const query = options?.onConflict
    ? `?on_conflict=${encodeURIComponent(options.onConflict)}`
    : "";
  return sbRequest<T[]>(`${table}${query}`, {
    method: "POST",
    body: rows,
    prefer: preferParts.join(","),
  });
}

export async function sbUpdate<T = Record<string, unknown>>(
  table: string,
  filterQuery: string,
  patch: Record<string, unknown>
): Promise<T[]> {
  return sbRequest<T[]>(`${table}?${filterQuery}`, {
    method: "PATCH",
    body: patch,
    prefer: "return=representation",
  });
}

export async function sbDelete(table: string, filterQuery: string): Promise<void> {
  await sbRequest(`${table}?${filterQuery}`, {
    method: "DELETE",
  });
}
