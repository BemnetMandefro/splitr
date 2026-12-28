import { describe, expect, it } from "vitest";
import { settle } from "./settle";
import type { Group } from "./types";

const makeGroup = (amountCents: number): Group => ({
  id: "g",
  name: "Trip",
  people: [
    { id: "a", name: "Alex" },
    { id: "b", name: "Sam" },
    { id: "c", name: "Mia" },
  ],
  expenses: [
    {
      id: "e",
      description: "Dinner",
      amountCents,
      paidById: "a",
      sharedByIds: ["a", "b", "c"],
    },
  ],
});

describe("settle", () => {
  it("splits an expense equally", () => {
    expect(settle(makeGroup(3000))).toEqual([
      { fromId: "b", toId: "a", amountCents: 1000 },
      { fromId: "c", toId: "a", amountCents: 1000 },
    ]);
  });

  it("handles leftover cents", () => {
    expect(settle(makeGroup(1000))).toEqual([
      { fromId: "b", toId: "a", amountCents: 333 },
      { fromId: "c", toId: "a", amountCents: 333 },
    ]);
  });

  it("returns nothing when there are no expenses", () => {
    expect(settle({ ...makeGroup(0), expenses: [] })).toEqual([]);
  });
});