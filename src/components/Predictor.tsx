"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CaliforniaMap, { suggestProximity } from "./CaliforniaMap";
import { CITIES, DEFAULT_CITY } from "@/lib/cities";
import { OCEAN_CATEGORIES, OCEAN_LABELS, type OceanProximity } from "@/lib/features";

type Pt = [number, number, number, number];

export interface HistoryItem {
  id: number; createdAt: string; label: string;
  predictedPrice: number; medianIncome: number; houseAge: number; oceanProximity: string;
}

interface Result {
  price: number; low: number; high: number; percentile: number;
  medianPrice: number; drivers: { group: string; delta: number }[];
}

interface Form {
  latitude: number; longitude: number; medianIncome: number; houseAge: number;
  avgRooms: number; avgBedrooms: number; avgOccupancy: number; population: number;
  oceanProximity: OceanProximity;
}

const CPI_1990_TO_TODAY = 2.45;

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
const compact = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${Math.round(n / 1000).toLocaleString("en-US")}k`;

function useCountUp(target: number) {
  const [val, setVal] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current, t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 450);
      const e = 1 - Math.pow(1 - p, 3);
      const v = start + (target - start) * e;
      setVal(v); from.current = v;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return val;
}

function Slider({
  label, hint, value, min, max, step, onChange, display, fill,
}: {
  label: string; hint: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; display: string; fill?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{label}</span>
        <span className="rounded-md border border-ink/20 bg-slate px-2 py-0.5 font-mono text-xs font-medium text-gold">{display}</span>
      </span>
      <input type="range" className="slider mt-2" min={min} max={max} step={step} value={value}
        style={{ ["--pct" as string]: `${pct}%`, ...(fill ? { ["--fill" as string]: fill } : {}) }}
        onChange={(e) => onChange(Number(e.target.value))} />
      <span className="mt-1 block text-[0.7rem] font-medium text-ink-dim">{hint}</span>
    </label>
  );
}

export default function Predictor({ points, initialHistory }: { points: Pt[]; initialHistory: HistoryItem[] }) {
  const [form, setForm] = useState<Form>({
    latitude: DEFAULT_CITY.latitude, longitude: DEFAULT_CITY.longitude,
    medianIncome: DEFAULT_CITY.medianIncome, houseAge: DEFAULT_CITY.houseAge,
    avgRooms: DEFAULT_CITY.avgRooms, avgBedrooms: DEFAULT_CITY.avgBedrooms,
    avgOccupancy: DEFAULT_CITY.avgOccupancy, population: DEFAULT_CITY.population,
    oceanProximity: DEFAULT_CITY.oceanProximity,
  });
  const [city, setCity] = useState<string | null>(DEFAULT_CITY.name);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>(initialHistory);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const mult = today ? CPI_1990_TO_TODAY : 1;
  const set = useCallback(<K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v })); setSaveState("idle");
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/predict", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form), signal: ctrl.signal,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Prediction failed");
        setResult(data); setError(null);
      } catch (e) { if ((e as Error).name !== "AbortError") setError((e as Error).message); }
      finally { setLoading(false); }
    }, 180);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [form]);

  const applyCity = (name: string) => {
    const c = CITIES.find((x) => x.name === name); if (!c) return;
    setForm({
      latitude: c.latitude, longitude: c.longitude, medianIncome: c.medianIncome,
      houseAge: c.houseAge, avgRooms: c.avgRooms, avgBedrooms: c.avgBedrooms,
      avgOccupancy: c.avgOccupancy, population: c.population, oceanProximity: c.oceanProximity,
    });
    setCity(name); setSaveState("idle");
  };

  const pickOnMap = (lat: number, lon: number) => {
    const cat = OCEAN_CATEGORIES[suggestProximity(points, lat, lon)];
    setForm((f) => ({ ...f, latitude: lat, longitude: lon, oceanProximity: cat }));
    setCity(null); setSaveState("idle");
  };

  const price = useCountUp((result?.price ?? 0) * mult);
  const label = city ?? `Pin ${form.latitude.toFixed(2)}, ${form.longitude.toFixed(2)}`;

  const save = async () => {
    setSaveState("saving");
    try {
      const res = await fetch("/api/predict", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, save: true, label }),
      });
      const data = await res.json();
      if (!res.ok || !data.saved) throw new Error("not saved");
      const list = await fetch("/api/predictions").then((r) => r.json());
      setHistory(list.rows); setSaveState("saved");
    } catch { setSaveState("error"); }
  };

  const maxDriver = useMemo(() => Math.max(1, ...(result?.drivers.map((d) => Math.abs(d.delta)) ?? [1])), [result]);

  return (
    <div id="predict" className="scroll-mt-24">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-extrabold text-ink">1 · Pick a location</h3>
            <span className="chip" style={{ borderColor: "var(--color-emerald)", color: "var(--color-emerald)" }}>{OCEAN_LABELS[form.oceanProximity]}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {CITIES.map((c) => (
              <button key={c.name} type="button" onClick={() => applyCity(c.name)}
                className={`chip ${city === c.name ? "chip-active" : ""}`}>{c.name}</button>
            ))}
          </div>
          <CaliforniaMap className="mt-4" points={points} marker={{ lat: form.latitude, lon: form.longitude }} onPick={pickOnMap} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-xs font-extrabold">Latitude
              <input className="input mt-1" type="number" step="0.01" value={form.latitude}
                onChange={(e) => { set("latitude", Number(e.target.value)); setCity(null); }} />
            </label>
            <label className="text-xs font-extrabold">Longitude
              <input className="input mt-1" type="number" step="0.01" value={form.longitude}
                onChange={(e) => { set("longitude", Number(e.target.value)); setCity(null); }} />
            </label>
            <label className="col-span-2 text-xs font-extrabold">Distance to the ocean
              <select className="input mt-1" value={form.oceanProximity}
                onChange={(e) => set("oceanProximity", e.target.value as OceanProximity)}>
                {OCEAN_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{OCEAN_LABELS[c]}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="flex flex-col gap-8 lg:col-span-7">
          <div className="card relative overflow-hidden p-0">
            <div className="gradient-bar absolute inset-x-0 top-0 h-3 border-b border-ink/20" />
            <div className="p-6 pt-9">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="eyebrow">Estimated median home value</p>
                <div className="flex rounded-full border border-ink/20 bg-slate p-0.5 text-xs font-extrabold">
                  <button type="button" onClick={() => setToday(false)} className={`rounded-full px-3 py-1 ${!today ? "bg-gold text-obsidian" : ""}`}>1990 $</button>
                  <button type="button" onClick={() => setToday(true)} className={`rounded-full px-3 py-1 ${today ? "bg-gold text-obsidian" : ""}`}>≈ Today (CPI ×2.45)</button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-1">
                <p data-testid="price" className={`text-6xl font-extrabold tracking-tight sm:text-7xl ${loading ? "opacity-70" : ""}`}>
                  {result ? usd(Math.round(price / 100) * 100) : "—"}
                </p>
                <span className="mb-2 rounded-full border border-ink/20 bg-slate px-3 py-1 text-xs font-extrabold text-ink-dim">{label}</span>
              </div>
              {error && <p className="mt-3 rounded-xl border border-ink/20 bg-ruby/20 p-3 text-sm font-bold text-ruby">{error}</p>}
              {result && (
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-ink">80% prediction interval</p>
                    <p className="mt-1 font-mono text-lg text-ink">{compact(result.low * mult)} <span className="text-ink-dim">—</span> {compact(result.high * mult)}</p>
                    <div className="relative mt-3 h-5 rounded-full border border-ink/20 bg-obsidian">
                      <div className="absolute inset-y-0 rounded-full bg-emerald" style={{ left: "12%", right: "12%" }} />
                      <div className="absolute -top-1 h-7 w-2 rounded bg-gold border border-obsidian" style={{ left: "calc(50% - 4px)" }} />
                    </div>
                    <p className="mt-2 text-xs font-medium text-ink-dim">From the model's test-set errors: 8 in 10 real prices land inside this band.</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">Price rank in California</p>
                    <p className="mt-1 font-mono text-lg text-ink">Top {Math.max(1, 100 - result.percentile)}%</p>
                    <div className="relative mt-3 h-5 rounded-full border border-ink/20 gradient-bar">
                      <div className="absolute -top-1.5 h-8 w-3 rounded border border-obsidian bg-ivory transition-all duration-500" style={{ left: `calc(${result.percentile}% - 6px)` }} />
                    </div>
                    <p className="mt-2 text-xs font-medium text-ink-dim">Pricier than {result.percentile}% of districts · state median {compact(result.medianPrice * mult)}.</p>
                  </div>
                </div>
              )}
              {result && (
                <div className="mt-6">
                  <p className="text-sm font-semibold text-ink">What's driving this price?</p>
                  <p className="text-xs font-medium text-ink-dim">Swap each factor for a typical California district and see how far the estimate moves.</p>
                  <ul className="mt-3 space-y-2">
                    {result.drivers.map((d) => {
                      const w = (Math.abs(d.delta) / maxDriver) * 50;
                      const pos = d.delta >= 0;
                      return (
                        <li key={d.group} className="grid grid-cols-[9.5rem_1fr_5rem] items-center gap-3 text-sm">
                          <span className="font-semibold text-ink leading-tight">{d.group}</span>
                          <span className="relative h-5 rounded-md border border-ink/20 bg-obsidian">
                            <span className="absolute inset-y-0 left-1/2 w-0.5 bg-ink-dim/40" />
                            <span className={`absolute inset-y-0 transition-all duration-500 ${pos ? "left-1/2 bg-emerald" : "right-1/2 bg-ruby"}`} style={{ width: `${w}%` }} />
                          </span>
                          <span className="text-right font-mono text-xs font-medium text-ink">{pos ? "+" : "−"}{compact(Math.abs(d.delta) * mult)}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="button" onClick={save} disabled={!result || saveState === "saving"} className="btn btn-primary disabled:opacity-60">
                  {saveState === "saving" ? "Saving…" : "💾 Save this estimate"}
                </button>
                {saveState === "saved" && <span className="chip chip-active">Saved to the database ✓</span>}
                {saveState === "error" && <span className="chip" style={{ borderColor: "var(--color-ruby)", color: "var(--color-ruby)" }}>Could not save — database offline</span>}
              </div>
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-xl font-extrabold text-ink">2 · Describe the neighbourhood &amp; home</h3>
            <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <Slider label="Median household income" hint="Area income — the strongest price signal"
                value={form.medianIncome} min={0.5} max={15} step={0.1}
                display={`$${Math.round(form.medianIncome * 10000).toLocaleString("en-US")}`}
                onChange={(v) => set("medianIncome", v)} fill="#4a7bd9" />
              <Slider label="House age" hint="Median building age in the block"
                value={form.houseAge} min={1} max={52} step={1} display={`${form.houseAge} yrs`}
                onChange={(v) => set("houseAge", v)} />
              <Slider label="Rooms per household" hint="Proxy for home size"
                value={form.avgRooms} min={2} max={10} step={0.1} display={form.avgRooms.toFixed(1)}
                onChange={(v) => { set("avgRooms", v); if (form.avgBedrooms > v) set("avgBedrooms", Math.min(v, form.avgBedrooms)); }} fill="#2dd4a0" />
              <Slider label="Bedrooms per household" hint="Bedroom ratio = bedrooms ÷ rooms"
                value={Math.min(form.avgBedrooms, form.avgRooms)} min={0.5} max={Math.min(3, form.avgRooms)} step={0.05} display={form.avgBedrooms.toFixed(2)}
                onChange={(v) => set("avgBedrooms", v)} fill="#c44556" />
              <Slider label="People per household" hint="Occupancy / crowding"
                value={form.avgOccupancy} min={1} max={6} step={0.1} display={form.avgOccupancy.toFixed(1)}
                onChange={(v) => set("avgOccupancy", v)} />
              <Slider label="Block population" hint="Residents in the census block group"
                value={form.population} min={100} max={6000} step={50} display={form.population.toLocaleString("en-US")}
                onChange={(v) => set("population", v)} fill="#4a7bd9" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-sapphire">Saved to PostgreSQL</p>
            <h3 className="text-3xl font-extrabold tracking-tight">Recent estimates</h3>
          </div>
          <p className="text-sm font-medium text-ink-dim">Every "Save" is stored with Drizzle ORM and shown here.</p>
        </div>
        {history.length === 0 ? (
          <p className="card-flat mt-5 p-6 text-center font-bold text-ink-dim">No saved estimates yet — hit "Save this estimate" above.</p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {history.map((h, i) => (
              <li key={h.id} className="card-flat p-4 transition hover:-translate-y-1 hover:rotate-[-0.6deg]"
                style={{ background: ["#1e1a3a", "#2a1f3d", "#1a2a3a", "#1a3a2a"][i % 4] }}>
                <p className="eyebrow text-[0.62rem] text-ink-dim">{h.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-ink">{usd(Math.round((h.predictedPrice * mult) / 100) * 100)}</p>
                <p className="mt-2 text-xs font-medium text-ink-dim">
                  Income ${Math.round(h.medianIncome * 10000).toLocaleString("en-US")} · {h.houseAge} yrs · {OCEAN_LABELS[h.oceanProximity as OceanProximity] ?? h.oceanProximity}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}