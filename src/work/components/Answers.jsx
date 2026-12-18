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
  ];
}

/**
 * The early warning under the three numbers: secondary on purpose (the brief
 * is three questions), but one click filters to the jobs that will be late
 * tomorrow if nobody starts them.
 */
export function RiskLine({ items, active, onToggle }) {
  const risky = items.filter((i) => i.isAtRisk);
  if (!risky.length && !active) return null;
  return (
    <button type="button" className="risk-line" aria-pressed={active} onClick={onToggle}>
      <span className="risk-icon" aria-hidden="true">!</span>
      <span>
        <strong>{risky.length} at risk</strong> · due in the next two days and not started yet
      </span>
      <span className="risk-go">{active ? "Show everything" : "Show them"}</span>
    </button>
  );
}

/**
 * The three headline numbers. Each one is a filter, so the number and the
 * list behind it always match.
 */
export default function Answers({ tiles, focus, onFocus, disabled, sectionRef }) {
  return (
    <section ref={sectionRef} className={`answers${disabled ? " is-empty" : ""}`} aria-label="The three things to check first">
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
