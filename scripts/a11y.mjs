// Accessibility audit: runs axe-core (WCAG 2.2 A/AA + best practice) on every
// page, sidebar view and data state, in light and dark, at laptop and phone
// widths, with the detail and help dialogs open. Needs a running server:
//
//   npm run dev            (in one terminal)
//   npm run a11y           (in another; or: node scripts/a11y.mjs <base-url>)
//
// Uses your installed Chrome in headless mode. Set CHROME to its path if it is
// not in the usual place. Exits 1 if anything fails, so it can gate CI.
import { spawn } from "node:child_process";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

const BASE = process.argv[2] || "http://localhost:5173";
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const CHROME = process.env.CHROME || {
  win32: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
}[process.platform] || "google-chrome";
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "axe-"))}`, "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); }
  catch { await sleep(200); }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
};
await send("Page.enable");

const W = "/work.html";
const cases = [
  ["landing", "/index.html"],
  ["all", W],
  ["shoots", W + "?view=shoots"],
  ["post", W + "?view=post"],
  ["deliveries", W + "?view=deliveries"],
  ["team", W + "?view=admin"],
  ["hiring", W + "?view=hiring"],
  ["late focus", W + "?focus=late"],
  ["risk focus", W + "?focus=risk"],
  ["week", W + "?layout=week"],
  ["no matches", W + "?q=zzzzzz"],
  ["empty", W + "?state=empty"],
  ["overloaded", W + "?state=overloaded"],
  ["detail open", W, "document.querySelector('.job-open').click()"],
  ["help open", W, "document.dispatchEvent(new KeyboardEvent('keydown',{key:'?',bubbles:true}))"],
  ["phone list", W, "", 390],
  ["phone nav open", W, "document.querySelector('[aria-controls], .nav-toggle, .menu')?.click()", 390],
  ["phone landing", "/index.html", "", 390],
];

const seen = new Map(); let total = 0;
for (const scheme of ["light", "dark"]) {
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
  // The site opens in light whatever the system says, so pick the theme the
  // way a visitor would: it is stored and applies to every page after.
  await send("Page.navigate", { url: BASE + "/index.html" });
  await sleep(800);
  await evaluate(`localStorage.setItem("allwork.theme", "${scheme}"); 1`);
  for (const [name, path, setup = "", width = 1280] of cases) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
    await send("Page.navigate", { url: BASE + path });
    await sleep(1800);
    if (setup) { await evaluate(setup); await sleep(700); }
    // Let count-up and entrance motion settle so contrast is read on final colours.
    await evaluate("document.getAnimations().forEach(a=>{try{a.finish()}catch{}}); 1");
    await sleep(1400);
    if (!(await evaluate("typeof axe"))?.includes("object")) await evaluate(AXE + ";1");
    const res = await evaluate(`axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.slice(0,4).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').split('\\n').slice(1,2).join(''))})))`);
    const label = `${scheme.padEnd(5)} ${name}`;
    console.log(`${label.padEnd(28)} ${res.length ? res.map((v) => `${v.id}(${v.impact})`).join(", ") : "clean"}`);
    for (const v of res) {
      total++;
      const k = v.id; if (!seen.has(k)) seen.set(k, { ...v, where: [] });
      seen.get(k).where.push(label);
      for (const n of v.nodes) if (!seen.get(k).nodes.includes(n)) seen.get(k).nodes.push(n);
    }
  }
}
console.log("\n=== distinct violations:", seen.size, "/ total", total);
for (const v of seen.values()) {
  console.log(`\n[${v.impact}] ${v.id} — ${v.help}\n  in: ${v.where.slice(0, 6).join(" | ")}${v.where.length > 6 ? " …" : ""}`);
  for (const n of v.nodes.slice(0, 6)) console.log("   - " + n);
}
ws.close(); chrome.kill(); process.exit(total ? 1 : 0);
