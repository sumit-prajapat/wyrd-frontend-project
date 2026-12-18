import { useEffect, useMemo, useRef, useState } from "react";
import { loadData, decorate, multiply, formatLongDate } from "../lib/data.js";
import { useTheme, ThemeSwitch } from "../lib/theme.jsx";
import {
  INITIAL, DATASETS, FOCUSES, cleared, applyBaseFilters, applyFocus,
} from "./filters.js";
import Answers, { summarise } from "./components/Answers.jsx";
import Who from "./components/Who.jsx";
import { Filters, ResultLine } from "./components/Filters.jsx";
import JobList, { groupJobs } from "./components/JobList.jsx";
import Detail from "./components/Detail.jsx";
import { NoData, NoMatch, Loading, LoadError } from "./components/Messages.jsx";
import { useShortcuts, ShortcutsHelp } from "./components/Shortcuts.jsx";
import SummaryBar, { useScrolledPast } from "./components/SummaryBar.jsx";

// The view lives in the URL: ?state=overloaded&focus=late&client=Kestrel+Motors
// opens exactly that, so any filtered view can be shared or bookmarked.
const URL_KEYS = [["dataset", "state", "real"], ["focus", "focus", null], ["client", "client", "all"],
  ["owner", "owner", "all"], ["type", "type", "all"], ["query", "q", ""]];

function stateFromUrl() {
  const params = new URLSearchParams(location.search);
  const next = { ...INITIAL };
  for (const [key, param] of URL_KEYS) {
    const value = params.get(param);
    if (value !== null) next[key] = value;
  }
  if (!DATASETS.includes(next.dataset)) next.dataset = "real";
  if (!FOCUSES.includes(next.focus)) next.focus = null;
  return next;
}

function writeUrl(state) {
  const url = new URL(location.href);
  for (const [key, param, empty] of URL_KEYS) {
    const value = key === "query" ? state.query.trim() : state[key];
    if (value === empty || value === null || value === "") url.searchParams.delete(param);
    else url.searchParams.set(param, value);
  }
  if (url.href !== location.href) history.replaceState(null, "", url);
}

function useWorkData() {
  const [data, setData] = useState({ status: "loading" });
  useEffect(() => {
    loadData()
      .then((d) => setData({
        status: "ready",
        ...d,
        sets: {
          real: decorate(d.items, d.today),
          empty: [],
          overloaded: decorate(multiply(d.items, 5), d.today),
        },
      }))
      .catch((error) => setData({ status: "error", error }));
  }, []);
  return data;
}

function Sidebar({ clients, active, onClient, enabled }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="./" title="Back to the overview">Workspace</a>
      <nav>
        <p className="nav-label">Production</p>
        <a className="nav-link is-active" href="#" aria-current="page">All work</a>
        <a className="nav-link" href="#">Shoots</a>
        <a className="nav-link" href="#">Post</a>
        <a className="nav-link" href="#">Deliveries</a>
        <p className="nav-label">Clients</p>
        {clients.map((c) => (
          <a
            key={c.name}
            href="#"
            className={`nav-link${active === c.name ? " is-active-client" : ""}`}
            aria-current={active === c.name ? "true" : undefined}
            onClick={(e) => { e.preventDefault(); if (enabled) onClient(active === c.name ? "all" : c.name); }}
          >
            {c.name}
          </a>
        ))}
        <p className="nav-label">Internal</p>
        <a className="nav-link" href="#">Admin</a>
        <a className="nav-link" href="#">Hiring</a>
      </nav>
    </aside>
  );
}

const DATASET_BUTTONS = [["real", "Real · 50"], ["empty", "Empty"], ["overloaded", "5× · 250"]];

function DemoSwitch({ dataset, onDataset }) {
  return (
    <aside className="demo" aria-labelledby="demo-label">
      <p className="demo-label" id="demo-label">Demo data · for reviewers</p>
      <div className="switch" role="group" aria-labelledby="demo-label">
        {DATASET_BUTTONS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={dataset === value} onClick={() => onDataset(value)}>{label}</button>
        ))}
      </div>
    </aside>
  );
}

