import { doublePrecision, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const predictions = pgTable("predictions", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  label: text("label").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  medianIncome: doublePrecision("median_income").notNull(),
  houseAge: integer("house_age").notNull(),
  avgRooms: doublePrecision("avg_rooms").notNull(),
  avgBedrooms: doublePrecision("avg_bedrooms").notNull(),
  avgOccupancy: doublePrecision("avg_occupancy").notNull(),
  population: integer("population").notNull(),
  oceanProximity: text("ocean_proximity").notNull(),
  predictedPrice: integer("predicted_price").notNull(),
});

export type PredictionRow = typeof predictions.$inferSelect;
