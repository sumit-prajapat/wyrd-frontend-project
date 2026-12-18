import { BUCKETS, sortFor } from "../../lib/data.js";
import Avatar from "./Avatar.jsx";

// When a group is longer than this, show the top of it and a "show all"
// button. At normal volume nothing is hidden; at 5x the list stays scannable.
const CAP = 12;

const PRIORITY_TAG = { urgent: "Urgent", high: "High", low: "Low" };

export function Tags({ item }) {
  return (
    <div className="tags">
      {item.priority !== "normal" && (
        <span className={`tag tag-priority-${item.priority}`}>{PRIORITY_TAG[item.priority]}</span>
      )}
      {item.edited && <span className="tag tag-edited" title="Changed on this device">Changed here</span>}
      {item.isAtRisk && <span className="tag tag-risk" title="Due within two days and not started">At risk</span>}
      <span className={`tag tag-status-${item.status}`}>{item.statusLabel}</span>
    </div>
  );
}

export function Owners({ item, names }) {
  const full = item.owners.map((o) => names.get(o)?.name ?? o).join(", ");
  return (
    <div className="owners-list" role="img" title={full} aria-label={`Owners: ${full}`}>
      {item.owners.map((o) => <Avatar key={o} initials={o} />)}
    </div>
  );
}

function JobRow({ item, names, onOpen, index }) {
  return (
    <li className={`job${item.isDone ? " is-done" : ""}`} data-bucket={item.bucket}
        style={{ "--i": Math.min(index, 10) }}>
      <div>
        <p className="job-title">
          <button type="button" className="job-open" onClick={() => onOpen(item.id)}>{item.title}</button>
        </p>
        <p className="job-meta">
          <span className="client-name">{item.client}</span><span className="sep">·</span>
          {item.brand}<span className="sep">·</span>
          {item.type}<span className="sep">·</span>
          <span className="job-id">{item.id}</span>
        </p>
      </div>
      <Tags item={item} />
      <Owners item={item} names={names} />
      <div className="job-due"><time className="due" dateTime={item.due} title={`Due ${item.due}`}>{item.dueLabel}</time></div>
    </li>
  );
}

/** Is this group showing its rows? Done is folded unless asked for; any
 *  other group is open unless the person folded it. */
export function isGroupOpen(id, state) {
  return id === "done" ? state.showDone : !state.collapsed.includes(id);
}

/** Split the visible jobs into groups, in the order a person works through them. */
export function groupJobs(items) {
  return BUCKETS
    .map((bucket) => ({ ...bucket, items: items.filter((i) => i.bucket === bucket.id).sort(sortFor(bucket.id)) }))
    .filter((g) => g.items.length);
}

export default function JobList({ groups, names, state, onChange, onOpen }) {
  return (
    <div className="layout-in">
      {groups.map((group) => {
        const isDone = group.id === "done";
        const open = isGroupOpen(group.id, state);
        const toggle = () => onChange(isDone
          ? { showDone: !state.showDone }
          : { collapsed: open ? [...state.collapsed, group.id] : state.collapsed.filter((id) => id !== group.id) });
        const expanded = state.expanded.includes(group.id);
        const shown = !open ? [] : expanded ? group.items : group.items.slice(0, CAP);
        const hidden = group.items.length - shown.length;
        return (
          <section key={group.id} className="group" data-group={group.id} aria-labelledby={`g-${group.id}`}>
            <header className="group-head">
              <h2 id={`g-${group.id}`}>
                <button type="button" className="group-fold" aria-expanded={open} onClick={toggle}>
                  <span className="chevron" aria-hidden="true" />
                  {group.label}
                </button>
              </h2>
              <span className="group-count">{group.items.length}</span>
              {group.hint && <p className="group-hint">{group.hint}</p>}
              <button type="button" className="group-toggle" aria-hidden="true" tabIndex={-1} onClick={toggle}>
                {open ? "Hide" : "Show"}
              </button>
            </header>
            {shown.length > 0 && (
              <ul className="jobs">
                {shown.map((item, index) => <JobRow key={item.id} item={item} names={names} onOpen={onOpen} index={index} />)}
              </ul>
            )}
            {open && hidden > 0 && (
              <button type="button" className="more" onClick={() => onChange({ expanded: [...state.expanded, group.id] })}>
                Show all {group.items.length} {group.label.toLowerCase()}
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}
