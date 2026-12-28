"use client";

import { useState } from "react";

type Person = { id: string; name: string };
type Expense = {
  id: string;
  description: string;
  amountCents: number;
  paidById: string;
  sharedByIds: string[];
};
type Group = { people: Person[]; expenses: Expense[] };

function settle(group: Group) {
  const balances = new Map(group.people.map((person: Group["people"][number]) => [person.id, 0]));

  for (const expense of group.expenses) {
    balances.set(expense.paidById, (balances.get(expense.paidById) ?? 0) + expense.amountCents);

    const count = expense.sharedByIds.length;
    if (!count) continue;

    const share = Math.floor(expense.amountCents / count);
    const remainder = expense.amountCents - share * count;

    expense.sharedByIds.forEach((id, index) => {
      balances.set(id, (balances.get(id) ?? 0) - share - (index < remainder ? 1 : 0));
    });
  }

  const debtors = group.people
    .map((person) => ({ id: person.id, amountCents: -(balances.get(person.id) ?? 0) }))
    .filter((person) => person.amountCents > 0)
    .sort((a, b) => b.amountCents - a.amountCents);
  const creditors = group.people
    .map((person) => ({ id: person.id, amountCents: balances.get(person.id) ?? 0 }))
    .filter((person) => person.amountCents > 0)
    .sort((a, b) => b.amountCents - a.amountCents);

  const payments: { fromId: string; toId: string; amountCents: number }[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amountCents = Math.min(debtor.amountCents, creditor.amountCents);

    if (amountCents > 0) {
      payments.push({ fromId: debtor.id, toId: creditor.id, amountCents });
      debtor.amountCents -= amountCents;
      creditor.amountCents -= amountCents;
    }

    if (debtor.amountCents === 0) debtorIndex++;
    if (creditor.amountCents === 0) creditorIndex++;
  }

  return payments;
}

type Props = { group: Group; save: (next: Group) => void };

const money = (cents: number) => (cents / 100).toFixed(2);
const field = "w-full rounded-lg border p-3";

export default function Expenses({ group, save }: Props) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidById, setPaidById] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);

  const nameOf = (id: string) => group.people.find((p) => p.id === id)?.name;
  const payer = paidById || group.people[0]?.id;
  const sharedByIds = group.people
    .map((p) => p.id)
    .filter((id) => !excluded.includes(id));
  const payments = settle(group);

  function addExpense(e: React.SyntheticEvent) {
    e.preventDefault();
    const amountCents = Math.round(Number(amount) * 100);
    if (!description.trim() || !(amountCents > 0) || !sharedByIds.length) return;

    const expense = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amountCents,
      paidById: payer,
      sharedByIds,
    };
    save({ ...group, expenses: [...group.expenses, expense] });
    setDescription("");
    setAmount("");
  }

  function toggle(id: string) {
    setExcluded((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    );
  }

  if (group.people.length < 2) {
    return <p>Add at least two people to start splitting.</p>;
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addExpense} className="space-y-2">
        <h2 className="text-xl font-semibold">Add an expense</h2>
        <input aria-label="Description" placeholder="What was it?" className={field}
          value={description} onChange={(e) => setDescription(e.target.value)} />
        <input aria-label="Amount" placeholder="Amount" type="number" min="0.01"
          step="0.01" className={field}
          value={amount} onChange={(e) => setAmount(e.target.value)} />
        <label className="block">
          Paid by
          <select className={field} value={payer}
            onChange={(e) => setPaidById(e.target.value)}>
            {group.people.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
        <fieldset className="flex flex-wrap gap-3">
          <legend>Shared by</legend>
          {group.people.map((p) => (
            <label key={p.id} className="flex gap-1">
              <input type="checkbox" checked={!excluded.includes(p.id)}
                onChange={() => toggle(p.id)} />
              {p.name}
            </label>
          ))}
        </fieldset>
        <button className="w-full rounded-lg bg-emerald-600 p-3 text-white">
          Add expense
        </button>
      </form>

      <ul className="space-y-2">
        {group.expenses.map((x) => (
          <li key={x.id} className="flex justify-between rounded-lg border p-3">
            <span>{x.description}: {money(x.amountCents)} ({nameOf(x.paidById)})</span>
            <button
              onClick={() => save({
                ...group,
                expenses: group.expenses.filter((e) => e.id !== x.id),
              })}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <section>
        <h2 className="text-xl font-semibold">Who pays whom</h2>
        {payments.length === 0 && <p>All settled up.</p>}
        {payments.map((p) => (
          <p key={`${p.fromId}-${p.toId}`}>
            {nameOf(p.fromId)} pays {nameOf(p.toId)} {money(p.amountCents)}
          </p>
        ))}
      </section>
    </div>
  );
}