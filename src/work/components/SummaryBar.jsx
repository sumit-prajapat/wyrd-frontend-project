import { useEffect, useState } from "react";

const SHORT = { late: "late", today: "today", stuck: "waiting", risk: "at risk" };

/** True once the element has scrolled up and out of view. `ready` re-runs
 *  the observer once the element exists (it renders after the data loads). */
export function useScrolledPast(ref, ready) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, ready]);
  return past;
}

/**
 * The three numbers, small, pinned to the top once the big ones scroll away.
 * In the 5x state you're often deep in the list; this keeps the answers
 * (and the way to switch between them) one click away.
 */
export default function SummaryBar({ tiles, focus, onFocus, shown, total, visible }) {
  return (
    <div className={`summary-bar${visible ? " is-shown" : ""}`} aria-hidden={!visible}>
      {tiles.map((t) => (
        <button
          key={t.id}
          type="button"
          className="summary-pill"
          data-tone={t.id}
          aria-pressed={focus === t.id}
          tabIndex={visible ? 0 : -1}
          onClick={() => onFocus(t.id)}
        >
          <b>{t.count}</b> {SHORT[t.id]}
        </button>
      ))}
      <span className="summary-count">{shown === total ? `${total} jobs` : `${shown} of ${total}`}</span>
      <button
        type="button"
        className="summary-top"
        tabIndex={visible ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        Top <span aria-hidden="true">↑</span>
      </button>
    </div>
  );
}
