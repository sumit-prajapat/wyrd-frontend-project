import { useEffect, useRef, useState } from "react";
import { loadData, decorate } from "../lib/data.js";
import { useTheme, ThemeSwitch } from "../lib/theme.jsx";
import beforeShot from "../../docs/starting-screen.png";
import afterLight from "../../docs/after-laptop-light.png";
import afterDark from "../../docs/after-laptop-dark.png";

// Repo links. The React build and the plain HTML/CSS/JS build are two takes
// on the same brief; each page points to the other.
export const REPO_URL = "https://github.com/sumit-prajapat/wyrd-frontend-project";
export const PLAIN_URL = "https://github.com/sumit-prajapat/automation-gif-frontend-assignment";

// Shown until the data arrives, and kept if it can't be loaded.
const FALLBACK = { late: 10, today: 5, stuck: 12, jobs: 50, clients: 5 };

/** The overview's numbers, computed with the same rules as the workspace. */
function useCounts() {
  const [counts, setCounts] = useState(FALLBACK);
  useEffect(() => {
    let live = true;
    loadData()
      .then(({ today, items }) => {
        const all = decorate(items, today);
        if (!live) return;
        setCounts({
          late: all.filter((i) => i.isLate).length,
          today: all.filter((i) => i.isToday).length,
          stuck: all.filter((i) => i.isStuck).length,
          jobs: all.length,
          clients: new Set(all.map((i) => i.client)).size,
        });
      })
      .catch(() => { /* keep the fallback numbers */ });
    return () => { live = false; };
  }, []);
  return counts;
}

/** Fades a section in the first time it scrolls into view. */
function Reveal({ as: Tag = "section", className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!("IntersectionObserver" in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`${className} reveal${shown ? " is-in" : ""}`} {...rest}>
      {children}
    </Tag>
  );
}

function Cta() {
  return (
    <a className="cta" href="work.html">
      Explore the workspace
      <span className="cta-arrow" aria-hidden="true">→</span>
    </a>
  );
}

function Ticker({ n }) {
  const parts = [
    `${n.late} late`, `${n.today} due today`, `${n.stuck} waiting on someone`,
    `${n.jobs} jobs`, `${n.clients} clients`, "3 questions", "under 5 seconds",
  ];
  // Two copies side by side; the animation slides by exactly one copy.
  const run = (copy) => parts.flatMap((p, i) => [
    <span key={`${copy}-t${i}`}>{p}</span>,
    <span key={`${copy}-d${i}`} className="tick-dot">✦</span>,
  ]);
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">{run("a")}{run("b")}</div>
    </div>
  );
}

const QUESTIONS = [
  { tone: "late", label: "Late", text: "What's already late, and how late is it?" },
  { tone: "today", label: "Due today", text: "What has to go out today?" },
  { tone: "stuck", label: "Waiting on someone", text: "What's stuck with someone else, and who's holding it?" },
];

const DECISIONS = [
  ["Removed", [
    "The 9-column table, which gave every field equal weight.",
    "\u201CNormal\u201D priority on 24 rows. No tag now means normal.",
    "Raw dates as the label. \u201C3 days late\u201D beats \u201CNov 17\u201D.",
  ]],
  ["Grouped", [
    "Jobs by urgency: Late → Today → Waiting → Next 7 days → Later.",
    "Client, brand, type and ID on one quiet line under the title.",
    "Open work per person, with how much of it is late.",
  ]],
  ["Moved", [
    "Three headline numbers to the top. Each one is a filter.",
    "Done work folded away, one click to open.",
    "Full details behind a click on any job.",
  ]],
];

const STATES = [
  ["0", "work.html?state=empty", "Empty: nothing to filter, and the page says so"],
  ["50", "work.html", "Real: the data in the repo"],
  ["250", "work.html?state=overloaded", "Overloaded: long groups fold, headings stay pinned"],
];

