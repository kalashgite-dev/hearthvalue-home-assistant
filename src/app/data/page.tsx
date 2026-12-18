import type { Metadata } from "next";
import CaliforniaMap from "@/components/CaliforniaMap";
import ChartCard from "@/components/ChartCard";
import { fmtK, report } from "@/lib/report";

export const metadata: Metadata = {
  title: "Data Explorer — HearthValue",
  description: "Dataset audit, cleaning decisions, engineered features and exploratory charts.",
};

export default function DataExplorer() {
  const c = report.cleaning;
  const q = report.price_quantiles;

  const flow = [
    { l: "Raw rows", v: c.rows_raw.toLocaleString("en-US"), bg: "bg-slate" },
    { l: "Censored targets removed", v: `−${c.dropped_capped_target}`, bg: "bg-ruby text-white" },
    { l: "Impossible ratios removed", v: `−${c.dropped_ratio_outliers}`, bg: "bg-gold text-obsidian" },
    { l: "Missing bedrooms imputed", v: `${c.missing_total_bedrooms}`, bg: "bg-emerald text-obsidian" },
    { l: "Clean modelling rows", v: c.rows_clean.toLocaleString("en-US"), bg: "bg-sapphire text-white" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-14">
      <header className="animate-rise max-w-3xl">
        <p className="eyebrow" style={{ color: "var(--color-gold)" }}>Data Explorer</p>
        <h1 className="mt-2 text-5xl font-extrabold leading-[1] tracking-tight sm:text-6xl">
          Know the data <span className="marker-hl">before</span> the model.
        </h1>
        <p className="mt-5 text-lg font-medium text-ink-dim">
          The public <a className="font-extrabold underline decoration-amber decoration-4 underline-offset-4 text-ink" href={report.meta.dataset_url} target="_blank" rel="noreferrer">California Housing</a> dataset
          (1990 US Census). Each row is a census block group with location, income, age and household statistics.
        </p>
      </header>
      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {flow.map((f) => (
          <div key={f.l} className={`card p-4 ${f.bg} text-obsidian`}>
            <p className="text-3xl font-extrabold tracking-tight">{f.v}</p>
            <p className="mt-1 text-sm font-bold opacity-80">{f.l}</p>
          </div>
        ))}
      </section>
      <section className="mt-14 grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="card p-5">
            <CaliforniaMap points={report.map_points} />
          </div>
        </div>
        <div className="lg:col-span-7">
          <p className="eyebrow" style={{ color: "var(--color-gold)" }}>{report.map_points.length.toLocaleString("en-US")} sampled districts</p>
          <h2 className="mt-1 text-4xl font-extrabold tracking-tight">California, painted by price</h2>
          <p className="mt-3 font-medium text-ink-dim">
            Expensive pockets glow yellow along the Bay Area and the Los Angeles–San Diego coast; violet inland districts are
            far cheaper. That geography is why location features — raw coordinates plus distances to five metros — carry so much weight.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[["Min", q[0]], ["Median", q[50]], ["P90", q[90]], ["Max", q[99]]].map(([l, v]) => (
              <div key={l as string} className="card-flat p-3 text-center">
                <p className="eyebrow text-[0.62rem] text-ink-dim">{l as string}</p>
                <p className="text-2xl font-extrabold text-ink">{fmtK(v as number)}</p>
              </div>
            ))}
          </div>
          <ul className="mt-6 space-y-2 text-sm font-medium text-ink-dim">
            <li><span style={{ color: "var(--color-amber)" }}>●</span> <b className="text-ink">Censoring:</b> house values are capped at $500,001 — those rows would teach the model a false ceiling, so they're removed.</li>
            <li><span style={{ color: "var(--color-sapphire)" }}>●</span> <b className="text-ink">Skew:</b> prices are right-skewed, so models train on <code className="font-mono text-ink">log(price)</code> and predictions are exponentiated back.</li>
            <li><span style={{ color: "var(--color-emerald)" }}>●</span> <b className="text-ink">Leakage-safe:</b> the split happens before any imputation statistic is computed.</li>
          </ul>
        </div>
      </section>
      <section className="mt-16">
        <h2 className="text-3xl font-extrabold tracking-tight">Feature dictionary</h2>
        <p className="mt-2 font-medium text-ink-dim">{report.meta.n_features} model inputs — {report.features.filter((f) => f.engineered).length} of them engineered by hand.</p>
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="bg-ebony text-ink">
                {["Feature", "Type", "5th pct", "Median", "95th pct", "What it captures"].map((h) => (
                  <th key={h} className="eyebrow px-4 py-3 text-[0.68rem] font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.features.map((f) => (
                <tr key={f.name} className="border-b border-ink/10 last:border-0">
                  <td className="px-4 py-2.5 font-mono text-xs font-medium text-ink">{f.name}</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded-full border px-2 py-0.5 text-[0.68rem] font-extrabold ${f.engineered ? "bg-amber text-obsidian border-amber" : "bg-obsidian border-ink/20 text-ink-dim"}`}>
                      {f.engineered ? "engineered" : "raw / encoded"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-ink">{f.p05.toFixed(2)}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-ink">{f.median.toFixed(2)}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-ink">{f.p95.toFixed(2)}</td>
                  <td className="px-4 py-2.5 font-medium text-ink-dim">{f.description.replace("ENGINEERED: ", "")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-16">
        <p className="eyebrow" style={{ color: "var(--color-gold)" }}>Rendered with Matplotlib</p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight">Exploratory analysis</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <ChartCard file="price_distribution.png" title="Target distribution" accent="bg-amber"
            caption="Right-skewed prices motivate the log-transformed target." />
          <ChartCard file="income_vs_price.png" title="Income vs price" accent="bg-emerald"
            caption="Hexbin density with a binned-median trend: the single strongest raw predictor." />
          <ChartCard file="geo_price_map.png" title="Geographic price map" accent="bg-ruby"
            caption="Latitude/longitude scatter coloured by value; dot size is population." />
          <ChartCard file="correlation_heatmap.png" title="Correlation matrix" accent="bg-amber"
            caption="Engineered distance features correlate with price and with each other — a reason to prefer tree ensembles." />
        </div>
      </section>
    </div>
  );
}