import { report } from "@/lib/report";

export const dynamic = "force-static";

export async function GET() {
  return Response.json({
    name: "HearthValue",
    author: report.meta.author,
    copyright: report.meta.copyright,
    description: "House price prediction using a tuned Gradient Boosting model on the California Housing dataset.",
    meta: report.meta,
    cleaning: report.cleaning,
    best: report.best,
    leaderboard: report.leaderboard,
    importance: report.importance,
  });
}