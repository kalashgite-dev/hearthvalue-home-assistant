/** Frame for a Matplotlib-rendered PNG produced by ml/train.py. */
export default function ChartCard({
  file, title, caption, accent = "bg-gold", className = "",
}: {
  file: string; title: string; caption: string; accent?: string; className?: string;
}) {
  return (
    <figure className={`card overflow-hidden ${className}`}>
      <div className={`flex items-center justify-between gap-3 border-b border-ink/20 px-5 py-3 ${accent} text-obsidian`}>
        <figcaption className="font-semibold text-ink">{title}</figcaption>
        <span className="eyebrow rounded-full border border-ink/20 bg-obsidian px-2 py-0.5 text-[0.6rem] text-ink-dim">Matplotlib</span>
      </div>
      <img src={`/charts/${file}`} alt={title} loading="lazy" className="block h-auto w-full" />
      <p className="border-t border-ink/20 px-5 py-3 text-sm font-medium text-ink-dim">{caption}</p>
    </figure>
  );
}