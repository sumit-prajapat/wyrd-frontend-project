import { addDays, dayParts, sortFor, triageSort } from "../../lib/data.js";
import { Owners } from "./JobList.jsx";

export const WEEK_DAYS = 7; // today + the next six

/**
 * Columns for the week view: everything late in one column, then one column
 * per day. Open jobs only; finished work has no place on a calendar of what's
 * coming. Pure, so App can reuse it for prev/next order in the panel.
 */
export function weekColumns(items, today) {
  const open = items.filter((i) => i.isOpen);
  const late = open.filter((i) => i.isLate).sort(sortFor("late"));
  const days = Array.from({ length: WEEK_DAYS }, (_, n) => {
    const iso = addDays(today, n);
    return {
      id: iso,
      iso,
      n,
      ...dayParts(iso),
      items: open.filter((i) => i.days === n).sort(triageSort),
    };
  });
  const later = open.filter((i) => i.days >= WEEK_DAYS);
  return { late, days, later };
}

function Card({ item, names, onOpen, startId }) {
  return (
    <li>
      <button type="button" className={`wk-card${startId === item.id ? " is-start" : ""}`} data-bucket={item.bucket} onClick={() => onOpen(item.id)}>
        {startId === item.id && <span className="start-badge">Start here</span>}
        <span className="wk-title">{item.title}</span>
        <span className="wk-meta">{item.client}</span>
        <span className="wk-foot">
          <span className="wk-tags">
            {item.priority === "urgent" && <span className="tag tag-priority-urgent">Urgent</span>}
            {item.priority === "high" && <span className="tag tag-priority-high">High</span>}
            {item.isBlocked && <span className="tag tag-status-blocked">Blocked</span>}
            {item.withClient && <span className="tag tag-status-client_review">With client</span>}
            {item.isAtRisk && <span className="tag tag-risk">At risk</span>}
          </span>
          <Owners item={item} names={names} />
        </span>
        {item.isLate && <span className="wk-late">{item.dueLabel}</span>}
      </button>
    </li>
  );
}

function Column({ className = "", head, items, names, onOpen, empty, startId }) {
  return (
    <section className={`wk-col ${className}`}>
      <header className="wk-head">{head}<span className="wk-count">{items.length}</span></header>
      {items.length
        ? <ul className="wk-list">{items.map((i) => <Card key={i.id} item={i} names={names} onOpen={onOpen} startId={startId} />)}</ul>
        : <p className="wk-empty">{empty}</p>}
    </section>
  );
}

/** When is the crunch? Late on the left, then the next seven days. */
export default function Week({ items, today, names, onOpen, onShowLater, startId }) {
  const { late, days, later } = weekColumns(items, today);
  return (
    <div className="week layout-in">
      <div className="wk-scroll">
        <Column className="wk-col-late" items={late} names={names} startId={startId} onOpen={onOpen} empty="Nothing late"
                head={<span className="wk-day"><b>Late</b><small>past due</small></span>} />
        {days.map((d) => (
          <Column
            key={d.id}
            className={`${d.n === 0 ? "wk-col-today" : ""}${d.weekend ? " wk-col-weekend" : ""}`}
            items={d.items}
            names={names}
            startId={startId}
            onOpen={onOpen}
            empty={d.weekend ? "Weekend" : "Nothing due"}
            head={(
              <span className="wk-day">
                <b>{d.n === 0 ? "Today" : d.n === 1 ? "Tomorrow" : d.weekday}</b>
                <small>{d.weekday} {d.day} {d.month}</small>
              </span>
            )}
          />
        ))}
      </div>
      {later.length > 0 && (
        <p className="wk-later">
          {later.length} more due after {days.at(-1).weekday} {days.at(-1).day} {days.at(-1).month}.{" "}
          <button type="button" className="link-button" onClick={onShowLater}>See them in the list</button>
        </p>
      )}
    </div>
  );
}
