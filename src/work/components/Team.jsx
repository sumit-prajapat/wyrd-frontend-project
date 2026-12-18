import Avatar from "./Avatar.jsx";
import Icon from "./Icon.jsx";

/**
 * Admin: the team and what each person is carrying, built from the same
 * jobs as the list. Sorted by late work first, because that's where a lead
 * would step in. "Open their jobs" jumps back to All work, filtered.
 */
export function Team({ items, people, onOpenPerson }) {
  const open = items.filter((i) => i.isOpen);
  const rows = people
    .map((p) => {
      const mine = open.filter((i) => i.owners.includes(p.initials));
      const clients = [...new Set(mine.map((i) => i.client))].sort();
      return {
        ...p,
        open: mine.length,
        late: mine.filter((i) => i.isLate).length,
        today: mine.filter((i) => i.isToday).length,
        stuck: mine.filter((i) => i.isStuck).length,
        clients,
      };
    })
    .sort((a, b) => b.late - a.late || b.open - a.open);
  const most = Math.max(1, ...rows.map((r) => r.open));
  const totalLate = open.filter((i) => i.isLate).length;

  if (!open.length) {
    return (
      <div className="empty">
        <h2>No one is carrying open work</h2>
        <p>When jobs are added, each person's load (and how much of it is late) will show up here.</p>
      </div>
    );
  }

  return (
    <>
      <p className="page-lede">
        {open.length} open jobs across {rows.filter((r) => r.open).length} people.
        {totalLate > 0 && <> <strong className="tone-late">{totalLate} are late</strong>, and most of that sits with the first cards below.</>}
      </p>
      <div className="team">
        {rows.map((p) => (
          <article key={p.initials} className="person">
            <header className="person-head">
              <Avatar initials={p.initials} size="lg" />
              <div>
                <h2>{p.name}</h2>
                <p className="person-role">{p.role}</p>
              </div>
            </header>
            <div className="person-load" aria-hidden="true">
              <span className="load-open" style={{ width: `${(p.open / most) * 100}%` }}>
                <span className="load-late" style={{ width: p.open ? `${(p.late / p.open) * 100}%` : 0 }} />
              </span>
            </div>
            <dl className="person-stats">
              <div><dt>Open</dt><dd>{p.open}</dd></div>
              <div data-tone="late"><dt>Late</dt><dd>{p.late}</dd></div>
              <div data-tone="today"><dt>Today</dt><dd>{p.today}</dd></div>
              <div data-tone="stuck"><dt>Waiting</dt><dd>{p.stuck}</dd></div>
            </dl>
            <p className="person-clients">{p.clients.length ? p.clients.join(" · ") : "No open jobs"}</p>
            <button type="button" className="person-go" disabled={!p.open} onClick={() => onOpenPerson(p.initials)}>
              Open their jobs <Icon name="arrow" size={16} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

/** Hiring isn't in this tracker's data, so the page says that plainly
 *  instead of inventing roles, and points to where the load actually is. */
export function Hiring({ onTeam }) {
  return (
    <div className="empty empty-feature">
      <span className="empty-icon"><Icon name="hiring" size={28} /></span>
      <h2>Hiring isn't tracked here yet</h2>
      <p>
        This tracker only holds client jobs, so there are no open roles to show.
        If you're here to see where the team is stretched, the workload page shows who is carrying the late work.
      </p>
      <button type="button" className="button" onClick={onTeam}>See team workload</button>
    </div>
  );
}
