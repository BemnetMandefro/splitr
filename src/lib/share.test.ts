import { describe, expect, it } from "vitest";
import { fromHash } from "./share";

const hash = (data: unknown) =>
  `#g=${encodeURIComponent(JSON.stringify(data))}`;

const group = { id: "g", name: "Trip", people: [], expenses: [] };

describe("fromHash", () => {
  it("loads a valid group", () => {
    expect(fromHash(hash(group))).toEqual(group);
  });

  it("rejects bad data", () => {
    expect(fromHash(hash({ ...group, people: [null] }))).toBeNull();
    expect(fromHash("#g=broken")).toBeNull();
  });
});