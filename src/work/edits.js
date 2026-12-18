// Changes made on this device: mark done, snooze to tomorrow, a note.
// The data files are read-only, so edits are an overlay kept in
// localStorage and applied to the raw jobs *before* they are decorated.
// That way every count, group, the week view and Start here simply follow.
import { useCallback, useEffect, useState } from "react";
import { addDays } from "../lib/data.js";

const KEY = "allwork.edits.v1";

/** Apply the overlay to raw jobs. Pure. */
export function applyEdits(items, edits, today) {
  if (!edits || !Object.keys(edits).length) return items;
  return items.map((item) => {
    const e = edits[item.id];
    if (!e) return item;
    const next = { ...item, edited: true, originalDue: item.due, originalStatus: item.status };
    if (e.done) next.status = "done";
    if (e.snoozed) next.due = addDays(today, 1);
    if (e.note) next.note = e.note;
    return next;
  });
}

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}

export function useEdits() {
  const [edits, setEdits] = useState(read);

  useEffect(() => {
    try {
      if (Object.keys(edits).length) localStorage.setItem(KEY, JSON.stringify(edits));
      else localStorage.removeItem(KEY);
    } catch { /* storage blocked: edits last until the tab closes */ }
  }, [edits]);

  /** Merge a change into one job's edits; empty values remove themselves. */
  const change = useCallback((id, patch) => {
    setEdits((all) => {
      const merged = { ...all[id], ...patch };
      for (const k of Object.keys(merged)) if (!merged[k]) delete merged[k];
      const next = { ...all };
      if (Object.keys(merged).length) next[id] = merged;
      else delete next[id];
      return next;
    });
  }, []);

  const reset = useCallback(() => setEdits({}), []);
  return { edits, change, reset, count: Object.keys(edits).length };
}
