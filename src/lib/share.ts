import type { Group } from "./types";

export function toLink(group: Group) {
  const data = encodeURIComponent(JSON.stringify(group));
  return `${location.origin}/#g=${data}`;
}

export function fromHash(hash: string): Group | null {
  if (!hash.startsWith("#g=")) return null;
  try {
    const g = JSON.parse(decodeURIComponent(hash.slice(3)));
    const valid = Array.isArray(g?.people) && Array.isArray(g?.expenses);
    return valid ? g : null;
  } catch {
    return null;
  }
}
