import Link from "next/link";

export const ZIP_PATH = "/hearthvalue-kalash-gite.zip";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ebony">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-3xl font-extrabold leading-tight tracking-tight">
            Built with data, <span className="text-gold">curiosity</span> &amp; a lot of gradient boosting.
          </p>
          <p className="mt-4 max-w-md text-sm text-ink-dim">
            An end-to-end regression project: public data → cleaning → feature engineering → model benchmarking →
            evaluation → a live web app that scores houses in real time.
          </p>
          <a href={ZIP_PATH} download className="btn btn-primary mt-6">⬇ Download project ZIP</a>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow text-gold">Explore</p>
          <ul className="mt-4 space-y-2 font-semibold">
            <li><Link className="text-ink-dim hover:text-gold transition-colors" href="/#predict">Live predictor</Link></li>
            <li><Link className="text-ink-dim hover:text-gold transition-colors" href="/model">Model Lab</Link></li>
            <li><Link className="text-ink-dim hover:text-gold transition-colors" href="/data">Data</Link></li>
            <li><a className="text-ink-dim hover:text-gold transition-colors" href="/api/model">Model card (JSON)</a></li>
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="eyebrow text-gold">Stack</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Python", "NumPy", "Pandas", "Scikit-learn", "Matplotlib", "Next.js", "PostgreSQL"].map((s) => (
              <span key={s} className="rounded-full border border-ink/10 px-3 py-1 text-xs font-semibold text-ink-dim">{s}</span>
            ))}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-ink-dim">
            Data: California Housing (1990 US Census), public dataset. Prices are 1990 dollars; the "today" toggle is a
            rough CPI scaling. Estimates are for education and portfolio purposes — not financial advice.
          </p>
        </div>
      </div>
      <div className="border-t border-ink/5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-sm sm:flex-row">
          <p className="font-semibold text-ink-dim">© 2026 Kalash Gite. All rights reserved.</p>
          <p className="text-ink-dim">No part of this project may be copied, modified or redistributed without written permission from the author.</p>
        </div>
      </div>
    </footer>
  );
}