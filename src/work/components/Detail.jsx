import { useEffect, useRef } from "react";
import { formatLongDate } from "../../lib/data.js";
import { Tags } from "./JobList.jsx";
import Avatar from "./Avatar.jsx";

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
export default function Detail({ item, names, onClose, order = [], onOpen, edit = {}, onAct }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
  }, [item]);

  // Step through jobs in list order without closing the panel.
  const at = item ? order.indexOf(item.id) : -1;
  const prevId = at > 0 ? order[at - 1] : null;
  const nextId = at >= 0 && at < order.length - 1 ? order[at + 1] : null;
  function onKeyDown(e) {
    if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return; // typing a note
    if (e.key === "ArrowRight" || e.key === "j") { if (nextId) { e.preventDefault(); onOpen(nextId); } }
    if (e.key === "ArrowLeft" || e.key === "k") { if (prevId) { e.preventDefault(); onOpen(prevId); } }
  }

  const owners = item ? item.owners.map((o) => names.get(o) ?? { initials: o, name: o, role: "" }) : [];

  return (
    <dialog
      ref={ref}
      className="drawer"
      data-bucket={item?.bucket}
      aria-labelledby="drawer-title"
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      {item && (
        <>
          <div className="drawer-head">
            <p className="drawer-id">{item.id}</p>
            <div className="drawer-nav">
              {at >= 0 && <span className="drawer-pos">{at + 1} of {order.length}</span>}
              <button type="button" className="drawer-step" aria-label="Previous job" disabled={!prevId} onClick={() => onOpen(prevId)}>‹</button>
              <button type="button" className="drawer-step" aria-label="Next job" disabled={!nextId} onClick={() => onOpen(nextId)}>›</button>
              <button type="button" className="drawer-close" aria-label="Close details" onClick={() => ref.current.close()}>×</button>
            </div>
          </div>
          <h2 id="drawer-title">{item.title}</h2>
          <p className="drawer-why">{whyLine(item)}</p>
          <Tags item={item} />
          <dl className="drawer-facts">
            <div>
              <dt>Due</dt>
              <dd>
                <time dateTime={item.due}>{formatLongDate(item.due, true)}</time> <span className="drawer-due">{item.dueLabel}</span>
                {edit.snoozed && <span className="drawer-was">Snoozed here, was due {formatLongDate(item.originalDue)}</span>}
              </dd>
            </div>
            <div><dt>Status</dt><dd>{item.statusLabel}</dd></div>
            <div><dt>Priority</dt><dd>{PRIORITY_LABELS[item.priority] ?? item.priority}</dd></div>
            <div><dt>Client</dt><dd>{item.client}</dd></div>
            <div><dt>Brand</dt><dd>{item.brand}</dd></div>
            <div><dt>Type</dt><dd>{item.type}</dd></div>
          </dl>
          <div className="drawer-actions">
            {!item.isDone && (
              <button type="button" className="act act-primary" onClick={() => onAct(item, "done", true)}>✓ Mark done</button>
            )}
            {edit.done && (
              <button type="button" className="act" onClick={() => onAct(item, "done", false)}>Reopen</button>
            )}
            {!item.isDone && (item.isLate || item.isToday) && !edit.snoozed && (
              <button type="button" className="act" onClick={() => onAct(item, "snooze", true)}>Snooze to tomorrow</button>
            )}
            {edit.snoozed && (
              <button type="button" className="act" onClick={() => onAct(item, "snooze", false)}>Undo snooze</button>
            )}
          </div>
          <label className="drawer-sub" htmlFor="job-note">Note</label>
          <textarea
            key={item.id}
            id="job-note"
            className="drawer-note"
            rows={3}
            placeholder="Who you chased, what's blocking it…"
            defaultValue={edit.note ?? ""}
            onChange={(e) => onAct(item, "note", e.target.value)}
          />
          <p className="drawer-local">Actions and notes are saved on this device only. The shared data isn't changed.</p>

          <h3 className="drawer-sub">{owners.length === 1 ? "Owner" : "Owners"}</h3>
          <ul className="drawer-owners">
            {owners.map((p) => (
              <li key={p.initials}>
                <Avatar initials={p.initials} size="lg" />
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
