import { describe, it, expect } from "vitest";
import { decorate } from "../lib/data.js";
import { pickFirst, reasonFor } from "./startHere.js";
import work from "../../data/work-items.json";

const TODAY = "2026-11-20";
const job = (id, over = {}) => ({
  id, title: id, client: "C", brand: "B", type: "Script",
  status: "in_progress", priority: "normal", owners: ["RM"], due: TODAY, ...over,
});
const pick = (...jobs) => pickFirst(decorate(jobs, TODAY));

describe("Start here picks one job", () => {
  it("picks the most overdue late job", () => {
    expect(pick(job("a", { due: "2026-11-19" }), job("b", { due: "2026-11-16" })).item.id).toBe("b");
  });
  it("on equally late jobs, a blocked one wins, then priority", () => {
    const r = pick(
      job("a", { due: "2026-11-18", priority: "urgent" }),
      job("b", { due: "2026-11-18", status: "blocked" }),
    );
    expect(r.item.id).toBe("b");
    expect(reasonFor(r)).toMatch(/blocked\. Clear the block first/);
  });
  it("with nothing late, picks the most urgent job due today", () => {
    const r = pick(job("a"), job("b", { priority: "urgent" }), job("c", { due: "2026-11-24" }));
    expect(r).toMatchObject({ kind: "today", rest: 1 });
    expect(r.item.id).toBe("b");
  });
  it("with nothing late or due today, picks an at-risk job", () => {
    const r = pick(job("a", { due: "2026-11-21", status: "todo" }), job("b", { due: "2026-11-30" }));
    expect(r).toMatchObject({ kind: "risk" });
    expect(reasonFor(r)).toMatch(/not started yet/);
  });
  it("returns nothing when the day is clear", () => {
    expect(pick(job("a", { due: "2026-11-30" }), job("b", { status: "done", due: "2026-11-01" }))).toBeNull();
  });
  it("on the real data, starts with WRD-128: 4 days late and blocked", () => {
    const r = pickFirst(decorate(work.items, work.today));
    expect(r.item.id).toBe("WRD-128");
    expect(r.rest).toBe(9);
  });
});
