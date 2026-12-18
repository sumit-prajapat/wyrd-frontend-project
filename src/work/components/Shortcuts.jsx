import { useEffect, useRef } from "react";

export const SHORTCUTS = [
  [["/"], "Search"],
  [["1"], "Late"],
  [["2"], "Due today"],
  [["3"], "Waiting on someone"],
  [["4"], "At risk"],
  [["j", "k"], "Next / previous job"],
  [["Enter"], "Open the job"],
  [["←", "→"], "Previous / next job, in the panel"],
  [["Esc"], "Clear filters, or close a panel"],
  [["?"], "Show this list"],
];

const isTyping = (el) => el && (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA" || el.isContentEditable);

/** Move keyboard focus to the next or previous job row, keeping it in view. */
function stepJob(direction) {
  const rows = [...document.querySelectorAll(".job-open")];
  if (!rows.length) return;
  const at = rows.indexOf(document.activeElement);
  const next = at === -1 ? (direction > 0 ? 0 : rows.length - 1) : Math.min(rows.length - 1, Math.max(0, at + direction));
  rows[next].focus({ preventScroll: true });
  rows[next].closest(".job").scrollIntoView({ block: "nearest" });
}

/**
 * Page-wide keys. They stay out of the way while you type in a field, and
 * while a dialog is open (the dialog owns Esc there).
 */
export function useShortcuts({ enabled, onFocus, onClearAll, onHelp, searchRef }) {
  const handlers = useRef();
  handlers.current = { onFocus, onClearAll, onHelp, searchRef };

  useEffect(() => {
    if (!enabled) return undefined;
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector("dialog[open]")) return;
      const h = handlers.current;
      switch (e.key) {
        case "/": e.preventDefault(); h.searchRef.current?.focus(); break;
        case "1": h.onFocus("late"); break;
        case "2": h.onFocus("today"); break;
        case "3": h.onFocus("stuck"); break;
        case "4": h.onFocus("risk"); break;
        case "j": case "ArrowDown":
          if (e.key === "ArrowDown" && !document.activeElement?.classList.contains("job-open")) return;
          e.preventDefault(); stepJob(1); break;
        case "k": case "ArrowUp":
          if (e.key === "ArrowUp" && !document.activeElement?.classList.contains("job-open")) return;
          e.preventDefault(); stepJob(-1); break;
        case "Escape": h.onClearAll(); break;
        case "?": h.onHelp(); break;
        default:
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [enabled]);
}

export function ShortcutsHelp({ open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="help"
      aria-labelledby="help-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      <div className="drawer-head">
        <h2 id="help-title">Keyboard shortcuts</h2>
        <button type="button" className="drawer-close" aria-label="Close" onClick={() => ref.current.close()}>×</button>
      </div>
      <dl className="help-list">
        {SHORTCUTS.map(([keys, label]) => (
          <div key={label}>
            <dt>{keys.map((k, i) => <span key={k}>{i > 0 && " "}<kbd>{k}</kbd></span>)}</dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
    </dialog>
  );
}
