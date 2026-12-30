"use client";

import { useState } from "react";
import Expenses from "@/components/Expenses";
import Share from "@/components/Share";

interface Person {
  id: string;
  name: string;
}

interface Expense {
  id: string;
  description: string;
  amountCents: number;
  paidById: string;
  sharedByIds: string[];
}

interface Group {
  id: string;
  name: string;
  people: Person[];
  expenses: Expense[];
}

function useGroup(): [
  Group,
  (nextGroup: Partial<Group> & Pick<Group, "people" | "expenses">) => void
] {
  const [group, setGroup] = useState<Group>(() => {
    if (typeof window === "undefined") {
      return {
        id: "main",
        name: "",
        people: [],
        expenses: [],
      };
    }

    const stored = localStorage.getItem("splitr-group");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        localStorage.removeItem("splitr-group");
      }
    }

    return {
      id: "main",
      name: "",
      people: [],
      expenses: [],
    };
  });

  function save(nextGroup: Partial<Group> & Pick<Group, "people" | "expenses">) {
    const merged: Group = { ...group, ...nextGroup };
    setGroup(merged);
    localStorage.setItem("splitr-group", JSON.stringify(merged));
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

  function removePerson(id: string) {
    const used = group.expenses.some(
      (x: (typeof group.expenses)[number]) =>
        x.paidById === id || x.sharedByIds.includes(id)
    );
    if (used) {
      alert("Delete this person's expenses first.");
      return;
    }
    save({
      ...group,
      people: group.people.filter(
        (p: (typeof group.people)[number]) => p.id !== id
      ),
    });
  }

  function reset() {
    if (confirm("Delete the whole group?")) {
      save({ id: "main", name: "", people: [], expenses: [] });
    }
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
        {group.people.map((p) => (
          <li key={p.id} className="flex justify-between rounded-lg border p-3">
            {p.name}
            <button type="button" onClick={() => removePerson(p.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>

      <Expenses group={group} save={save} />
      <Share group={group} save={save} />

      <button type="button" onClick={reset} className="text-sm text-red-600">
        Reset group
      </button>
    </main>
  );
}