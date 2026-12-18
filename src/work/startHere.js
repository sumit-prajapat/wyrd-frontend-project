// "What do I do first?", answered with one job. Pure, so it is tested.
//
// 1. Late work first, most overdue first. On a tie, a blocked job wins:
//    unblocking it frees someone else to move, then priority decides.
// 2. Nothing late: what's due today, urgent and high first.
// 3. Nothing today: the most urgent at-risk job (due soon, not started).
// Nothing in any of those: no pick, and the card says the day is clear.

const PRIORITY_WORD = { urgent: "urgent", high: "high priority" };

function byLate(a, b) {
  return a.days - b.days
    || Number(b.isBlocked) - Number(a.isBlocked)
    || a.priorityRank - b.priorityRank
    || a.id.localeCompare(b.id);
}
function byPriorityThenDate(a, b) {
  return a.priorityRank - b.priorityRank || a.days - b.days || a.id.localeCompare(b.id);
}

export function pickFirst(items) {
  const open = items.filter((i) => i.isOpen);
  const late = open.filter((i) => i.isLate).sort(byLate);
  if (late.length) return { item: late[0], kind: "late", rest: late.length - 1 };
  const today = open.filter((i) => i.isToday).sort(byPriorityThenDate);
  if (today.length) return { item: today[0], kind: "today", rest: today.length - 1 };
  const risk = open.filter((i) => i.isAtRisk).sort(byPriorityThenDate);
  if (risk.length) return { item: risk[0], kind: "risk", rest: risk.length - 1 };
  return null;
}

/** One sentence: why this job, and what to do about it. */
export function reasonFor({ item, kind }) {
  const hot = PRIORITY_WORD[item.priority];
  if (kind === "late") {
    const how = `${item.dueLabel}, the most overdue job here`;
    if (item.isBlocked) return `${how}, and it's blocked. Clear the block first.`;
    if (item.withClient) return `${how}, and it's with the client. Chase their feedback.`;
    return `${how}${hot ? `, and ${hot}` : ""}.`;
  }
  if (kind === "today") {
    if (item.isBlocked) return `Due today and blocked${hot ? ` (${hot})` : ""}. Unblock it this morning.`;
    if (item.withClient) return `Due today and waiting on the client${hot ? ` (${hot})` : ""}. Chase them now.`;
    return `Due today${hot ? `, ${hot}` : ""}.`;
  }
  return `${item.dueLabel} and not started yet${hot ? `, ${hot}` : ""}. Start it before it turns late.`;
}

const REST_WORD = { late: "late", today: "due today", risk: "at risk" };
export function restLine({ kind, rest }) {
  return rest > 0 ? `then ${rest} more ${REST_WORD[kind]}` : `the only one ${REST_WORD[kind]}`;
}
