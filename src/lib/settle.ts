import type { Group } from "./types";

export type Payment = { fromId: string; toId: string; amountCents: number };

export function getBalances({ people, expenses }: Group) {
  const balances = new Map(people.map((p) => [p.id, 0]));
  const add = (id: string, cents: number) =>
    balances.set(id, (balances.get(id) ?? 0) + cents);

  for (const { amountCents, paidById, sharedByIds, shares } of expenses) {
    if (sharedByIds.length === 0) continue;

    const weights = sharedByIds.map((id) => shares?.[id] ?? 1);
    const total = weights.reduce((sum, w) => sum + w, 0);
    const parts = weights.map((w) => Math.floor((amountCents * w) / total));
    const extra = amountCents - parts.reduce((sum, p) => sum + p, 0);

    add(paidById, amountCents);
    sharedByIds.forEach((id, i) => add(id, -(parts[i] + (i < extra ? 1 : 0))));
  }
  return balances;
}

export function settle(group: Group): Payment[] {
  const entries = [...getBalances(group)].map(([id, cents]) => ({ id, cents }));
  const debtors = entries.filter((e) => e.cents < 0);
  const creditors = entries.filter((e) => e.cents > 0);
  const payments: Payment[] = [];
  let d = 0;
  let c = 0;

  while (d < debtors.length && c < creditors.length) {
    const amountCents = Math.min(-debtors[d].cents, creditors[c].cents);
    payments.push({ fromId: debtors[d].id, toId: creditors[c].id, amountCents });
    debtors[d].cents += amountCents;
    creditors[c].cents -= amountCents;
    if (debtors[d].cents === 0) d++;
    if (creditors[c].cents === 0) c++;
  }
  return payments;
}