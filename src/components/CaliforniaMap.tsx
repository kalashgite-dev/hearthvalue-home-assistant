"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Pt = [number, number, number, number];

const LON_MIN = -124.6, LON_MAX = -114.0, LAT_MIN = 32.35, LAT_MAX = 42.1;
const COS = Math.cos((37 * Math.PI) / 180);
export const MAP_RATIO = ((LON_MAX - LON_MIN) * COS) / (LAT_MAX - LAT_MIN);

const STOPS = [
  [45, 35, 90], [75, 45, 140], [140, 70, 110], [232, 184, 75],
];

function priceColor(price: number): string {
  const t = Math.min(1, Math.max(0, (price - 40000) / 460000)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(t));
  const f = t - i;
  const c = STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

interface Props {
  points: Pt[]; marker?: { lat: number; lon: number } | null;
  onPick?: (lat: number, lon: number) => void; className?: string;
}

export default function CaliforniaMap({ points, marker, onPick, className = "" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = canvas.current; if (!c || !size.w) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = size.w * dpr; c.height = size.h * dpr;
    const ctx = c.getContext("2d"); if (!ctx) return;
    ctx.scale(dpr, dpr); ctx.clearRect(0, 0, size.w, size.h);
    const r = Math.max(2, size.w / 125);
    const sorted = [...points].sort((a, b) => a[2] - b[2]);
    for (const p of sorted) {
      const x = ((p[0] - LON_MIN) / (LON_MAX - LON_MIN)) * size.w;
      const y = ((LAT_MAX - p[1]) / (LAT_MAX - LAT_MIN)) * size.h;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = priceColor(p[2]); ctx.globalAlpha = 0.85; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [points, size]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!onPick || !wrap.current) return;
      const rect = wrap.current.getBoundingClientRect();
      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      onPick(
        Math.round((LAT_MAX - fy * (LAT_MAX - LAT_MIN)) * 100) / 100,
        Math.round((LON_MIN + fx * (LON_MAX - LON_MIN)) * 100) / 100,
      );
    }, [onPick],
  );

  const mx = marker ? ((marker.lon - LON_MIN) / (LON_MAX - LON_MIN)) * 100 : 0;
  const my = marker ? ((LAT_MAX - marker.lat) / (LAT_MAX - LAT_MIN)) * 100 : 0;

  return (
    <div className={className}>
      <div
        ref={wrap} onClick={handleClick}
        className={`relative mx-auto w-full overflow-hidden rounded-2xl border border-ink/20 bg-obsidian ${onPick ? "cursor-crosshair" : ""}`}
        style={{ aspectRatio: MAP_RATIO.toFixed(4), maxHeight: 640 }}
      >
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
        {marker && (
          <div className="pointer-events-none absolute" style={{ left: `${mx}%`, top: `${my}%` }}>
            <span className="ping-ring absolute left-0 top-0 h-8 w-8 rounded-full border-[3px] border-ink/30 bg-gold/40" />
            <span className="absolute left-0 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-obsidian bg-gold shadow-lg shadow-obsidian/50" />
          </div>
        )}
        {onPick && (
          <span className="eyebrow pointer-events-none absolute bottom-2 left-2 rounded-full border border-ink/20 bg-obsidian px-2 py-0.5 text-[0.6rem] text-ink-dim">
            click to drop a pin
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-ink-dim">
        <span>$40k</span>
        <span className="gradient-bar h-3 flex-1 rounded-full border border-ink/20" />
        <span>$500k</span>
      </div>
    </div>
  );
}

export function suggestProximity(points: Pt[], lat: number, lon: number, k = 9): number {
  const scored = points
    .map((p) => ({ d: ((p[0] - lon) * COS) ** 2 + (p[1] - lat) ** 2, c: p[3] }))
    .sort((a, b) => a.d - b.d).slice(0, k);
  const votes = new Map<number, number>();
  for (const s of scored) votes.set(s.c, (votes.get(s.c) ?? 0) + 1);
  return [...votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
}