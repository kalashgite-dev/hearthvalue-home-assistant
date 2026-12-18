/** Hand-built SVG hero illustration: a warm-lit house under a starry night sky. */
export default function HouseArt() {
  return (
    <svg viewBox="0 0 520 440" className="h-full w-full" role="img" aria-label="Illustration of a house at night">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0a2e" />
          <stop offset="0.4" stopColor="#1a1840" />
          <stop offset="0.7" stopColor="#2a1f3d" />
          <stop offset="1" stopColor="#1e1a35" />
        </linearGradient>
        <radialGradient id="warmGlow" cx="0.5" cy="0.4" r="0.5">
          <stop offset="0" stopColor="#e8b84b" stopOpacity="0.15" />
          <stop offset="1" stopColor="#e8b84b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c96e4b" />
          <stop offset="1" stopColor="#a85432" />
        </linearGradient>
      </defs>
      <rect width="520" height="440" fill="url(#sky)" />
      <rect width="520" height="440" fill="url(#warmGlow)" />
      {Array.from({ length: 40 }, () => ({
        x: Math.random() * 520, y: Math.random() * 200, r: Math.random() * 1.5 + 0.5, o: Math.random() * 0.8 + 0.2
      })).map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#f0ebe3" opacity={s.o} />
      ))}
      <circle cx="80" cy="50" r="2.5" fill="#e8b84b" opacity="0.9" />
      <circle cx="420" cy="80" r="2" fill="#f0ebe3" opacity="0.7" />
      <circle cx="200" cy="30" r="1.8" fill="#f0ebe3" opacity="0.6" />
      <circle cx="350" cy="45" r="2.2" fill="#f0ebe3" opacity="0.8" />
      <circle cx="440" cy="60" r="22" fill="#f5f0e8" opacity="0.9" />
      <circle cx="448" cy="55" r="20" fill="#1a1840" />
      <path d="M0 340 C80 310 160 325 240 335 S400 330 520 310 V440 H0Z" fill="#12102a" />
      <path d="M0 365 C100 340 200 355 300 360 S450 350 520 345 V440 H0Z" fill="#0f0d22" />
      <ellipse cx="260" cy="360" rx="160" ry="30" fill="#e8b84b" opacity="0.06" />
      <g stroke="#2a2540" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <rect x="155" y="225" width="210" height="135" fill="#1e1a35" />
        <rect x="175" y="250" width="40" height="36" fill="#e8b84b" opacity="0.85" />
        <rect x="305" y="250" width="40" height="36" fill="#e8b84b" opacity="0.7" />
        <path d="M175 250v36M215 250v36M305 250v36M345 250v36" stroke="#c96e4b" strokeWidth="1.5" />
        <path d="M135 225 260 125l125 100z" fill="url(#roof)" stroke="#2a2540" strokeWidth="3" />
        <rect x="320" y="140" width="25" height="48" fill="#3a2a2a" stroke="#2a2540" strokeWidth="2" />
        <circle cx="332" cy="125" r="8" fill="#3a3550" opacity="0.4" />
        <circle cx="340" cy="110" r="10" fill="#3a3550" opacity="0.3" />
        <circle cx="335" cy="95" r="12" fill="#3a3550" opacity="0.2" />
        <rect x="232" y="280" width="44" height="60" rx="3" fill="#2a1f1a" stroke="#c96e4b" strokeWidth="1.5" />
        <circle cx="268" cy="312" r="3" fill="#e8b84b" />
        <rect x="173" y="248" width="44" height="40" rx="2" fill="#e8b84b" opacity="0.15" />
        <rect x="303" y="248" width="44" height="40" rx="2" fill="#e8b84b" opacity="0.12" />
      </g>
      <g stroke="#2a2540" strokeWidth="3" strokeLinejoin="round">
        <rect x="66" y="300" width="12" height="55" fill="#2a1f1a" />
        <circle cx="72" cy="280" r="32" fill="#0f2a1a" />
        <circle cx="50" cy="295" r="20" fill="#1a2a1a" />
        <circle cx="90" cy="290" r="18" fill="#0f2a1a" />
      </g>
      <path d="M260 358 C250 390 230 405 190 440 H330 C300 405 280 390 275 358Z" fill="#2a2540" stroke="#2a2540" strokeWidth="2" opacity="0.8" />
      <circle cx="150" cy="330" r="2" fill="#2dd4a0" opacity="0.7" />
      <circle cx="380" cy="340" r="1.5" fill="#e8b84b" opacity="0.6" />
      <circle cx="450" cy="320" r="1.8" fill="#2dd4a0" opacity="0.5" />
      <circle cx="100" cy="350" r="1.5" fill="#e8b84b" opacity="0.4" />
    </svg>
  );
}