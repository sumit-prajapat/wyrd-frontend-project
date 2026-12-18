import { useEffect, useMemo, useRef, useState } from "react";
import { loadData, decorate, multiply, formatLongDate } from "../lib/data.js";
import { useTheme, ThemeSwitch } from "../lib/theme.jsx";
import {
  INITIAL, DATASETS, FOCUSES, VIEWS, VIEW_IDS, inView, cleared, applyBaseFilters, applyFocus,
} from "./filters.js";
import Answers, { summarise, RiskLine } from "./components/Answers.jsx";
import Who from "./components/Who.jsx";
import { Filters, ResultLine } from "./components/Filters.jsx";
import JobList, { groupJobs, isGroupOpen } from "./components/JobList.jsx";
import Detail from "./components/Detail.jsx";
import { NoData, NoMatch, Loading, LoadError } from "./components/Messages.jsx";
import { useShortcuts, ShortcutsHelp } from "./components/Shortcuts.jsx";
import SummaryBar, { useScrolledPast } from "./components/SummaryBar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { Team, Hiring } from "./components/Team.jsx";
import Icon from "./components/Icon.jsx";
import StartHere from "./components/StartHere.jsx";
import Week, { weekColumns } from "./components/Week.jsx";
import Toast from "./components/Toast.jsx";
import { useEdits, applyEdits } from "./edits.js";
import { toCsv, download } from "./csv.js";

// The view lives in the URL: ?view=post&focus=late&client=Kestrel+Motors
// opens exactly that, so any filtered view can be shared or bookmarked.
const URL_KEYS = [["dataset", "state", "real"], ["view", "view", "all"], ["layout", "layout", "list"], ["focus", "focus", null],
  ["client", "client", "all"], ["owner", "owner", "all"], ["type", "type", "all"], ["query", "q", ""]];

function stateFromUrl() {
  const params = new URLSearchParams(location.search);
  const next = { ...INITIAL };
  for (const [key, param] of URL_KEYS) {
    const value = params.get(param);
    if (value !== null) next[key] = value;
  }
  if (!DATASETS.includes(next.dataset)) next.dataset = "real";
  if (!VIEW_IDS.includes(next.view)) next.view = "all";
  if (!FOCUSES.includes(next.focus)) next.focus = null;
  if (next.layout !== "week") next.layout = "list";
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
      .then((d) => setData({ status: "ready", ...d, big: multiply(d.items, 5) }))
      .catch((error) => setData({ status: "error", error }));
  }, []);
  return data;
}

const countOf = (items) => {
  const open = items.filter((i) => i.isOpen);
  return { open: open.length, late: open.filter((i) => i.isLate).length };
};

