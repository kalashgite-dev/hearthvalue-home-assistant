import Link from "next/link";
import HouseArt from "@/components/HouseArt";
import Predictor, { type HistoryItem } from "@/components/Predictor";
import { recentPredictions } from "@/lib/history";
import { fmtUsd, report } from "@/lib/report";

export const dynamic = "force-dynamic";

const SKILLS = ["Python", "NumPy", "Pandas", "Scikit-learn", "Matplotlib"];
const MARQUEE = [
  "REGRESSION", "FEATURE ENGINEERING", "MODEL EVALUATION", "CROSS-VALIDATION", "HYPER-PARAMETER TUNING",
  "GRADIENT BOOSTING", "PERMUTATION IMPORTANCE", "RESIDUAL ANALYSIS",
];

export default async function Home() {
  const rows = await recentPredictions(8);
  const history: HistoryItem[] = rows.map((r) => ({
    id: r.id,
    createdAt: r.createdAt.toISOString(),
    label: r.label,
    predictedPrice: r.predictedPrice,
    medianIncome: r.medianIncome,
    houseAge: r.houseAge,
    oceanProximity: r.oceanProximity,
  }));
  const b = report.best;
  const c = report.cleaning;

  const stats = [
    { k: b.r2.toFixed(3), l: "Test R²", d: "variance of prices explained", bg: "bg-gold" },
    { k: fmtUsd(b.mae), l: "Mean abs. error", d: "average miss per district", bg: "bg-emerald" },
    { k: `${b.within20.toFixed(0)}%`, l: "Within ±20%", d: "of predictions land close", bg: "bg-ruby" },
    { k: c.rows_clean.toLocaleString("en-US"), l: "Districts used", d: `${report.meta.n_features} engineered features`, bg: "bg-sapphire" },
  ];

  const steps = [
    { n: "01", t: "Collect & clean", c: "bg-gold text-obsidian", d: `${c.rows_raw.toLocaleString("en-US")} public census rows. Removed ${c.dropped_capped_target} censored targets and ${c.dropped_ratio_outliers} impossible ratios, imputed ${c.missing_total_bedrooms} missing bedroom counts from training data only.` },
    { n: "02", t: "Engineer features", c: "bg-emerald text-obsidian", d: "Rooms/household, bedroom ratio, occupancy, log-population, haversine distance to 5 metros, and one-hot coastal proximity." },
    { n: "03", t: "Benchmark & tune", c: "bg-ruby text-white", d: `6 regressors compared with 5-fold CV. Gradient Boosting tuned with RandomizedSearchCV, trained on log(price). ${report.meta.n_estimators} trees.` },
    { n: "04", t: "Evaluate & explain", c: "bg-sapphire text-white", d: "MAE, RMSE, R², MAPE and ±10/20% accuracy on an untouched 20% test set, plus permutation importance and residual plots." },
  ];

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-14 lg:grid-cols-12 lg:pt-20">
          <div className="animate-rise lg:col-span-7">
            <span className="chip" style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}>
              <span className="h-2 w-2 rounded-full bg-gold" /> Machine-learning portfolio project
            </span>
            <h1 className="mt-6 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">
              What is a home <span className="marker-hl">really</span> worth?
            </h1>
            <p className="mt-6 max-w-xl text-lg font-medium text-ink-dim">
              A regression model trained on <b className="text-ink">{report.cleaning.rows_clean.toLocaleString("en-US")} California neighbourhoods</b> that
              turns location and property features into a price — with an honest error band and an explanation of
              what moved the number.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#predict" className="btn btn-primary text-lg">Try the predictor →</a>
              <Link href="/model" className="btn btn-ghost text-lg">Open the Model Lab</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {SKILLS.map((s, i) => (
                <span key={s} className="chip" style={{ borderColor: ["var(--color-gold)", "var(--color-emerald)", "var(--color-ruby)", "var(--color-sapphire)", "var(--color-amber)"][i], color: ["var(--color-gold)", "var(--color-emerald)", "var(--color-ruby)", "var(--color-sapphire)", "var(--color-amber)"][i] }}>{s}</span>
              ))}
            </div>
          </div>
          <div className="relative lg:col-span-5">
            <div className="card relative aspect-[6/5] overflow-hidden rotate-[1.5deg] glow-gold">
              <HouseArt />
            </div>
            <div className="animate-floaty card-ghost absolute -left-4 top-8 px-4 py-2 font-extrabold [--r:-6deg] sm:-left-8">
              <span className="eyebrow block text-[0.6rem]">Test R²</span>
              <span className="text-2xl text-gold">{b.r2.toFixed(2)}</span>
            </div>
            <div className="animate-floaty card-ghost absolute -right-3 bottom-10 px-4 py-2 font-extrabold [--r:5deg] sm:-right-6" style={{ animationDelay: "1.2s" }}>
              <span className="eyebrow block text-[0.6rem]">Predicted</span>
              <span className="text-2xl text-emerald">$312,400</span>
            </div>
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl gap-5 px-5 pb-14 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className={`card p-5 ${s.bg} text-obsidian`}>
              <p className="text-4xl font-extrabold tracking-tight">{s.k}</p>
              <p className="mt-1 font-extrabold">{s.l}</p>
              <p className="text-sm font-medium opacity-80">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="-rotate-1 border-y border-ink/20 bg-gradient-to-r from-sapphire via-gold to-emerald py-3">
          <div className="animate-marquee flex gap-8 whitespace-nowrap text-lg font-extrabold tracking-wide text-obsidian">
            {[...MARQUEE, ...MARQUEE].map((m, i) => (
              <span key={i} className="flex items-center gap-8">
                {m} <span className="text-obsidian/50">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow" style={{ color: "var(--color-gold)" }}>Live model · scored in real time</p>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Drop a pin. Tune the home. Watch the price move.</h2>
          <p className="mt-3 font-medium text-ink-dim">
            Every slider change re-runs the full {report.meta.n_estimators}-tree ensemble exported from scikit-learn.
          </p>
        </div>
        <Predictor points={report.map_points} initialHistory={history} />
      </section>
      <section className="mx-auto max-w-7xl px-5 pt-24">
        <p className="eyebrow" style={{ color: "var(--color-gold)" }}>The pipeline</p>
        <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">From raw census rows to a price tag</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="card p-6 transition hover:-translate-y-1 hover:shadow-xl">
              <span className={`inline-block rounded-xl border px-3 py-1 font-mono text-lg font-medium ${s.c}`}>{s.n}</span>
              <h3 className="mt-4 text-2xl font-extrabold text-ink">{s.t}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink-dim">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/model" className="btn btn-primary">See the full evaluation →</Link>
          <Link href="/data" className="btn btn-ghost">Browse the dataset →</Link>
        </div>
      </section>
    </>
  );
}
