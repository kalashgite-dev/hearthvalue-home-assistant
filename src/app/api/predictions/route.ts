import { recentPredictions } from "@/lib/history";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await recentPredictions(8);
  return Response.json({ rows });
}