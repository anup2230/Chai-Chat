import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Database = PostgresJsDatabase<typeof schema>;

// Reused across hot reloads so `next dev` does not exhaust connections.
const globalForDb = globalThis as unknown as { saathDb?: Database };

function createDb(): Database {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  // `prepare: false` keeps pooled hosts (Neon, Supabase) working.
  return drizzle(postgres(url, { max: 10, prepare: false }), { schema });
}

export function getDb(): Database {
  return (globalForDb.saathDb ??= createDb());
}
