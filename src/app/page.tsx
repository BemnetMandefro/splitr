"use client";

import { useEffect, useState } from "react";
import Expenses from "@/components/Expenses";

type Person = { id: string; name: string };
type Expense = {
  id: string;
  description: string;
  amountCents: number;
  paidById: string;
  sharedByIds: string[];
};
type Group = { name: string; people: Person[]; expenses: Expense[] };

function useGroup(): [Group, (group: Group) => void] {
  const [group, setGroup] = useState<Group>({
    name: "",
    people: [],
    expenses: [],
  });

  useEffect(() => {
    const saved = localStorage.getItem("splitr-group");
    if (saved) {
      try {
        const timeout = window.setTimeout(() => {
          setGroup(JSON.parse(saved));
        }, 0);

        return () => window.clearTimeout(timeout);
      } catch {
        localStorage.removeItem("splitr-group");
      }
    }
  }, []);

  function save(nextGroup: Group) {
    setGroup(nextGroup);
    localStorage.setItem("splitr-group", JSON.stringify(nextGroup));
  }

  return [group, save];
}

export default function Home() {
  const [group, save] = useGroup();
  const [name, setName] = useState("");

  function addPerson(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const person = { id: crypto.randomUUID(), name: name.trim() };
    save({ ...group, people: [...group.people, person] });
    setName("");
  }

  return (
    <main className="mx-auto max-w-md space-y-6 p-6">
      <h1 className="text-3xl font-bold">Splitr</h1>

      <input
        aria-label="Group name"
        placeholder="Group name"
        value={group.name}
        onChange={(e) => save({ ...group, name: e.target.value })}
        className="w-full rounded-lg border p-3"
      />

      <form onSubmit={addPerson} className="flex gap-2">
        <input
          aria-label="Person's name"
          placeholder="Add a person"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border p-3"
        />
        <button className="rounded-lg bg-emerald-600 px-4 text-white">
          Add
        </button>
      </form>

      <ul className="space-y-2">
        {group.people.map((p: { id: string; name: string }) => (
          <li key={p.id} className="rounded-lg border p-3">
            {p.name}
          </li>
        ))}
      </ul>

      <Expenses group={group} save={(next) => save(next as Group)} />
    </main>
  );
}