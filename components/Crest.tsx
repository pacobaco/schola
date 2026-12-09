export function Crest({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Schola Saga crest">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dc9a" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#8d6a2f" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="57" fill="#3a0b12" stroke="url(#gold)" strokeWidth="3" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="url(#gold)" strokeWidth="1" strokeDasharray="1.5 3.2" />
      <g stroke="#c9a24a" strokeWidth="1.3">
        <line x1="26" y1="44" x2="94" y2="44" />
        <line x1="26" y1="52" x2="94" y2="52" />
        <line x1="26" y1="60" x2="94" y2="60" />
        <line x1="26" y1="68" x2="94" y2="68" />
      </g>
      <rect x="51" y="50" width="18" height="18" fill="none" stroke="url(#gold)" strokeWidth="4" />
      <path d="M69 50 V30 L80 25" fill="none" stroke="url(#gold)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M40 90 L60 98 L80 90" fill="none" stroke="url(#gold)" strokeWidth="2" strokeLinecap="round" />
      <path d="M60 14 l3 6 -3 6 -3 -6z" fill="url(#gold)" />
    </svg>
  );
}
