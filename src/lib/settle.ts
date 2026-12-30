import type { Group } from "./types";

export type Payment = { fromId: string; toId: string; amountCents: number };

export function getBalances({ people, expenses }: Group) {
  const balances = new Map(people.map((p) => [p.id, 0]));
  const add = (id: string, cents: number) =>
    balances.set(id, (balances.get(id) ?? 0) + cents);

  for (const { amountCents, paidById, sharedByIds } of expenses) {
    const count = sharedByIds.length;
    if (count === 0) continue;

    add(paidById, amountCents);
    const share = Math.floor(amountCents / count);
    const extra = amountCents % count;
    sharedByIds.forEach((id, i) => add(id, -(share + (i < extra ? 1 : 0))));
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