export default function App() {
  const data = useWorkData();
  const [theme, setTheme] = useTheme();
  const [state, setState] = useState(stateFromUrl);
  const [openId, setOpenId] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const searchRef = useRef(null);
  const answersRef = useRef(null);
  const update = (patch) => setState((s) => ({ ...s, ...patch }));
  const toggleFocus = (id) => setState((s) => ({ ...s, focus: s.focus === id ? null : id, expanded: [] }));

  const ready = data.status === "ready";
  const scrolledPast = useScrolledPast(answersRef, ready);
  const all = ready ? data.sets[state.dataset] : [];
  const base = useMemo(() => applyBaseFilters(all, state), [all, state]);
  const visible = useMemo(() => applyFocus(base, state), [base, state]);
  const groups = useMemo(() => groupJobs(visible), [visible]);
  const tiles = useMemo(() => summarise(base), [base]);
  // The order the list shows jobs in (folded Done excluded), for prev/next in the panel.
  const order = useMemo(
    () => groups.flatMap((g) => (g.id === "done" && !state.showDone ? [] : g.items.map((i) => i.id))),
    [groups, state.showDone],
  );
  const openItem = openId ? all.find((i) => i.id === openId) ?? null : null;

  useEffect(() => writeUrl(state), [state]);

  function setDataset(dataset) {
    setState({ ...INITIAL, dataset });
  }

  function clear(key) {
    if (key === "all") setState(cleared);
    else update({ [key]: key === "focus" ? null : key === "query" ? "" : "all" });
  }

  useShortcuts({
    enabled: ready && all.length > 0,
    onFocus: toggleFocus,
    onClearAll: () => setState(cleared),
    onHelp: () => setHelpOpen(true),
    searchRef,
  });

  const clientCount = new Set(all.map((i) => i.client)).size;
  const isEmpty = ready && all.length === 0;

  let list;
  if (data.status === "loading") list = <Loading />;
  else if (data.status === "error") list = <LoadError error={data.error} />;
  else if (isEmpty) list = <NoData />;
  else if (!visible.length) list = <NoMatch state={state} onClearAll={() => setState(cleared)} />;
  else list = <JobList groups={groups} names={data.names} state={state} onChange={update} onOpen={setOpenId} />;

  return (
    <>
      <Sidebar clients={ready ? data.clients : []} active={state.client} enabled={all.length > 0}
               onClient={(client) => update({ client, expanded: [] })} />

      <main className={`main${scrolledPast && !isEmpty ? " bar-on" : ""}`}>
        <div className="topbar">
          <header className="page-head">
            <p className="eyebrow">Production</p>
            <h1>All work</h1>
            {ready && (
              <p className="subtitle">
                <time className="today" dateTime={data.today}>{formatLongDate(data.today)}</time>
                <span className="sep">·</span>
                {all.length ? `${all.length} jobs across ${clientCount} clients` : "No jobs yet"}
              </p>
            )}
          </header>
          <div className="controls">
            <button type="button" className="kbd-hint" onClick={() => setHelpOpen(true)}>
              Shortcuts <kbd>?</kbd>
            </button>
            <ThemeSwitch choice={theme} onChange={setTheme} />
          </div>
        </div>

        {ready && (
          <>
            <Answers tiles={tiles} focus={state.focus} disabled={isEmpty}
                     onFocus={toggleFocus} sectionRef={answersRef} />
            {!isEmpty && (
              <SummaryBar tiles={tiles} focus={state.focus} onFocus={toggleFocus}
                          shown={visible.length} total={all.length} visible={scrolledPast} />
            )}
            <Who items={base} people={data.people} owner={state.owner} onOwner={(owner) => update({ owner, expanded: [] })} />
            {!isEmpty && (
              <>
                <Filters items={all} people={data.people} state={state} onChange={update} searchRef={searchRef} />
                <ResultLine shown={visible.length} total={all.length} state={state} names={data.names} onClear={clear} />
              </>
            )}
          </>
        )}

        {list}
      </main>

      <Detail item={openItem} names={ready ? data.names : new Map()} order={order}
              onOpen={setOpenId} onClose={() => setOpenId(null)} />
      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
      <DemoSwitch dataset={state.dataset} onDataset={setDataset} />
    </>
  );
}
