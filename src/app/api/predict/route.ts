import { OCEAN_CATEGORIES, type HouseInput, type OceanProximity } from "@/lib/features";
import { predictHouse } from "@/lib/model";
import { savePrediction } from "@/lib/history";

export const dynamic = "force-dynamic";

const RANGES: Record<string, [number, number]> = {
  latitude: [32, 42.5], longitude: [-125, -114], medianIncome: [0.3, 16],
  houseAge: [1, 60], avgRooms: [1.5, 15], avgBedrooms: [0.3, 6],
  avgOccupancy: [0.8, 10], population: [3, 40000],
};

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const input: Record<string, number> = {};
  for (const [key, [min, max]] of Object.entries(RANGES)) {
    const v = Number(body[key]);
    if (!Number.isFinite(v) || v < min || v > max) {
      return Response.json({ error: `"${key}" must be a number between ${min} and ${max}` }, { status: 400 });
    }
    input[key] = v;
  }
  const ocean = String(body.oceanProximity) as OceanProximity;
  if (!OCEAN_CATEGORIES.includes(ocean)) {
    return Response.json({ error: "Invalid oceanProximity" }, { status: 400 });
  }
  if (input.avgBedrooms > input.avgRooms) {
    return Response.json({ error: "avgBedrooms cannot exceed avgRooms" }, { status: 400 });
  }

  const house = { ...input, oceanProximity: ocean } as unknown as HouseInput;
  const result = predictHouse(house);

  let saved = false;
  if (body.save === true) {
    const label = String(body.label ?? "Custom location").slice(0, 60) || "Custom location";
    saved = await savePrediction({
      label, latitude: house.latitude, longitude: house.longitude,
      medianIncome: house.medianIncome, houseAge: Math.round(house.houseAge),
      avgRooms: house.avgRooms, avgBedrooms: house.avgBedrooms,
      avgOccupancy: house.avgOccupancy, population: Math.round(house.population),
      oceanProximity: house.oceanProximity, predictedPrice: Math.round(result.price),
    });
  }

  return Response.json({ ...result, saved });
}