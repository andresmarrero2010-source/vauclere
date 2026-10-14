/** Small octagonal flacon used in the chapter navigation. Decorative. */
export function FlaconIcon({ liquid, className = "" }: { liquid: string; className?: string }) {
  return (
    <svg viewBox="0 0 32 44" className={className} aria-hidden="true" focusable="false">
      <polygon points="11,4 16,1.5 21,4 21.5,9 10.5,9" fill="#0b0b0d" />
      <rect x="13.5" y="9" width="5" height="3.5" fill="#c6a667" />
      <polygon points="6,12.5 26,12.5 28,15 28,40 26,42.5 6,42.5 4,40 4,15" fill="#ffffff" fillOpacity="0.55" stroke="#343434" />
      <polygon points="7.5,21 24.5,21 25.5,22.5 25.5,37.5 24.5,39.5 7.5,39.5 6.5,37.5 6.5,22.5" fill={liquid} />
    </svg>
  );
}

/** Three small flacons for the discovery set. Decorative. */
export function CoffretIcon({ liquids, className = "" }: { liquids: string[]; className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true" focusable="false">
      {liquids.map((liquid, i) => {
        const x = 2 + i * 14;
        return (
          <g key={liquid} transform={`translate(${x} 14)`}>
            <rect x="4" y="0" width="4" height="4" fill="#0b0b0d" />
            <rect x="0.5" y="5" width="11" height="23" fill="#ffffff" fillOpacity="0.55" stroke="#343434" />
            <rect x="2" y="12" width="8" height="14.5" fill={liquid} />
          </g>
        );
      })}
    </svg>
  );
}

export function CompareIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true" focusable="false" fill="none">
      <rect x="6" y="9" width="13" height="28" stroke="currentColor" strokeWidth="1.5" />
      <rect x="25" y="9" width="13" height="28" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9.5 16h6M9.5 22h6M9.5 28h6M28.5 16h6M28.5 22h6M28.5 28h6" stroke="#c6a667" strokeWidth="1.5" />
    </svg>
  );
}

export function CalendarIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true" focusable="false" fill="none">
      <rect x="7" y="10" width="30" height="27" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 17h30M14 6v8M30 6v8" stroke="currentColor" strokeWidth="1.5" />
      <rect x="25" y="24" width="6" height="6" fill="#c6a667" />
    </svg>
  );
}

export function ChevronIcon({ direction = "right", className = "" }: { direction?: "left" | "right" | "down"; className?: string }) {
  const rotate = direction === "left" ? 180 : direction === "down" ? 90 : 0;
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlusIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" focusable="false">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
