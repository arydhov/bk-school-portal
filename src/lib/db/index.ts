import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn(
    "[DB] DATABASE_URL belum diset. Aplikasi berjalan dalam mode demo/mock data."
  );
}

const globalForDb = globalThis as unknown as {
  pgPool: Pool | undefined;
};

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString: connectionString || "postgresql://localhost:5432/bk_connect",
    // Supabase Transaction/Session Pooler membutuhkan SSL
    ssl: connectionString?.includes("supabase")
      ? { rejectUnauthorized: false }
      : undefined,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pgPool = pool;
}

export const db = drizzle(pool, { schema });
