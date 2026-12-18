// Filter state and the rules that apply it. Pure functions: the component
// holds the state, these decide what it means.

export const DATASETS = ["real", "empty", "overloaded"];
export const FOCUSES = ["late", "today", "stuck"];

export const INITIAL = {
  dataset: "real",     // real | empty | overloaded
  focus: null,         // late | today | stuck: set by the headline tiles
  client: "all",
  owner: "all",
  type: "all",
  query: "",
  showDone: false,     // Done starts folded away
  collapsed: [],       // other group ids the person has folded
  expanded: [],        // group ids expanded past the cap
};

/** Everything except the dataset goes back to its starting value. */
export function cleared(state) {
  return { ...INITIAL, dataset: state.dataset };
}

export const FOCUS_LABELS = { late: "Late", today: "Due today", stuck: "Waiting on someone" };

const FOCUS_TEST = {
  late: (i) => i.isLate,
  today: (i) => i.isToday,
  stuck: (i) => i.isStuck,
};

/** Filters that are *not* the headline tiles. The tile counts come from this
 *  set, so clicking "Late" never zeroes the other two numbers. */
export function applyBaseFilters(items, state) {
  const query = state.query.trim().toLowerCase();
  return items.filter((item) => {
    if (state.client !== "all" && item.client !== state.client) return false;
    if (state.type !== "all" && item.type !== state.type) return false;
    if (state.owner !== "all" && !item.owners.includes(state.owner)) return false;
    if (!query) return true;
    return (
      item.title.toLowerCase().includes(query) ||
      item.id.toLowerCase().includes(query) ||
      item.brand.toLowerCase().includes(query) ||
      item.client.toLowerCase().includes(query)
    );
  });
}

export function applyFocus(items, state) {
  return state.focus ? items.filter(FOCUS_TEST[state.focus]) : items;
}

export function hasFilters(state) {
  return Boolean(
    state.focus || state.query.trim() ||
    state.client !== "all" || state.owner !== "all" || state.type !== "all",
  );
}
