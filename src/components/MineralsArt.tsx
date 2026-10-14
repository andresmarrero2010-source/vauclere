/** Three mineral samples (salt, schist, chalk) drawn as cut stones. Decorative. */
export function MineralsArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 340 300" className={className} aria-hidden="true" focusable="false">
      <defs>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      {/* Schist: dark layered slab */}
      <g transform="translate(150 150)">
        <polygon points="0,40 120,18 170,52 150,110 20,122 -12,84" fill="#3c4743" />
        <polygon points="0,40 120,18 170,52 52,72" fill="#55625d" />
        <path d="M8 88 L150 70 M14 102 L156 86" stroke="#2b3431" strokeWidth="3" />
        <polygon points="0,40 120,18 170,52 150,110 20,122 -12,84" filter="url(#grain)" />
      </g>
      {/* Chalk: soft white block */}
      <g transform="translate(36 128)">
        <polygon points="0,30 70,0 132,26 128,104 58,128 4,100" fill="#f4f3ee" stroke="#d3d5cf" />
        <polygon points="0,30 70,0 132,26 62,52" fill="#ffffff" />
        <polygon points="0,30 70,0 132,26 128,104 58,128 4,100" filter="url(#grain)" />
      </g>
      {/* Salt: small translucent crystals */}
      <g transform="translate(120 70)">
        <polygon points="0,26 22,0 46,20 38,52 10,54" fill="#e9eef0" stroke="#c4ccce" />
        <polygon points="0,26 22,0 46,20 24,30" fill="#ffffff" />
        <polygon points="52,34 70,20 88,34 80,58 58,60" fill="#dfe6e8" stroke="#c4ccce" />
        <polygon points="52,34 70,20 88,34 70,42" fill="#f8fbfc" />
      </g>
    </svg>
  );
}
