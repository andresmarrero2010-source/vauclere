"use client";

import { useEffect } from "react";
import { initReveal, initScrollSpy } from "@/lib/enhance";

/** Mounts the page's progressive enhancements (scroll-spy header, photo reveals). */
export function Enhancements() {
  useEffect(() => {
    const stopSpy = initScrollSpy();
    const stopReveal = initReveal();
    return () => {
      stopSpy();
      stopReveal();
    };
  }, []);
  return null;
}
