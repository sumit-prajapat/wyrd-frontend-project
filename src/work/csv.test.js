import { describe, it, expect } from "vitest";
import { decorate } from "../lib/data.js";
import { cell, toCsv } from "./csv.js";
import work from "../../data/work-items.json";
import directory from "../../data/people-and-clients.json";

const names = new Map(directory.people.map((p) => [p.initials, p]));

describe("CSV export", () => {
  it("quotes cells with commas, quotes or newlines, and doubles inner quotes", () => {
    expect(cell("plain")).toBe("plain");
    expect(cell("a, b")).toBe('"a, b"');
    expect(cell('say "hi"')).toBe('"say ""hi"""');
    expect(cell("two\nlines")).toBe('"two\nlines"');
    expect(cell(undefined)).toBe("");
  });
  it("has a header and one row per job, with worked-out fields and full names", () => {
    const items = decorate(work.items, work.today).filter((i) => i.id === "WRD-128");
    const [head, row] = toCsv(items, names).split("\r\n");
    expect(head.split(",")).toContain("Days from today");
    expect(row).toContain("WRD-128");
    expect(row).toContain("4 days late");
    expect(row).toContain(",-4,Late,");
    expect(row).toContain("Mihir Kapoor; Arjun Kale");
  });
  it("exports every job it is given", () => {
    const all = decorate(work.items, work.today);
    expect(toCsv(all, names).split("\r\n")).toHaveLength(51);
  });
});
