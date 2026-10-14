/** Static flacon drawing: shown while the 3D scene loads and when WebGL is unavailable. */
export function BottlePoster({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 500"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="poster-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#f7f5f0" stopOpacity="0.35" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#b8b2a6" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="poster-liquid" x1="0" x2="1">
          <stop offset="0" stopColor="#c99a45" />
          <stop offset="0.5" stopColor="#e2b765" />
          <stop offset="1" stopColor="#b38a3c" />
        </linearGradient>
        <radialGradient id="poster-shadow">
          <stop offset="0" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="408" rx="120" ry="12" fill="url(#poster-shadow)" />
      <polygon points="118,196 282,196 290,406 110,406" fill="url(#poster-glass)" stroke="#6b6862" />
      <polygon points="128,262 272,262 278,388 122,388" fill="url(#poster-liquid)" opacity="0.92" />
      <rect x="172" y="290" width="56" height="80" fill="#0b0b0d" stroke="#c6a667" />
      <line x1="160" y1="196" x2="156" y2="406" stroke="#ffffff" strokeOpacity="0.7" />
      <line x1="240" y1="196" x2="244" y2="406" stroke="#6b6862" strokeOpacity="0.6" />
      <rect x="180" y="170" width="40" height="26" fill="#c6a667" />
      <polygon points="166,170 176,128 206,112 236,126 240,166" fill="#0b0b0d" stroke="#343434" />
      <polygon points="176,128 206,112 214,140 186,150" fill="#343434" />
    </svg>
  );
}
