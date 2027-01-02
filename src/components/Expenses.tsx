"use client";

import { useState } from "react";
import { settle } from "@/lib/settle";
import type { Group } from "@/lib/types";

type Props = { group: Group; save: (next: Group) => void };

const money = (cents: number) => (cents / 100).toFixed(2);
const field = "w-full rounded-lg border p-3";

export default function Expenses({ group, save }: Props) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidById, setPaidById] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
  const [shares, setShares] = useState<Record<string, number>>({});

  const nameOf = (id: string) => group.people.find((p) => p.id === id)?.name;
  const payer = group.people.some((p) => p.id === paidById)
    ? paidById
    : group.people[0]?.id;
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
      shares,
    };
    save({ ...group, expenses: [...group.expenses, expense] });
    setDescription("");
    setAmount("");
    setShares({});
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
        <fieldset className="space-y-2">
          <legend>Shared by (shares)</legend>
          {group.people.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3">
              <label className="flex gap-2">
                <input type="checkbox" checked={!excluded.includes(p.id)}
                  onChange={() => toggle(p.id)} />
                {p.name}
              </label>
              <input type="number" min="1" step="1" required
                aria-label={`Shares for ${p.name}`}
                className="w-20 rounded-lg border p-1"
                disabled={excluded.includes(p.id)}
                value={shares[p.id] ?? 1}
                onChange={(e) => setShares({
                  ...shares,
                  [p.id]: Math.max(1, Math.round(Number(e.target.value))),
                })} />
            </div>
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