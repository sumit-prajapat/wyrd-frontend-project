// Filter state and the rules that apply it. Pure functions: the component
// holds the state, these decide what it means.

export const DATASETS = ["real", "empty", "overloaded"];

/**
 * The sidebar's views. The three production stages split the 11 job types
 * so every job sits in exactly one stage; each stage opens the same triage
 * screen limited to its types. Admin and Hiring are internal pages.
 */
export const VIEWS = {
  all: { label: "All work", section: "Production" },
  shoots: {
    label: "Shoots", section: "Production",
    blurb: "Pre-production: scripts, storyboards and shoot prep.",
    types: ["Script", "Storyboard", "Shoot Prep"],
  },
  post: {
    label: "Post", section: "Production",
    blurb: "Edit to finish: cuts, feedback, grade and sound.",
    types: ["Offline Cut", "Online Cut", "Edit Feedback", "Colour Grade", "Sound Mix"],
  },
  deliveries: {
    label: "Deliveries", section: "Production",
    blurb: "What ships: final deliveries and the thumbnails and captions that go with them.",
    types: ["Final Delivery", "Thumbnail", "Caption Copy"],
  },
  admin: { label: "Admin", section: "Internal", title: "Team & workload", page: "team" },
  hiring: { label: "Hiring", section: "Internal", page: "hiring" },
};
export const VIEW_IDS = Object.keys(VIEWS);

/** Jobs in a view: a stage keeps only its types; every other view sees all. */
export function inView(items, view) {
  const types = VIEWS[view]?.types;
  return types ? items.filter((i) => types.includes(i.type)) : items;
}
export const FOCUSES = ["late", "today", "stuck", "risk"];

export const INITIAL = {
  dataset: "real",     // real | empty | overloaded
  view: "all",         // a key of VIEWS
  layout: "list",      // list | week
  focus: null,         // late | today | stuck: set by the headline tiles
  client: "all",
  owner: "all",
  type: "all",
  query: "",
  showDone: false,     // Done starts folded away
  collapsed: [],       // other group ids the person has folded
  expanded: [],        // group ids expanded past the cap
};

/** Filters go back to their starting values; the dataset, view and layout stay. */
export function cleared(state) {
  return { ...INITIAL, dataset: state.dataset, view: state.view, layout: state.layout };
}

export const FOCUS_LABELS = { late: "Late", today: "Due today", stuck: "Waiting on someone", risk: "At risk" };

const FOCUS_TEST = {
  late: (i) => i.isLate,
  today: (i) => i.isToday,
  stuck: (i) => i.isStuck,
  risk: (i) => i.isAtRisk,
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
