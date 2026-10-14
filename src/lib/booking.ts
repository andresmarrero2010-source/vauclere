"use client";

import { useSyncExternalStore } from "react";

/** Fragrance preselected in the booking form ("todos" or a fragrance slug). */
let scent = "todos";
const listeners = new Set<() => void>();

export function setBookingScent(value: string) {
  scent = value;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBookingScent() {
  return useSyncExternalStore(
    subscribe,
    () => scent,
    () => "todos",
  );
}