export default function App() {
  const data = useWorkData();
  const [theme, setTheme] = useTheme();
  const [state, setState] = useState(stateFromUrl);
  const [openId, setOpenId] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const searchRef = useRef(null);
  const answersRef = useRef(null);
  const update = (patch) => setState((s) => ({ ...s, ...patch }));
  const toggleFocus = (id) => setState((s) => ({ ...s, focus: s.focus === id ? null : id, expanded: [] }));

  const ready = data.status === "ready";
  const { edits, change, reset: resetEdits, count: editCount } = useEdits();
  const [toast, setToast] = useState(null);
  // Edits made on this device are applied before decorating, so every
  // count, group and view follows them.
  const sets = useMemo(() => (ready ? {
    real: decorate(applyEdits(data.items, edits, data.today), data.today),
    empty: [],
    overloaded: decorate(applyEdits(data.big, edits, data.today), data.today),
  } : null), [ready, data, edits]);
  const all = ready ? sets[state.dataset] : [];
  const viewDef = VIEWS[state.view];
  const isPage = Boolean(viewDef.page);                 // Admin / Hiring: not the triage list
  const viewItems = useMemo(() => inView(all, state.view), [all, state.view]);
  const viewEmpty = ready && viewItems.length === 0;
  // Re-observe whenever the numbers section is (re)mounted.
  const scrolledPast = useScrolledPast(answersRef, `${ready}-${state.view}-${state.dataset}`);
  const base = useMemo(() => applyBaseFilters(viewItems, state), [viewItems, state]);
  const visible = useMemo(() => applyFocus(base, state), [base, state]);
  const groups = useMemo(() => groupJobs(visible), [visible]);
  const tiles = useMemo(() => summarise(base), [base]);
  // The order jobs appear in on screen, for prev/next in the panel.
  const order = useMemo(() => {
    if (state.layout === "week" && ready) {
      const { late, days } = weekColumns(visible, data.today);
      return [...late, ...days.flatMap((d) => d.items)].map((i) => i.id);
    }
    return groups.flatMap((g) => (isGroupOpen(g.id, state) ? g.items.map((i) => i.id) : []));
  }, [groups, state, visible, ready, data.today]);
  const openItem = openId ? all.find((i) => i.id === openId) ?? null : null;

  // Sidebar counts: open and late per view and per client, for this dataset.
  const viewCounts = useMemo(() => {
    const c = {};
    for (const id of ["all", "shoots", "post", "deliveries"]) c[id] = countOf(inView(all, id));
    return c;
  }, [all]);
  const clientCounts = useMemo(() => {
    const byClient = {};
    for (const item of all) (byClient[item.client] ??= []).push(item);
    return Object.fromEntries(Object.entries(byClient).map(([k, v]) => [k, countOf(v)]));
  }, [all]);

  useEffect(() => writeUrl(state), [state]);
  useEffect(() => { document.title = `${viewDef.title ?? viewDef.label} · Workspace`; }, [viewDef]);

  useShortcuts({
    enabled: ready && !viewEmpty && !isPage,
    onFocus: toggleFocus,
    onClearAll: () => setState(cleared),
    onHelp: () => setHelpOpen(true),
    searchRef,
  });

  function go(patch) {
    setState((s) => ({ ...s, ...patch, expanded: [] }));
    setNavOpen(false);
    window.scrollTo({ top: 0 });
  }
  const setView = (view) => go({ view, focus: null, type: "all" });
  // A client filter only means something on a job list, so from Admin/Hiring it goes to All work.
  const setClient = (client) => go(isPage ? { client, view: "all" } : { client });
  const setDataset = (dataset) => { setState({ ...INITIAL, dataset, view: state.view }); setNavOpen(false); };

  function act(item, action, value) {
    const before = edits[item.id] ?? {};
    const restore = () => change(item.id, { done: before.done, snoozed: before.snoozed, note: before.note });
    if (action === "done") {
      change(item.id, { done: value });
      setToast({ id: Date.now(), text: value ? `Marked done: ${item.title}` : `Reopened: ${item.title}`, undo: restore });
    } else if (action === "snooze") {
      change(item.id, { snoozed: value });
      setToast({ id: Date.now(), text: value ? "Snoozed to tomorrow" : "Back on its original date", undo: restore });
    } else if (action === "note") {
      change(item.id, { note: value });
    }
  }

  function exportCsv() {
    const rows = groups.flatMap((g) => g.items);
    const name = ["all-work", state.view !== "all" && state.view, state.focus, data.today, state.dataset !== "real" && state.dataset]
      .filter(Boolean).join("-");
    download(`${name}.csv`, toCsv(rows, data.names));
    setToast({ id: Date.now(), text: `Exported ${rows.length} jobs to ${name}.csv` });
  }

  function clear(key) {
    if (key === "all") setState(cleared);
    else update({ [key]: key === "focus" ? null : key === "query" ? "" : "all" });
  }

  const clientCount = new Set(viewItems.map((i) => i.client)).size;

  let body;
  if (data.status === "loading") body = <Loading />;
  else if (data.status === "error") body = <LoadError error={data.error} />;
  else if (state.view === "admin") body = <Team items={all} people={data.people} onOpenPerson={(owner) => go({ view: "all", owner, focus: null, client: "all" })} />;
  else if (state.view === "hiring") body = <Hiring onTeam={() => setView("admin")} />;
  else if (viewEmpty) body = <NoData />;
  else if (!visible.length) body = <NoMatch state={state} onClearAll={() => setState(cleared)} />;
  else if (state.layout === "week") body = <Week key="week" items={visible} today={data.today} names={data.names} onOpen={setOpenId} onShowLater={() => update({ layout: "list" })} />;
  else body = <JobList key="list" groups={groups} names={data.names} state={state} onChange={update} onOpen={setOpenId} />;

  let note = "";
  if (isPage) note = viewDef.page === "team" ? "who is carrying what" : "internal";
  else if (viewItems.length) note = `${viewItems.length} jobs across ${clientCount} ${clientCount === 1 ? "client" : "clients"}`;
  else note = "No jobs yet";

  return (
    <>
      <Sidebar
        view={state.view}
        client={state.client}
        viewCounts={viewCounts}
        clientCounts={clientCounts}
        clients={ready ? data.clients : []}
        onView={setView}
        onClient={setClient}
        dataset={state.dataset}
        onDataset={setDataset}
        open={navOpen}
        onClose={() => setNavOpen(false)}
        editCount={editCount}
        onResetEdits={() => { resetEdits(); setToast({ id: Date.now(), text: "Your changes on this device were cleared" }); }}
      />

      <main className={`main${scrolledPast && !viewEmpty && !isPage ? " bar-on" : ""}`}>
        <div className="mobile-bar">
          <button type="button" className="menu-button" aria-label="Open menu" onClick={() => setNavOpen(true)}>
            <Icon name="menu" />
          </button>
          <a className="brand" href="./">All work<span>redesign</span></a>
        </div>

        <div className="topbar">
          <header className="page-head">
            <p className="eyebrow">{viewDef.section}</p>
            <h1>
              {viewDef.title ?? viewDef.label}
              {state.client !== "all" && !isPage && <em className="h1-client">{state.client}</em>}
            </h1>
            {viewDef.blurb && <p className="blurb">{viewDef.blurb}</p>}
            {ready && (
              <p className="subtitle">
                <time className="today" dateTime={data.today}>{formatLongDate(data.today)}</time>
                <span className="sep">·</span>
                <span>{note}</span>
              </p>
            )}
          </header>
          <div className="controls">
            {!isPage && (
              <button type="button" className="kbd-hint" onClick={() => setHelpOpen(true)}>
                Shortcuts <kbd>?</kbd>
              </button>
            )}
            <ThemeSwitch choice={theme} onChange={setTheme} />
          </div>
        </div>

        {ready && !isPage && (
          <Answers tiles={tiles} focus={viewEmpty ? null : state.focus} disabled={viewEmpty}
                   onFocus={toggleFocus} sectionRef={answersRef} />
        )}
        {ready && !isPage && !viewEmpty && (
          <>
            <StartHere items={visible} names={data.names} onOpen={setOpenId} />
            <RiskLine items={base} active={state.focus === "risk"} onToggle={() => toggleFocus("risk")} />
            <SummaryBar tiles={tiles} focus={state.focus} onFocus={toggleFocus}
                        shown={visible.length} total={viewItems.length} visible={scrolledPast} />
            <Who items={base} people={data.people} owner={state.owner} onOwner={(owner) => update({ owner, expanded: [] })} />
            <Filters items={viewItems} people={data.people} state={state} onChange={update} searchRef={searchRef} />
            <div className="list-bar">
              <ResultLine shown={visible.length} total={viewItems.length} state={state} names={data.names} onClear={clear} />
              <div className="list-tools">
                <button type="button" className="export" onClick={exportCsv} disabled={!visible.length}
                        title="Download the jobs in this view as a spreadsheet">
                  Export CSV
                </button>
                <div className="switch" role="group" aria-label="Layout">
                  {[["list", "List"], ["week", "Week"]].map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={state.layout === value} onClick={() => update({ layout: value })}>{label}</button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {body}
      </main>

      <Detail item={openItem} names={ready ? data.names : new Map()} order={order}
              edit={openItem ? edits[openItem.id] : undefined} onAct={act}
              onOpen={setOpenId} onClose={() => setOpenId(null)} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
}
