export function CardArt({ kind }: { kind: string }) {
  const stroke = "#c9a24a";
  return (
    <svg viewBox="0 0 400 210" className="art" role="img" aria-label={`${kind} illustration`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`bg-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={kind === "polyphony" ? "#3b0f24" : kind === "etude" ? "#0f2a3a" : "#2a1a3a"} />
          <stop offset="1" stopColor="#14060a" />
        </linearGradient>
      </defs>
      <rect width="400" height="210" fill={`url(#bg-${kind})`} />
      <circle cx="200" cy="105" r="86" fill="none" stroke={stroke} strokeOpacity=".25" />
      <circle cx="200" cy="105" r="70" fill="none" stroke={stroke} strokeOpacity=".4" strokeDasharray="2 5" />
      {kind === "polyphony" && (
        <g stroke={stroke} fill="none" strokeWidth="1.2">
          {[60, 90, 120, 150].map((y, i) => (
            <g key={y}>
              <path d={`M40 ${y} H360`} strokeOpacity=".55" />
              <ellipse cx={90 + i * 55} cy={y - 6} rx="9" ry="6.5" fill={stroke} stroke="none" />
              <path d={`M${99 + i * 55} ${y - 6} V${y - 38}`} strokeWidth="2" />
              <ellipse cx={230 + i * 30} cy={y + 2} rx="9" ry="6.5" fill={stroke} stroke="none" opacity=".7" />
            </g>
          ))}
        </g>
      )}
      {kind === "etude" && (
        <g>
          <rect x="60" y="70" width="280" height="70" fill="#f4ead4" opacity=".92" rx="3" />
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={i} x1={74 + i * 19.5} y1="70" x2={74 + i * 19.5} y2="140" stroke="#2c1c12" strokeOpacity=".45" />
          ))}
          {[1, 2, 4, 5, 6, 8, 9, 11, 12].map((i) => (
            <rect key={i} x={68 + i * 19.5} y="70" width="12" height="44" fill="#1a0d10" rx="1.5" />
          ))}
        </g>
      )}
      {kind !== "polyphony" && kind !== "etude" && (
        <text x="200" y="125" textAnchor="middle" fontSize="64" fill={stroke} fontFamily="serif" opacity=".8">♪</text>
      )}
    </svg>
  );
}
