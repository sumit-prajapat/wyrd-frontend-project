import { VIEWS } from "../filters.js";
import Icon from "./Icon.jsx";

const DATASET_BUTTONS = [["real", "Real · 50"], ["empty", "Empty"], ["overloaded", "5× · 250"]];

/** Open count, plus a red badge when some of it is late. */
function Counts({ c }) {
  if (!c || !c.open) return null;
  return (
    <span className="nav-counts">
      {c.late > 0 && <span className="nav-late" title={`${c.late} late`}>{c.late}</span>}
      <span className="nav-count" title={`${c.open} open`}>{c.open}</span>
    </span>
  );
}

function NavItem({ id, current, counts, onView }) {
  const v = VIEWS[id];
  return (
    <button type="button" className="nav-item" aria-current={current ? "page" : undefined} onClick={() => onView(id)}>
      <Icon name={id} />
      <span className="nav-text">{v.label}</span>
      <Counts c={counts} />
    </button>
  );
}

/**
 * Every item works: the production stages and Admin/Hiring switch the view,
 * clients filter whatever view you're in. Counts are live for the current
 * dataset. On phones this slides in from the left (`open`).
 */
export default function Sidebar({
  view, client, viewCounts, clientCounts, clients, onView, onClient, dataset, onDataset, open, onClose,
  editCount = 0, onResetEdits,
}) {
  return (
    <>
      <div className={`side-scrim${open ? " is-open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar${open ? " is-open" : ""}`} aria-label="Workspace navigation">
        <div className="side-head">
          <a className="brand" href="./" title="Back to the overview">
            All work<span>redesign</span>
          </a>
          <button type="button" className="side-close" aria-label="Close menu" onClick={onClose}><Icon name="close" /></button>
        </div>

        <nav className="side-nav">
          <p className="nav-label">Production</p>
          {["all", "shoots", "post", "deliveries"].map((id) => (
            <NavItem key={id} id={id} current={view === id} counts={viewCounts[id]} onView={onView} />
          ))}

          <p className="nav-label">Clients</p>
          {clients.map((c) => {
            const active = client === c.name;
            return (
              <button
                key={c.name}
                type="button"
                className="nav-item nav-client"
                aria-pressed={active}
                disabled={!clientCounts[c.name]}
                onClick={() => onClient(active ? "all" : c.name)}
              >
                <span className="client-dot" aria-hidden="true" />
                <span className="nav-text">{c.name}</span>
                <Counts c={clientCounts[c.name]} />
              </button>
            );
          })}

          <p className="nav-label">Internal</p>
          {["admin", "hiring"].map((id) => (
            <NavItem key={id} id={id} current={view === id} counts={viewCounts[id]} onView={onView} />
          ))}
        </nav>

        <div className="demo">
          <p className="demo-label" id="demo-label">Demo data · for reviewers</p>
          <div className="switch switch-dark" role="group" aria-labelledby="demo-label">
            {DATASET_BUTTONS.map(([value, label]) => (
              <button key={value} type="button" aria-pressed={dataset === value} onClick={() => onDataset(value)}>{label}</button>
            ))}
          </div>
          {editCount > 0 && (
            <button type="button" className="reset-edits" onClick={onResetEdits}>
              Reset my changes ({editCount})
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
