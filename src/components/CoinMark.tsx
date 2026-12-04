export function CoinMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="coin-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dcb4" />
          <stop offset="0.55" stopColor="#d6a35c" />
          <stop offset="1" stopColor="#8f6230" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill="url(#coin-g)" />
      <circle cx="20" cy="20" r="14.5" fill="none" stroke="#5a3d1c" strokeOpacity=".45" strokeDasharray="1.5 2.2" />
      <text
        x="20"
        y="26"
        textAnchor="middle"
        fontSize="17"
        fontFamily="var(--font-hebrew)"
        fill="#4a3216"
        fillOpacity=".85"
      >
        ח
      </text>
    </svg>
  )
}
