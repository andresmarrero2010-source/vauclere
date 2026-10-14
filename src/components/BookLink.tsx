"use client";

import type { ReactNode } from "react";
import { setBookingScent } from "@/lib/booking";

/** Link to the booking form that preselects a fragrance. Works as a plain anchor without JS. */
export function BookLink({
  scent = "todos",
  className,
  children,
  ariaLabel,
}: {
  scent?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <a
      href="#cita"
      className={className}
      aria-label={ariaLabel}
      // Also read by the plain-HTML build (scripts/build-html.mjs), which has no React.
      data-scent={scent}
      onClick={() => setBookingScent(scent)}
    >
      {children}
    </a>
  );
}