export default function Landing() {
  const [theme, setTheme] = useTheme();
  const n = useCounts();

  return (
    <>
      <header className="top">
        <a className="mark" href="./">All work<span>redesign</span></a>
        <div className="top-right">
          <ThemeSwitch choice={theme} onChange={setTheme} />
          <a className="pill ghost" href={REPO_URL}>GitHub</a>
        </div>
      </header>

      <main>
        <section className="hero">
          <p className="badge">
            <span className="badge-num">5s</span>
            <span className="dot" aria-hidden="true" />
            Frontend intern assignment · Wyrd Media Labs
          </p>
          <h1>
            <span className="line">{n.jobs} jobs. <span className="outline">{n.clients} clients.</span></span>
            <em className="line accent">What do I do first?</em>
          </h1>
          <p className="lede">
            The old <strong>All work</strong> screen gave every job the same weight, so late and
            blocked work got lost among the rest. This redesign opens on what's late, then what
            lands today, then who's waiting on whom. Each one can be answered <em>in under five seconds</em>.
          </p>
          <div className="cta-wrap">
            <Cta />
            <a className="text-link" href={`${REPO_URL}#the-note`}>Read the design note</a>
          </div>
        </section>

        <Ticker n={n} />

        <Reveal className="section" aria-labelledby="q-title">
          <p className="eyebrow">01 / The brief</p>
          <h2 id="q-title">Three questions at <em className="accent">10 am.</em></h2>
          <p className="section-lede">Each headline number in the workspace answers one of them, and opens the jobs behind it.</p>
          <div className="questions">
            {QUESTIONS.map((q) => (
              <a key={q.tone} className="question" data-tone={q.tone} href={`work.html?focus=${q.tone}`}>
                <span className="q-num">{n[q.tone]}</span>
                <span className="q-label">{q.label}</span>
                <span className="q-text">{q.text}</span>
                <span className="q-go">See them <span aria-hidden="true">→</span></span>
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal className="section" aria-labelledby="ba-title">
          <p className="eyebrow">02 / The change</p>
          <h2 id="ba-title">Same data. <span className="outline">Different</span> <em className="accent">hierarchy.</em></h2>
          <div className="compare">
            <figure>
              <div className="shot"><img src={beforeShot} alt="The starting screen: a flat table of 50 jobs, every row with the same weight." loading="lazy" /></div>
              <figcaption><span className="tag">Before</span> A flat table. Every job looks the same.</figcaption>
            </figure>
            <figure>
              <div className="shot">
                <img className="only-light" src={afterLight} alt="The redesign: three headline numbers, then jobs grouped as Late, Due today and Waiting on someone." loading="lazy" />
                <img className="only-dark" src={afterDark} alt="" loading="lazy" />
              </div>
              <figcaption><span className="tag tag-hot">After</span> Opens on what's late, grouped in the order you'd work it.</figcaption>
            </figure>
          </div>
        </Reveal>

        <Reveal className="section" aria-labelledby="wc-title">
          <p className="eyebrow">03 / The decisions</p>
          <h2 id="wc-title">Removed. Grouped. <em className="accent">Moved.</em></h2>
          <div className="decisions">
            {DECISIONS.map(([title, points]) => (
              <article key={title}>
                <h3>{title}</h3>
                <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal className="section" aria-labelledby="st-title">
          <p className="eyebrow">04 / The stress test</p>
          <h2 id="st-title">Holds up at <span className="outline">0</span>, 50 and <em className="accent">250.</em></h2>
          <div className="states">
            {STATES.map(([num, href, text]) => (
              <a key={num} className="state" href={href}><span className="state-n">{num}</span><span>{text}</span></a>
            ))}
          </div>
        </Reveal>

        <Reveal className="closing">
          <h2>{n.late} jobs are late.<br /><em className="accent">Start there.</em></h2>
          <Cta />
        </Reveal>
      </main>

      <footer className="foot">
        <p>Made by Sumit Kumar for the Wyrd Media Labs frontend intern assignment. Not an official Wyrd Media Labs page.</p>
        <p>
          Built with React + Vite · also in <a href={PLAIN_URL}>plain HTML, CSS and JS</a> · All names, clients and brands are made up.
        </p>
      </footer>
    </>
  );
}
