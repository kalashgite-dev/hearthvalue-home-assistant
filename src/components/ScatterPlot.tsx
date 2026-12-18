/** Server-rendered SVG scatter: actual vs predicted prices on the hold-out test set. */
export default function ScatterPlot({ points }: { points: [number, number][] }) {
  const W = 560, H = 480, m = { l: 62, r: 16, t: 16, b: 52 };
  const max = 500000;
  const x = (v: number) => m.l + (Math.min(v, max) / max) * (W - m.l - m.r);
  const y = (v: number) => H - m.b - (Math.min(Math.max(v, 0), max) / max) * (H - m.t - m.b);
  const ticks = [0, 100000, 200000, 300000, 400000, 500000];
  const color = (v: number) => v < 150000 ? "#4a7bd9" : v < 250000 ? "#c44556" : v < 350000 ? "#ff5a1f" : "#e8b84b";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Actual versus predicted house value scatter plot">
      <rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} fill="#16122e" stroke="#f0ebe3" strokeWidth="2.5" />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={m.t} y2={H - m.b} stroke="rgba(240,235,227,0.1)" />
          <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="rgba(240,235,227,0.1)" />
          <text x={x(t)} y={H - m.b + 20} textAnchor="middle" fontSize="12" fontWeight="700" fill="#b8b0c8">${t / 1000}k</text>
          <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fontWeight="700" fill="#b8b0c8">${t / 1000}k</text>
        </g>
      ))}
      <line x1={x(0)} y1={y(0)} x2={x(max)} y2={y(max)} stroke="#f0ebe3" strokeWidth="2.5" strokeDasharray="7 6" opacity="0.5" />
      {points.map(([a, p], i) => (
        <circle key={i} cx={x(a)} cy={y(p)} r="3.6" fill={color(a)} fillOpacity="0.85" stroke="rgba(240,235,227,0.3)" strokeWidth="0.6" />
      ))}
      <text x={(W + m.l) / 2} y={H - 8} textAnchor="middle" fontSize="13" fontWeight="800" fill="#f0ebe3">Actual median value</text>
      <text transform={`translate(16 ${H / 2}) rotate(-90)`} textAnchor="middle" fontSize="13" fontWeight="800" fill="#f0ebe3">Predicted</text>
    </svg>
  );
}