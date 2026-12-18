/**
 * Feature engineering — TypeScript twin of ml/features.py.
 * Copyright (c) 2026 Kalash Gite. All rights reserved.
 */
export const OCEAN_CATEGORIES = ["<1H OCEAN", "INLAND", "ISLAND", "NEAR BAY", "NEAR OCEAN"] as const;
export type OceanProximity = (typeof OCEAN_CATEGORIES)[number];

export const OCEAN_LABELS: Record<OceanProximity, string> = {
  "<1H OCEAN": "Under 1h from ocean",
  INLAND: "Inland",
  ISLAND: "Island",
  "NEAR BAY": "Near the bay",
  "NEAR OCEAN": "Near the ocean",
};

const METROS: [number, number][] = [
  [37.7749, -122.4194], [34.0522, -118.2437], [32.7157, -117.1611],
  [37.3382, -121.8863], [38.5816, -121.4944],
];

export interface HouseInput {
  latitude: number; longitude: number; medianIncome: number;
  houseAge: number; avgRooms: number; avgBedrooms: number;
  avgOccupancy: number; population: number; oceanProximity: OceanProximity;
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = 6371.0088;
  const rad = (d: number) => (d * Math.PI) / 180;
  const p1 = rad(lat1), p2 = rad(lat2);
  const dphi = p2 - p1, dl = rad(lon2) - rad(lon1);
  const a = Math.sin(dphi / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(a));
}

export function buildFeatures(h: HouseInput): number[] {
  const d = METROS.map(([la, lo]) => haversineKm(h.latitude, h.longitude, la, lo));
  const oneHot = OCEAN_CATEGORIES.map((c) => (c === h.oceanProximity ? 1 : 0));
  return [
    h.longitude, h.latitude, h.houseAge, h.medianIncome,
    h.avgRooms,
    h.avgBedrooms / h.avgRooms,
    h.avgOccupancy,
    Math.log1p(h.population),
    Math.min(...d),
    d[0], d[1],
    ...oneHot,
  ];
}