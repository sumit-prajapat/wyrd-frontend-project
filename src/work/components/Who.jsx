import Avatar from "./Avatar.jsx";

/**
 * Who is carrying the open work, and how much of it is already late.
 * Answers the second half of "what's stuck, and who is holding it up".
 */
export default function Who({ items, people, owner, onOwner }) {
  const open = items.filter((i) => i.isOpen);
  if (!open.length) return null;

  const rows = people
    .map((person) => {
      const mine = open.filter((i) => i.owners.includes(person.initials));
      return { ...person, open: mine.length, late: mine.filter((i) => i.isLate).length };
    })
    .filter((p) => p.open > 0)
    .sort((a, b) => b.late - a.late || b.open - a.open);
  const most = Math.max(...rows.map((p) => p.open));

  return (
    <div className="who" aria-label="Open work by person">
      <span className="who-label">Who's carrying it</span>
      {rows.map((p) => (
        <button
          key={p.initials}
          type="button"
          className="who-chip"
          aria-pressed={owner === p.initials}
          title={`${p.name} · ${p.role} · ${p.open} open, ${p.late} late`}
          onClick={() => onOwner(owner === p.initials ? "all" : p.initials)}
        >
          <Avatar initials={p.initials} />
          <span>{p.name.split(" ")[0]}</span>
          {/* Bar length: open work against the busiest person. Red part: how much of it is late. */}
          <span className="load" aria-hidden="true">
            <span className="load-open" style={{ width: `${(p.open / most) * 100}%` }}>
              <span className="load-late" style={{ width: `${(p.late / p.open) * 100}%` }} />
            </span>
          </span>
          <span className="count">{p.open}</span>
          {p.late > 0 && <span className="late-count">{p.late} late</span>}
        </button>
      ))}
    </div>
  );
}
