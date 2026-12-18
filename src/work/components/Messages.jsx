// Empty, no-match, loading and error states. "No data at all" and "your
// filters hide everything" are different problems, so they say different things.

export function NoData() {
  return (
    <div className="empty">
      <h2>No work yet</h2>
      <p>When jobs are added for any client, the late ones, the ones due today and the ones waiting on someone will show up here first.</p>
    </div>
  );
}

const FOCUS_MESSAGES = {
  late: ["Nothing is late", "Every open job is on or ahead of its due date."],
  today: ["Nothing lands today", "No open job is due today."],
  stuck: ["Nothing is held up", "No job is blocked or waiting on a client."],
  risk: ["Nothing is at risk", "Everything due in the next two days has been started."],
};
const FOCUS_WORDS = { late: "late", today: "due today", stuck: "blocked or with the client", risk: "at risk" };

export function NoMatch({ state, onClearAll }) {
  const onlyFocus = state.focus && !state.query.trim() &&
    state.client === "all" && state.owner === "all" && state.type === "all";
  const [title, body] = onlyFocus
    ? FOCUS_MESSAGES[state.focus]
    : state.focus
      ? [`${FOCUS_MESSAGES[state.focus][0]} here`, `Nothing in this filtered view is ${FOCUS_WORDS[state.focus]}. Remove a filter to look wider.`]
      : ["No jobs match", "Nothing fits all of these filters together. Remove one, or clear them all."];
  return (
    <div className="empty" data-tone={onlyFocus ? "good" : undefined}>
      <h2>{title}</h2>
      <p>{body}</p>
      <button type="button" className="button" onClick={onClearAll}>Show all work</button>
    </div>
  );
}

export function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading jobs">
      <div className="skeleton" /><div className="skeleton" /><div className="skeleton" />
    </div>
  );
}

export function LoadError({ error }) {
  return (
    <div className="empty">
      <h2>Couldn't load the work list</h2>
      <p>{error.message}. Check your connection and try again.</p>
      <button type="button" className="button" onClick={() => location.reload()}>Try again</button>
    </div>
  );
}
