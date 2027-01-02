import type { Group } from "./types";

type Data = Record<string, unknown>;

const isObject = (v: unknown): v is Data =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isPositiveInt = (v: unknown) =>
  typeof v === "number" && Number.isInteger(v) && v > 0;

function isGroup(g: unknown): g is Group {
  if (!isObject(g) || typeof g.id !== "string" || typeof g.name !== "string") {
    return false;
  }
  const { people, expenses } = g;
  if (!Array.isArray(people) || !Array.isArray(expenses)) return false;

  const validPeople = people.every(
    (p) => isObject(p) && typeof p.id === "string" && typeof p.name === "string"
  );
  if (!validPeople) return false;

  const ids = new Set<unknown>(people.map((p) => p.id));

  return expenses.every(
    (x) =>
      isObject(x) &&
      typeof x.id === "string" &&
      typeof x.description === "string" &&
      isPositiveInt(x.amountCents) &&
      ids.has(x.paidById) &&
      Array.isArray(x.sharedByIds) &&
      x.sharedByIds.every((id) => ids.has(id)) &&
      (x.shares === undefined ||
        (isObject(x.shares) && Object.values(x.shares).every(isPositiveInt)))
  );
}

export function toLink(group: Group) {
  const data = encodeURIComponent(JSON.stringify(group));
  return `${location.origin}/#g=${data}`;
}

export function fromHash(hash: string): Group | null {
  if (!hash.startsWith("#g=")) return null;
  try {
    const data: unknown = JSON.parse(decodeURIComponent(hash.slice(3)));
    return isGroup(data) ? data : null;
  } catch {
    return null;
  }
}