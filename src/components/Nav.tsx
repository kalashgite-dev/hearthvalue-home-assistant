import Link from "next/link";

const links = [
  { href: "/#predict", label: "Predict" },
  { href: "/model", label: "Model Lab" },
  { href: "/data", label: "Data" },
];

export default function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-obsidian/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ebony border border-ink/10 shadow-lg shadow-ink/5">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="var(--color-gold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11.5 12 4l9 7.5" />
              <path d="M5.5 10v9.5h13V10" />
              <path d="M10 19.5v-5h4v5" />
            </svg>
          </span>
          <span className="leading-none">
            <span className="block text-xl font-extrabold tracking-tight">HearthValue</span>
            <span className="eyebrow block text-[0.6rem]">House price prediction</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-3.5 py-2 text-sm font-semibold transition hover:bg-slate/50 sm:px-4">
              {l.label}
            </Link>
          ))}
          <span className="ml-2 hidden text-xs font-medium text-ink-dim lg:inline">by Kalash Gite</span>
        </nav>
      </div>
    </header>
  );
}