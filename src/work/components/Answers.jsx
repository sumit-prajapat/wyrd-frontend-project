import useCountUp from "../useCountUp.js";

/** The big number, counting to its new value when it changes. */
function Figure({ value }) {
  const shown = useCountUp(value);
  return <span className="answer-figure" aria-hidden="true">{shown}</span>;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const isHot = (i) => i.priority === "urgent" || i.priority === "high";

/** Count and one line of detail for each of the three questions. */
export function summarise(items) {
  const late = items.filter((i) => i.isLate);
  const today = items.filter((i) => i.isToday);
  const stuck = items.filter((i) => i.isStuck);
  const oldest = late.reduce((worst, i) => Math.min(worst, i.days), 0);
  const hotLate = late.filter(isHot).length;
  const hotToday = today.filter(isHot).length;
  const blocked = stuck.filter((i) => i.isBlocked).length;
  const withClient = stuck.filter((i) => i.withClient).length;
  const risk = items.filter((i) => i.isAtRisk);
  const riskBlocked = risk.filter((i) => i.isBlocked).length;
  return [
    {
      id: "late", label: "Late", count: late.length,
      split: [[hotLate, "high or urgent"], [late.length - hotLate, "other"]],
      detail: late.length
        ? `oldest ${plural(Math.abs(oldest), "day")}${hotLate ? ` · ${hotLate} high or urgent` : ""}`
        : "nothing overdue",
    },
    {
      id: "today", label: "Due today", count: today.length,
      split: [[hotToday, "high or urgent"], [today.length - hotToday, "other"]],
      detail: today.length ? (hotToday ? `${hotToday} high or urgent` : "none urgent") : "nothing lands today",
    },
    {
      id: "stuck", label: "Waiting on someone", count: stuck.length,
      split: [[blocked, "blocked"], [withClient, "with client"]],
      detail: stuck.length
        ? [blocked && `${blocked} blocked`, withClient && `${withClient} with client`].filter(Boolean).join(" · ")
        : "nothing held up",
    },
    {
      // Not one of the brief's three questions, so the tile is drawn quieter,
      // but it's the one that warns about tomorrow's late list.
      id: "risk", label: "At risk", count: risk.length,
      split: [[riskBlocked, "blocked"], [risk.length - riskBlocked, "not started"]],
      detail: risk.length ? "due in 2 days, not started" : "nothing slipping",
    },
  ];
}

/**
 * The three headline numbers, plus at risk. Each one is a filter, so the
 * number and the list behind it always match.
 */
export default function Answers({ tiles, focus, onFocus, disabled, sectionRef }) {
  return (
    <section ref={sectionRef} className={`answers${disabled ? " is-empty" : ""}`} aria-label="What to check first">
      {tiles.map((tile) => {
        const active = focus === tile.id;
        return (
          <button
            key={tile.id}
            type="button"
            className="answer"
            data-tone={tile.id}
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onFocus(tile.id)}
          >
            {active && <span className="answer-clear" aria-hidden="true">✕ clear</span>}
            <span className="answer-label">{tile.label}</span>
            <Figure value={tile.count} />
            <span className="sr-only">{tile.count}</span>
            <span className="answer-detail">{tile.detail}</span>
            {/* Solid part: the first half of the detail line (urgent, or blocked). */}
            <span className="answer-bar" aria-hidden="true">
              {tile.count > 0 && tile.split.map(([n, label], i) => (
                <i key={label} className={i === 0 ? "is-strong" : ""} style={{ flexGrow: n }} />
              ))}
            </span>
          </button>
        );
      })}
    </section>
  );
}
