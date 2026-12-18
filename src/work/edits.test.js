import { describe, it, expect } from "vitest";
import { decorate } from "../lib/data.js";
import { applyEdits } from "./edits.js";
import work from "../../data/work-items.json";

const today = work.today;
const after = (edits) => decorate(applyEdits(work.items, edits, today), today);

describe("edits made on this device", () => {
  it("leave the data alone when there are none", () => {
    expect(applyEdits(work.items, {}, today)).toBe(work.items);
  });
  it("marking a late job done moves it out of Late and every count follows", () => {
    const all = after({ "WRD-128": { done: true } });
    const job = all.find((i) => i.id === "WRD-128");
    expect(job.bucket).toBe("done");
    expect(job.originalStatus).toBe("blocked");
    expect(all.filter((i) => i.isLate)).toHaveLength(9);
    expect(all.filter((i) => i.isStuck)).toHaveLength(11);
  });
  it("snoozing moves the due date to tomorrow and keeps the original", () => {
    const job = after({ "WRD-104": { snoozed: true } }).find((i) => i.id === "WRD-104");
    expect(job.due).toBe("2026-11-21");
    expect(job.originalDue).toBe("2026-11-17");
    expect(job.isLate).toBe(false);
  });
  it("keeps a note on the job", () => {
    expect(after({ "WRD-101": { note: "Called the client" } }).find((i) => i.id === "WRD-101").note).toBe("Called the client");
  });
  it("never touches the source data", () => {
    const before = JSON.stringify(work.items);
    after({ "WRD-128": { done: true, note: "x" } });
    expect(JSON.stringify(work.items)).toBe(before);
  });
});
