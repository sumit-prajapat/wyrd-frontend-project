// Export the current view as CSV: exactly the jobs the filters show, in the
// order the list shows them, with the worked-out fields (days late, group)
// a spreadsheet can't derive by itself.
import { BUCKETS } from "../lib/data.js";

const GROUP = Object.fromEntries(BUCKETS.map((b) => [b.id, b.label]));

const COLUMNS = [
  ["ID", (i) => i.id],
  ["Title", (i) => i.title],
  ["Client", (i) => i.client],
  ["Brand", (i) => i.brand],
  ["Type", (i) => i.type],
  ["Status", (i) => i.statusLabel],
  ["Priority", (i) => i.priority],
  ["Due", (i) => i.due],
  ["Due (plain)", (i) => i.dueLabel],
  ["Days from today", (i) => i.days],
  ["Group", (i) => GROUP[i.bucket]],
  ["At risk", (i) => (i.isAtRisk ? "yes" : "")],
  ["Owners", (i, names) => i.owners.map((o) => names.get(o)?.name ?? o).join("; ")],
  ["Note (this device)", (i) => i.note ?? ""],
];

/** RFC 4180: quote a cell when it holds a comma, quote or newline; double the quotes. */
export function cell(value) {
  const s = String(value ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(items, names) {
  const head = COLUMNS.map(([h]) => cell(h)).join(",");
  const rows = items.map((i) => COLUMNS.map(([, get]) => cell(get(i, names))).join(","));
  return [head, ...rows].join("\r\n");
}

/** Hand the file to the browser. The BOM makes Excel read it as UTF-8. */
export function download(filename, text) {
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
