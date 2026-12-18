import { useEffect, useRef } from "react";
import { formatLongDate } from "../../lib/data.js";
import { Tags } from "./JobList.jsx";

const PRIORITY_LABELS = { urgent: "Urgent", high: "High", normal: "Normal", low: "Low" };

/** One sentence on why this job sits where it does in the list. */
function whyLine(item) {
  const parts = [];
  if (item.isDone) parts.push("Finished.");
  else if (item.isLate) parts.push(`${item.dueLabel.replace(/^./, (c) => c.toUpperCase())}: it was due ${formatLongDate(item.due)}.`);
  else if (item.isToday) parts.push("Due today.");
  else parts.push(`Due ${formatLongDate(item.due)}, in ${item.days === 1 ? "1 day" : `${item.days} days`}.`);
  if (item.isBlocked) parts.push("Blocked: it can't move until someone clears it.");
  if (item.withClient) parts.push("With the client: waiting on their feedback.");
  return parts.join(" ");
}

/**
 * Everything about one job, one click away from the row. A native <dialog>,
 * so Esc, focus trapping and focus return come from the browser.
 */
export default function Detail({ item, names, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
  }, [item]);

  const owners = item ? item.owners.map((o) => names.get(o) ?? { initials: o, name: o, role: "" }) : [];

  return (
    <dialog
      ref={ref}
      className="drawer"
      data-bucket={item?.bucket}
      aria-labelledby="drawer-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      {item && (
        <>
          <div className="drawer-head">
            <p className="drawer-id">{item.id}</p>
            <button type="button" className="drawer-close" aria-label="Close details" onClick={() => ref.current.close()}>×</button>
          </div>
          <h2 id="drawer-title">{item.title}</h2>
          <p className="drawer-why">{whyLine(item)}</p>
          <Tags item={item} />
          <dl className="drawer-facts">
            <div>
              <dt>Due</dt>
              <dd><time dateTime={item.due}>{formatLongDate(item.due, true)}</time> <span className="drawer-due">{item.dueLabel}</span></dd>
            </div>
            <div><dt>Status</dt><dd>{item.statusLabel}</dd></div>
            <div><dt>Priority</dt><dd>{PRIORITY_LABELS[item.priority] ?? item.priority}</dd></div>
            <div><dt>Client</dt><dd>{item.client}</dd></div>
            <div><dt>Brand</dt><dd>{item.brand}</dd></div>
            <div><dt>Type</dt><dd>{item.type}</dd></div>
          </dl>
          <h3 className="drawer-sub">{owners.length === 1 ? "Owner" : "Owners"}</h3>
          <ul className="drawer-owners">
            {owners.map((p) => (
              <li key={p.initials}>
                <span className="avatar" aria-hidden="true">{p.initials}</span>
                <span>
                  <span className="drawer-owner-name">{p.name}</span>
                  {p.role && <span className="drawer-owner-role">{p.role}</span>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </dialog>
  );
}
