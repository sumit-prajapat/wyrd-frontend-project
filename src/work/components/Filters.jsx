import { FOCUS_LABELS } from "../filters.js";
import Icon from "./Icon.jsx";

const uniq = (items, key) => [...new Set(items.map((i) => i[key]))].sort();

/** Each person's open and late jobs in this view, busiest-with-late first. */
export function peopleLoad(items, people) {
  const open = items.filter((i) => i.isOpen);
  return people
    .map((p) => {
      const mine = open.filter((i) => i.owners.includes(p.initials));
      return { ...p, open: mine.length, late: mine.filter((i) => i.isLate).length };
    })
    .filter((p) => items.some((i) => i.owners.includes(p.initials)))
    .sort((a, b) => b.late - a.late || b.open - a.open || a.name.localeCompare(b.name));
}

/**
 * Search plus three selects. Options come from the data, not a list in the
 * code. The person list carries each one's open and late count, so "who's
 * holding it up" is answered where you'd go to filter by them.
 */
export function Filters({ items, people, state, onChange, searchRef }) {
  const select = (key, label, allLabel, options) => (
    <>
      <label className="sr-only" htmlFor={`f-${key}`}>{label}</label>
      <select
        id={`f-${key}`}
        className={state[key] !== "all" ? "is-set" : ""}
        value={state[key]}
        onChange={(e) => onChange({ [key]: e.target.value, expanded: [] })}
      >
        <option value="all">{allLabel}</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </>
  );

  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
      <label className="sr-only" htmlFor="f-query">Search jobs</label>
      <div className="search">
      <Icon name="search" size={16} />
      <input
        ref={searchRef}
        type="search"
        id="f-query"
        placeholder="Search title, brand or ID"
        autoComplete="off"
        value={state.query}
        onChange={(e) => onChange({ query: e.target.value, expanded: [] })}
        onKeyDown={(e) => { if (e.key === "Escape") onChange({ query: "" }); }}
      />
      {!state.query && <kbd className="search-kbd" aria-hidden="true">/</kbd>}
      </div>
      {select("client", "Client", "All clients", uniq(items, "client").map((c) => [c, c]))}
      {select("owner", "Person", "Everyone",
        peopleLoad(items, people).map((p) => [p.initials,
          `${p.name} · ${p.open} open${p.late ? `, ${p.late} late` : ""}`]))}
      {select("type", "Type of work", "All types", uniq(items, "type").map((t) => [t, t]))}
    </form>
  );
}

/** "Showing 12 of 50" plus one removable chip per active filter. */
export function ResultLine({ shown, total, state, names, onClear }) {
  const chips = [];
  if (state.focus) chips.push(["focus", FOCUS_LABELS[state.focus]]);
  if (state.client !== "all") chips.push(["client", state.client]);
  if (state.owner !== "all") chips.push(["owner", names.get(state.owner)?.name ?? state.owner]);
  if (state.type !== "all") chips.push(["type", state.type]);
  if (state.query.trim()) chips.push(["query", `\u201C${state.query.trim()}\u201D`]);

  return (
    <p className={`result-line${chips.length ? "" : " is-quiet"}`} aria-live="polite">
      {/* With no filters the line has nothing to add on screen, but it still
          tells screen readers how many jobs are listed. */}
      <span className={chips.length ? "" : "sr-only"}>{chips.length ? `Showing ${shown} of ${total}` : `${total} jobs`}</span>
      {chips.map(([key, label]) => (
        <button key={key} type="button" className="chip" aria-label={`Remove filter: ${label}`} onClick={() => onClear(key)}>
          {label}<span aria-hidden="true">×</span>
        </button>
      ))}
      {chips.length > 1 && <button type="button" className="link-button" onClick={() => onClear("all")}>Clear all</button>}
    </p>
  );
}
