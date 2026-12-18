import type { Metadata } from "next";
import ChartCard from "@/components/ChartCard";
import ScatterPlot from "@/components/ScatterPlot";
import { fmtUsd, report } from "@/lib/report";

export const metadata: Metadata = {
  title: "Model Lab — HearthValue",
  description: "Leaderboard, metrics, feature importance and diagnostics for the house price model.",
};

const fmtParam = (k: string, v: number) => `${k}=${Number.isInteger(v) ? v : v}`;

export default function ModelLab() {
  const { leaderboard, best, importance, meta, error_by_proximity: errProx } = report;
  const worstR2 = Math.min(...leaderboard.map((l) => l.r2));
  const maxImp = Math.max(...importance.map((i) => i.importance));
  const top = importance.slice(0, 10);

  const tiles = [
    { l: "R²", v: best.r2.toFixed(3), d: "hold-out test", bg: "bg-gold text-obsidian" },
    { l: "MAE", v: fmtUsd(best.mae), d: "mean absolute error", bg: "bg-emerald text-obsidian" },
    { l: "RMSE", v: fmtUsd(best.rmse), d: "root mean squared error", bg: "bg-ruby text-white" },
    { l: "MAPE", v: `${best.mape.toFixed(1)}%`, d: "mean abs. % error", bg: "bg-slate" },
    { l: "±10%", v: `${best.within10.toFixed(0)}%`, d: "predictions within 10%", bg: "bg-sapphire text-white" },
    { l: "CV R²", v: `${best.cv_r2_mean.toFixed(3)}`, d: `± ${best.cv_r2_std.toFixed(3)} (5-fold)`, bg: "bg-slate" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-14">
      <header className="animate-rise max-w-3xl">
        <p className="eyebrow" style={{ color: "var(--color-gold)" }}>Model Lab</p>
        <h1 className="mt-2 text-5xl font-extrabold leading-[1] tracking-tight sm:text-6xl">
          Six models walk in. <span className="marker-hl">One</span> walks out.
        </h1>
        <p className="mt-5 text-lg font-medium text-ink-dim">
          Every regressor was trained on the same 80% split with log-transformed targets and judged on a held-out 20% it
          never saw. The winner — <b className="text-ink">{meta.best_model}</b> — powers the live predictor.
        </p>
      </header>
      <section className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
        {tiles.map((t) => (
          <div key={t.l} className={`card p-4 ${t.bg}`}>
            <p className="eyebrow text-[0.65rem] opacity-70">{t.l}</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">{t.v}</p>
            <p className="text-xs font-medium opacity-70">{t.d}</p>
          </div>
        ))}
      </section>
      <section className="mt-14">
        <h2 className="text-3xl font-extrabold tracking-tight">Leaderboard</h2>
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/20 bg-ebony text-ink">
                {["#", "Model", "R² (test)", "MAE", "RMSE", "MAPE", "±20%", "CV R² (5-fold)"].map((h) => (
                  <th key={h} className="eyebrow px-4 py-3 text-[0.68rem] font-medium first:rounded-tl-[22px] last:rounded-tr-[22px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((m, i) => {
                const win = i === 0;
                return (
                  <tr key={m.name} className={`border-b border-ink/10 last:border-0 ${win ? "bg-gold/10" : ""}`}>
                    <td className="px-4 py-3 font-mono font-medium">{win ? "🏆" : i + 1}</td>
                    <td className="px-4 py-3 font-semibold text-ink">{m.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative h-3 w-28 overflow-hidden rounded-full border border-ink/20 bg-obsidian">
                          <span className={`absolute inset-y-0 left-0 ${win ? "bg-gold" : "bg-sapphire"}`}
                            style={{ width: `${Math.max(2, ((m.r2 - Math.min(0, worstR2)) / (1 - Math.min(0, worstR2))) * 100)}%` }} />
                        </span>
                        <span className="font-mono font-medium text-ink">{m.r2.toFixed(3)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-ink">{fmtUsd(m.mae)}</td>
                    <td className="px-4 py-3 font-mono text-ink">{fmtUsd(m.rmse)}</td>
                    <td className="px-4 py-3 font-mono text-ink">{m.mape.toFixed(1)}%</td>
                    <td className="px-4 py-3 font-mono text-ink">{m.within20.toFixed(0)}%</td>
                    <td className="px-4 py-3 font-mono text-ink">{m.cv_r2_mean.toFixed(3)} ± {m.cv_r2_std.toFixed(3)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm font-medium text-ink-dim">
          Tuned hyper-parameters: {Object.entries(meta.best_params).map(([k, v]) => fmtParam(k, v)).join(" · ")} · n_estimators={meta.n_estimators} · seed={meta.seed}
        </p>
      </section>
      <section className="mt-14 grid gap-8 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="border-b border-ink/20 bg-sapphire/20 px-5 py-3 font-extrabold text-ink">Actual vs predicted · 450 test districts</div>
          <div className="p-4"><ScatterPlot points={report.scatter} /></div>
          <p className="border-t border-ink/20 px-5 py-3 text-sm font-medium text-ink-dim">
            Points hug the dashed "perfect" line. Spread widens for pricey homes — the dataset caps values at $500k.
          </p>
        </div>
        <div className="card overflow-hidden">
          <div className="border-b border-ink/20 bg-amber/20 px-5 py-3 font-extrabold text-ink">What the model relies on · permutation importance</div>
          <ul className="space-y-3 p-5">
            {top.map((f) => (
              <li key={f.feature} className="grid grid-cols-[10rem_1fr_3.6rem] items-center gap-3 text-sm">
                <span className="font-semibold text-ink leading-tight">
                  {f.label} {f.engineered && <span className="ml-1 rounded border border-ink/20 bg-gold px-1 text-[0.6rem] font-extrabold text-obsidian">NEW</span>}
                </span>
                <span className="h-4 overflow-hidden rounded-full border border-ink/20 bg-obsidian">
                  <span className={`block h-full ${f.engineered ? "bg-amber" : "bg-sapphire"}`} style={{ width: `${Math.max(1.5, (f.importance / maxImp) * 100)}%` }} />
                </span>
                <span className="text-right font-mono text-xs font-medium text-ink">{f.importance.toFixed(3)}</span>
              </li>
            ))}
          </ul>
          <p className="border-t border-ink/20 px-5 py-3 text-sm font-medium text-ink-dim">
            Orange = features engineered in <code className="font-mono">ml/features.py</code>. Shuffling a feature and measuring the R² drop shows real dependence.
          </p>
        </div>
      </section>
      <section className="mt-14">
        <h2 className="text-3xl font-extrabold tracking-tight">Where does it struggle?</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {errProx.map((e, i) => (
            <div key={e.category} className="card p-5" style={{ borderColor: ["var(--color-amber)", "var(--color-emerald)", "var(--color-ruby)", "var(--color-sapphire)"][i] }}>
              <p className="eyebrow text-[0.65rem]" style={{ color: ["var(--color-amber)", "var(--color-emerald)", "var(--color-ruby)", "var(--color-sapphire)"][i] }}>{e.category}</p>
              <p className="mt-1 text-4xl font-extrabold" style={{ color: ["var(--color-amber)", "var(--color-emerald)", "var(--color-ruby)", "var(--color-sapphire)"][i] }}>{e.mape.toFixed(1)}%</p>
              <p className="text-xs font-medium text-ink-dim">MAPE · {e.n.toLocaleString("en-US")} test districts</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-16">
        <p className="eyebrow" style={{ color: "var(--color-gold)" }}>Rendered with Matplotlib</p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight">Evaluation gallery</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <ChartCard className="lg:col-span-2" file="model_comparison.png" title="Model leaderboard" accent="bg-gold"
            caption="R² and RMSE for all six regressors on the same hold-out test set." />
          <ChartCard file="actual_vs_predicted.png" title="Actual vs predicted" accent="bg-emerald"
            caption="Density of test predictions around the perfect-prediction diagonal." />
          <ChartCard file="feature_importance.png" title="Feature importance" accent="bg-ruby"
            caption="Permutation importance with ±1 std error bars across 5 repeats." />
          <ChartCard className="lg:col-span-2" file="residuals.png" title="Residual diagnostics" accent="bg-gold"
            caption="Errors are centred on zero with no strong trend against the predicted value." />
          <ChartCard file="boosting_curve.png" title="Boosting learning curve" accent="bg-emerald"
            caption="Train vs test RMSE as trees are added — a quick over-fitting check." />
          <ChartCard file="error_by_proximity.png" title="Error by coastal segment" accent="bg-ruby"
            caption="Mean absolute percentage error per ocean-proximity class." />
        </div>
      </section>
      <section className="card mt-16 bg-ebony p-8">
        <p className="eyebrow" style={{ color: "var(--color-gold)" }}>Reproduce it</p>
        <pre className="mt-3 overflow-x-auto font-mono text-sm leading-relaxed text-ink">{`pip install -r ml/requirements.txt
python ml/train.py            # ~2 min · trains, evaluates, plots, exports
python ml/predict.py --income 6.4 --lat 37.77 --lon -122.43 --ocean "NEAR BAY"`}</pre>
        <p className="mt-3 text-sm text-ink-dim">
          Trained {new Date(meta.trained_at).toUTCString()} · scikit-learn {meta.sklearn_version} · pandas {meta.pandas_version} · NumPy {meta.numpy_version}
        </p>
      </section>
    </div>
  );
}