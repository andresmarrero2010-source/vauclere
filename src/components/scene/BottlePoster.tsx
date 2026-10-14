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
          <stop offset="0" stopColor="#f3f6f4" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#c9d1cc" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="poster-liquid" x1="0" x2="1">
          <stop offset="0" stopColor="#a8661f" />
          <stop offset="0.5" stopColor="#c27a2e" />
          <stop offset="1" stopColor="#8d5317" />
        </linearGradient>
        <radialGradient id="poster-shadow">
          <stop offset="0" stopColor="#1c2627" stopOpacity="0.35" />
          <stop offset="1" stopColor="#1c2627" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="62" y="408" width="276" height="26" rx="3" fill="#c7cdc8" />
      <ellipse cx="200" cy="408" rx="120" ry="12" fill="url(#poster-shadow)" />
      <polygon points="118,196 282,196 290,406 110,406" fill="url(#poster-glass)" stroke="#a3ada6" />
      <polygon points="128,262 272,262 278,388 122,388" fill="url(#poster-liquid)" opacity="0.92" />
      <line x1="160" y1="196" x2="156" y2="406" stroke="#ffffff" strokeOpacity="0.7" />
      <line x1="240" y1="196" x2="244" y2="406" stroke="#a3ada6" strokeOpacity="0.6" />
      <rect x="180" y="170" width="40" height="26" fill="#8d9590" />
      <polygon points="166,170 176,128 206,112 236,126 240,166" fill="#6f6c66" />
      <polygon points="176,128 206,112 214,140 186,150" fill="#86827b" />
    </svg>
  );
}
