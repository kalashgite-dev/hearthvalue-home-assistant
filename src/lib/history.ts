import "server-only";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { predictions, type PredictionRow } from "@/db/schema";

let ready: Promise<void> | null = null;

function ensureTable(): Promise<void> {
  if (!ready) {
    ready = db.execute(
      sql`CREATE TABLE IF NOT EXISTS predictions (
        id serial PRIMARY KEY,
        created_at timestamptz NOT NULL DEFAULT now(),
        label text NOT NULL,
        latitude double precision NOT NULL,
        longitude double precision NOT NULL,
        median_income double precision NOT NULL,
        house_age integer NOT NULL,
        avg_rooms double precision NOT NULL,
        avg_bedrooms double precision NOT NULL,
        avg_occupancy double precision NOT NULL,
        population integer NOT NULL,
        ocean_proximity text NOT NULL,
        predicted_price integer NOT NULL
      )`
    ).then(() => undefined).catch((e) => { ready = null; throw e; });
  }
  return ready;
}

export async function recentPredictions(limit = 8): Promise<PredictionRow[]> {
  try {
    await ensureTable();
    return await db.select().from(predictions).orderBy(desc(predictions.createdAt)).limit(limit);
  } catch { return []; }
}

export async function savePrediction(row: typeof predictions.$inferInsert): Promise<boolean> {
  try {
    await ensureTable();
    await db.insert(predictions).values(row);
    return true;
  } catch { return false; }
}