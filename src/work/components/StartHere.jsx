import { pickFirst, reasonFor, restLine } from "../startHere.js";
import Avatar from "./Avatar.jsx";
import Icon from "./Icon.jsx";

/**
 * The brief's title, answered literally: one job, and why it comes first.
 * Follows the filters, so on Post (or for one client) it picks from those.
 */
export default function StartHere({ items, names, onOpen }) {
  const pick = pickFirst(items);

  if (!pick) {
    return (
      <section className="start start-clear" aria-label="Start here">
        <p className="start-label">Start here</p>
        <p className="start-reason">Nothing late, due today or at risk in this view. A good morning to get ahead on next week.</p>
      </section>
    );
  }

  const { item } = pick;
  const owners = item.owners.map((o) => names.get(o)?.name ?? o);
  return (
    <section className="start" data-kind={pick.kind} aria-label="Start here">
      <div className="start-body">
        <p className="start-label">Start here <span className="start-rest">· {restLine(pick)}</span></p>
        <h2 className="start-title">{item.title}</h2>
        <p className="start-reason">{reasonFor(pick)}</p>
        <p className="start-meta">
          <span className="start-owners">
            {item.owners.map((o) => <Avatar key={o} initials={o} />)}
            {owners.join(" & ")}
          </span>
          <span className="sep">·</span>{item.client}
          <span className="sep">·</span><span className="job-id">{item.id}</span>
        </p>
      </div>
      <button type="button" className="start-go" onClick={() => onOpen(item.id)}>
        Open it <Icon name="arrow" size={16} />
      </button>
    </section>
  );
}
