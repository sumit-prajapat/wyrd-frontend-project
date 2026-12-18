import { describe, it, expect } from "vitest";
import { decorate, sortFor, triageSort, multiply, formatLongDate } from "./data.js";
import work from "../../data/work-items.json";

const TODAY = "2026-11-20"; // a Friday
const job = (over = {}) => ({
  id: "T-1", title: "t", client: "C", brand: "B", type: "Script",
  status: "todo", priority: "normal", owners: ["RM"], due: TODAY, ...over,
});
const one = (over) => decorate([job(over)], TODAY)[0];

describe("buckets: each job lands in exactly one group", () => {
  it("done wins over everything, even if the date is past", () => {
    expect(one({ status: "done", due: "2026-11-01" }).bucket).toBe("done");
  });
  it("past due and not done is late", () => {
    expect(one({ due: "2026-11-19" }).bucket).toBe("late");
  });
  it("due today is today, even when blocked", () => {
    const item = one({ status: "blocked" });
    expect(item.bucket).toBe("today");
    expect(item.isStuck).toBe(true); // still counted as waiting on someone
  });
  it("blocked or with the client, and not late or today, is waiting", () => {
    expect(one({ status: "blocked", due: "2026-11-25" }).bucket).toBe("stuck");
    expect(one({ status: "client_review", due: "2026-12-30" }).bucket).toBe("stuck");
  });
  it("splits the rest into next 7 days and later", () => {
    expect(one({ due: "2026-11-27" }).bucket).toBe("week");
    expect(one({ due: "2026-11-28" }).bucket).toBe("later");
  });
});

describe("due labels read as plain language", () => {
  it.each([
    ["2026-11-17", "3 days late"],
    ["2026-11-19", "1 day late"],
    ["2026-11-20", "Due today"],
    ["2026-11-21", "Due tomorrow"],
    ["2026-11-23", "Mon Nov 23"],
    ["2026-12-04", "Dec 4"],
  ])("due %s -> %s", (due, label) => {
    expect(one({ due }).dueLabel).toBe(label);
  });
  it("formats today's date in long form", () => {
    expect(formatLongDate(TODAY)).toBe("Friday 20 Nov");
    expect(formatLongDate(TODAY, true)).toBe("Friday 20 Nov 2026");
  });
});

describe("sorting inside a group", () => {
  it("late: most overdue first, priority breaks ties", () => {
    const items = decorate([
      job({ id: "a", due: "2026-11-18", priority: "urgent" }),
      job({ id: "b", due: "2026-11-16", priority: "low" }),
      job({ id: "c", due: "2026-11-18", priority: "high" }),
    ], TODAY).sort(sortFor("late"));
    expect(items.map((i) => i.id)).toEqual(["b", "a", "c"]);
  });
  it("other groups: priority first, then the soonest date", () => {
    const items = decorate([
      job({ id: "a", due: "2026-11-23", priority: "normal" }),
      job({ id: "b", due: "2026-11-26", priority: "urgent" }),
      job({ id: "c", due: "2026-11-22", priority: "normal" }),
    ], TODAY).sort(triageSort);
    expect(items.map((i) => i.id)).toEqual(["b", "c", "a"]);
  });
});

describe("the real data (numbers the README and overview quote)", () => {
  const all = decorate(work.items, work.today);
  it("has 50 jobs: 10 late, 5 due today, 12 waiting on someone, 9 done", () => {
    expect(all).toHaveLength(50);
    expect(all.filter((i) => i.isLate)).toHaveLength(10);
    expect(all.filter((i) => i.isToday)).toHaveLength(5);
    expect(all.filter((i) => i.isStuck)).toHaveLength(12);
    expect(all.filter((i) => i.isDone)).toHaveLength(9);
  });
});

describe("the 5x generator", () => {
  const big = multiply(work.items, 5);
  it("makes 250 jobs with unique ids", () => {
    expect(big).toHaveLength(250);
    expect(new Set(big.map((i) => i.id)).size).toBe(250);
  });
  it("is deterministic, so the overloaded state looks the same every visit", () => {
    expect(multiply(work.items, 5)).toEqual(big);
  });
  it("keeps the real 50 as they are", () => {
    expect(big.slice(0, 50)).toEqual(work.items);
  });
});

describe("at risk: due soon and not started", () => {
  it("flags To do or Blocked jobs due in the next two days", () => {
    expect(one({ due: "2026-11-21" }).isAtRisk).toBe(true);
    expect(one({ due: "2026-11-22", status: "blocked" }).isAtRisk).toBe(true);
  });
  it("leaves out started work, today (already its own group), later dates and done", () => {
    expect(one({ due: "2026-11-21", status: "in_progress" }).isAtRisk).toBe(false);
    expect(one({ due: TODAY }).isAtRisk).toBe(false);
    expect(one({ due: "2026-11-23" }).isAtRisk).toBe(false);
    expect(one({ due: "2026-11-21", status: "done" }).isAtRisk).toBe(false);
  });
  it("finds the 4 at-risk jobs in the real data", () => {
    const ids = decorate(work.items, work.today).filter((i) => i.isAtRisk).map((i) => i.id).sort();
    expect(ids).toEqual(["WRD-107", "WRD-130", "WRD-133", "WRD-145"]);
  });
});
