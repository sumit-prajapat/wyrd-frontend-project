import { describe, it, expect } from "vitest";
import { decorate } from "../lib/data.js";
import { INITIAL, VIEWS, inView, applyBaseFilters, applyFocus, cleared } from "./filters.js";
import work from "../../data/work-items.json";

const all = decorate(work.items, work.today);
const withState = (patch) => ({ ...INITIAL, ...patch });

describe("stages split the work cleanly", () => {
  it("every job type in the data belongs to exactly one stage", () => {
    const stageTypes = ["shoots", "post", "deliveries"].flatMap((v) => VIEWS[v].types);
    expect(new Set(stageTypes).size).toBe(stageTypes.length);
    for (const type of new Set(all.map((i) => i.type))) expect(stageTypes).toContain(type);
  });
  it("Shoots + Post + Deliveries = all 50 jobs (13 + 16 + 21)", () => {
    const sizes = ["shoots", "post", "deliveries"].map((v) => inView(all, v).length);
    expect(sizes).toEqual([13, 16, 21]);
    expect(inView(all, "all")).toHaveLength(50);
  });
});

describe("filters", () => {
  it("client, person and type combine", () => {
    const out = applyBaseFilters(all, withState({ client: "Sunrise Foods", owner: "PS" }));
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((i) => i.client === "Sunrise Foods" && i.owners.includes("PS"))).toBe(true);
  });
  it("search matches title, ID, brand and client, ignoring case", () => {
    expect(applyBaseFilters(all, withState({ query: "wrd-104" })).map((i) => i.id)).toEqual(["WRD-104"]);
    expect(applyBaseFilters(all, withState({ query: "KESTREL" })).every((i) => i.client === "Kestrel Motors")).toBe(true);
  });
  it("a headline number narrows to its question", () => {
    expect(applyFocus(all, withState({ focus: "late" })).every((i) => i.isLate)).toBe(true);
    expect(applyFocus(all, withState({ focus: "stuck" }))).toHaveLength(12);
  });
  it("clearing keeps the dataset and the view", () => {
    const next = cleared(withState({ dataset: "overloaded", view: "post", layout: "week", client: "X", focus: "late", query: "q" }));
    expect(next).toEqual(withState({ dataset: "overloaded", view: "post", layout: "week" }));
  });
});
