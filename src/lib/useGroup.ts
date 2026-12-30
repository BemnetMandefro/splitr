"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Group } from "./types";

const KEY = "splitr-group";
const EMPTY: Group = { id: "main", name: "", people: [], expenses: [] };

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export function useGroup() {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => null
  );
  const group = useMemo<Group>(() => (raw ? JSON.parse(raw) : EMPTY), [raw]);

  function save(next: Group) {
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
  }

  return [group, save] as const;
}