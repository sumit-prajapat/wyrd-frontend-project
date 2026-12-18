# All work: "What do I do first?" (React version)

A redesign of the **All work** screen of a production studio's work tracker: 50 jobs, 5 clients.
Before, every job had the same visual weight, so late and blocked work was easy to miss. Now the screen opens on what's late.

This is the **React + Vite** build. The same design also exists in plain HTML, CSS and JavaScript:
[sumit-prajapat/automation-gif-frontend-assignment](https://github.com/sumit-prajapat/automation-gif-frontend-assignment), live at [wyrd-jobs-plain.netlify.app](https://wyrd-jobs-plain.netlify.app/).
This version ports it to React and adds the workspace improvements listed under [What the React version adds](#what-the-react-version-adds).

**Live:** [wyrd-jobs-mgmt.netlify.app](https://wyrd-jobs-mgmt.netlify.app/) · workspace: [/work.html](https://wyrd-jobs-mgmt.netlify.app/work.html)

| Laptop | Phone |
| --- | --- |
| ![Laptop, light theme](docs/after-laptop-light.png) | ![Phone](docs/after-phone.png) |

| Dark theme | Click a job for the detail panel |
| --- | --- |
| ![Laptop, dark theme](docs/after-laptop-dark.png) | ![Detail panel](docs/after-detail.png) |

| Week view | Admin: team & workload |
| --- | --- |
| ![Week view](docs/after-week.png) | ![Admin page](docs/after-admin.png) |

Starting point for comparison: [docs/starting-screen.png](docs/starting-screen.png)

The site opens on a one-page overview (`/`) with the three questions, before and after, and the key decisions. Its **Explore the workspace** button leads to the redesigned screen itself at `/work.html`.

---

## The note

### The 3 questions someone has at 10 am

1. **What's already late, and how late is it?**
2. **What has to go out today?**
3. **What's stuck with someone else, and who's holding it?**

All three are answered by the three numbers at the top of the page. Each number is also a button that filters the list, so the number and the list behind it always match.

### What I removed

- **"Normal" priority.** 24 of the 50 jobs are normal, so printing the word on every row was noise. Only Urgent, High and Low now show as tags. No tag means normal.
- **Pills on routine tags.** "To do", "In progress" and "Low" sit on half the rows and were outlined like "Blocked". They're now plain grey text. Only tags that change what you do next keep a pill: Urgent, High, Blocked, With client.
- **The column headers and the 9-column table.** A table gives every column equal weight. The new rows give most of the weight to the title and the due date.
- **Raw due dates as the main label.** "Nov 17" makes you do date arithmetic. The row now says **"3 days late"**, **"Due today"** or **"Fri Nov 27"**. The exact date, with the weekday and year, is one click away in the detail panel.

### What I grouped

- **Jobs are grouped by urgency:** Late → Due today → Waiting on someone → Next 7 days → Later → Done. That's the order you'd work through them. Each job appears in exactly one group, and tags keep the rest of its status. For example, a late job that is also blocked still shows a **Blocked** tag.
- **Client, brand, type and ID** go on one quiet line under the title. They help you recognise a job but rarely decide what to do first.
- **Owners** are shown as initials, with full names on hover and for screen readers.
- **Workload by person** sits where you'd go to act on it: the person filter lists everyone busiest-first with their load (*Mihir Kapoor · 11 open, 4 late*). The full breakdown, with bars, is the Admin page.

### What I moved or hid behind a click

- **Detail behind a click.** Clicking a job opens a side panel with what the row leaves out: owners' full names and roles, the exact due date and one sentence on why the job is in its group ("3 days late: it was due Tuesday 17 Nov. With the client: waiting on their feedback."). It's a native `<dialog>`, so Esc closes it and focus goes back to the row.
- **Today's date moved to the top.** Every "late" and "due today" is relative to it, so the subtitle now opens with **Friday 20 Nov**.
- **The demo-data switch** (Real / Empty / 5×) only matters to reviewers, so it moved out of the top bar to the foot of the sidebar (inside the menu on a phone).
- **Group headings stay pinned** while you scroll, so in the 5× state you always know whether you're reading Late or Later.
- **Done** (9 jobs) is folded away at the bottom, one click to open. Finished work isn't what you open this screen for. Any other group can be folded the same way, by clicking its heading.
- **The three headline numbers** moved from nowhere to the top of the page.
- **Long groups** in the 5× state show their top 12 jobs and a "Show all 36 late" button. This keeps one huge group from pushing "Due today" off the screen.
- **Client links in the sidebar** now act as filters, with live late counts. On phones the sidebar is a slide-in menu.

### Choices worth explaining

- **Colour only means status:** red for late, amber for today, purple for waiting on someone, green for done. Late rows also get a tinted background and a red edge, so you can spot them without reading the text.
- **Sort order inside a group:** priority first, then the soonest date. The group already tells you how urgent a job is; the sort decides which job comes first. **Late is the exception:** it sorts by how late, most overdue first, with priority breaking ties. The question there is "how late", and priority-first made the column read 3, 2, 4, 4, 3, 2 days late. The Urgent/High tag still marks priority on the row.
- **The "Waiting on someone" number (12) is larger than its group (7).** Five of the waiting jobs are also late or due today, so they sit in those groups. Clicking the number shows all 12.
- **The headline numbers follow the filters** (pick Kestrel Motors and you see Kestrel's numbers). Clicking one number never zeroes the other two.
- The plain version kept the starter's look and changed only the hierarchy. This version keeps that hierarchy and gives it the overview page's visual language (see below). All spacing comes from one 4px scale in `src/styles/tokens.css`.

### States

Use the **Demo data** switch at the foot of the sidebar, or link straight to a state:
- Normal: `/work.html`
- Empty: `/work.html?state=empty`. The numbers read 0 and are disabled, the filters are hidden because there's nothing to filter, and a message explains what will appear here.
- Overloaded (5×, 250 jobs): `/work.html?state=overloaded`. These rows are generated from the real 50 with shifted dates and some varied statuses and priorities. The generator is deterministic, so the state looks the same on every visit.

The page also handles a filter that matches nothing (a different message from "no data"), a loading state, and a failed fetch.

### Fields added

None in the JSON. Everything new (days late, due label, urgency group, "waiting on someone") is calculated in `src/lib/data.js` from `due`, `status` and `today`. Dates are read as UTC, so a job never changes group because of the viewer's timezone.

## What the React version adds

Ported first with the same design and behaviour, then improved one commit at a time:

- **Every sidebar item works.** The starter's sidebar links went nowhere. Now:
  - **Shoots, Post and Deliveries** split the 11 job types into production stages, so every job sits in exactly one (13 + 16 + 21 = 50): Shoots = Script, Storyboard, Shoot Prep; Post = Offline/Online Cut, Edit Feedback, Colour Grade, Sound Mix; Deliveries = Final Delivery plus the Thumbnails and Captions that ship with it. Each opens the same triage screen, limited to that stage, with its own three numbers.
  - **Clients** filter whichever view you're in.
  - **Admin** is a team & workload page built from the same jobs: each person's open, late, due-today and waiting work, sorted by late first, with a jump to their jobs.
  - **Hiring** has no data in this tracker, so the page says that plainly and points to the workload page, rather than inventing roles.
  - Every item shows **live open and late counts** for the current dataset, and the view is part of the URL (`?view=post`).
  - On phones the sidebar becomes a **slide-in menu**, so all of it is reachable there too.
- **A new look, in the overview page's design language.** A dark sidebar with icons; bold Inter Tight numbers with Instrument Serif accents; rounded cards; a stable colour per person on every avatar; "3 days late" as a red pill, the one thing to read on a late row; a breakdown bar inside each headline tile (urgent vs other, blocked vs with client). Yellow is only the brand (the mark, the active nav item); colour in the list still only means status. Every text colour pair was measured and passes WCAG AA.

- **The whole view lives in the URL.** `/work.html?client=Kestrel+Motors&focus=late` opens exactly that, so a filtered view can be shared or bookmarked. Empty values stay out of the URL.
- **Keyboard shortcuts.** `/` search · `1` `2` `3` `4` the four numbers · `j` / `k` move between jobs · `Enter` open · `Esc` clear filters · `?` show the list. They stay quiet while you type in a field, and the hint is hidden on phones.
- **A slim summary bar** pins to the top once the three big numbers scroll away, with the same counts (still filters), the result count and a way back to the top. Group headings pin just below it. This matters most in the 5× state, where the numbers are a long scroll back up.
- **Previous / next in the detail panel**, with buttons or arrow keys and a "3 of 41" position, in the same order as the list. Working through the late jobs no longer means closing and reopening the panel.
- **Any group can be folded**, not just Done. Once the late jobs are handled, fold them and "Due today" moves up.
- **Contrast.** The muted grey measured 3.0:1 on the page and 2.8:1 on late rows. It now passes WCAG AA (4.5:1) on every light surface. The faintest grey is kept for separators only.

Then a second round, aimed at the 10 am question itself:

- **"Start here."** One job is marked as the one to pick up first, with the reason on the row itself, e.g. *"4 days late, the most overdue job here, and it's blocked. Clear the block first."* It's moved to the top of its group, so it's the first row you read. The rule is short and tested (`src/work/startHere.js`): the most overdue late job first, blocked ones winning a tie; if nothing is late, what's due today, urgent first; if nothing is due today, the most urgent at-risk job. On a clear day nothing is marked.
- **"At risk" before it's late.** A job due in the next two days that nobody has started (still *To do*, or *Blocked*) gets an **At risk** tag, and a fourth tile counts them and filters to them (4 jobs in the real data). It's drawn quieter than the other three (dashed, no status colour): a forecast, not one of the brief's questions. The late number tells you about yesterday's misses; this one is about tomorrow's.
- **A week view.** A List / Week switch shows the same filtered jobs as columns: everything late in one column, then today and the next six days, with weekends quieter. It answers "what does the week look like" at a glance, and on a phone the columns swipe. Done jobs and anything past the week stay in the list, with a link there.
- **Act on a job, not just read it.** The detail panel can **mark a job done**, **snooze it to tomorrow** or **add a note**. Each action shows a toast with **Undo**. There's no backend, so changes are kept in this browser's `localStorage`, applied on top of the JSON before any number is worked out, so the counts, groups and Start here all update. Changed jobs carry a "Changed here" tag, the panel says "saved on this device only", and **Reset my changes** in the sidebar puts the real data back.
- **Motion that explains, not decorates.** The headline numbers count to their new value when a filter changes; rows settle in with a short stagger; switching List / Week fades between them. All of it is off under `prefers-reduced-motion`.
- **Export CSV** (the ⤓ CSV button). Downloads exactly the jobs the filters show, in list order, with the worked-out fields a spreadsheet can't derive (days from today, group, at risk), owners' full names and any note. The file is named after the view, e.g. `all-work-post-late-2026-11-20.csv`, and carries a byte-order mark so Excel reads names as UTF-8.
- **A calmer header.** The second round first stacked seven bands above the list (title, numbers, a black Start here card, an at-risk banner, a two-row people strip, filters, a result line), and on a laptop not one job showed without scrolling. Now: the title, one row of four tiles, one toolbar row (search, client, person, type, ⤓ CSV, List/Week), then the list. Start here moved onto its row, the at-risk banner became the fourth tile, the people strip went into the person filter, and the "50 jobs" line only appears when a filter needs explaining. Same information, and seven jobs are visible above the fold at 1318×900.
- **Unit tests.** 41 Vitest tests cover the rules a wrong answer would hide behind: urgency buckets and their order, the late sort, at-risk, the stage split (every job in exactly one), filters, URL round-trips, Start here, local edits and CSV quoting. `npm test`; GitHub Actions runs them and the build on every push. Breaking the late sort on purpose makes a test fail, so they do catch things.
- **Accessibility audit.** `npm run a11y` runs [axe-core](https://github.com/dequelabs/axe-core) (WCAG 2.2 A/AA plus best practice) in headless Chrome over 18 screens in each theme: the overview, every sidebar view, the late and at-risk filters, the week view, no matches, empty, 5×, the detail and help dialogs, and the phone list, menu and overview. The first run found three problems: white text on the coral *late* and lilac *blocked* fills when dark mode came from the system setting rather than the toggle; weekend columns faded with opacity, which pulled their text under 4.5:1; and owner avatars labelled with `aria-label` on a plain `div`. All three are fixed. **Now: 36 runs, 0 violations.** axe can't judge keyboard flow, so that was checked separately: `j` moves focus row to row with a ring around the whole row, `Enter` opens the panel with focus inside it, and `Esc` returns focus to the same row.


### How I used AI

_Write this section yourself, so it is accurate. Things worth covering:_
- _which tools you used (Claude in Antigravity) and for what: porting the plain version to React, proposing and building the improvements above, and checking each change with screenshots at laptop and phone sizes;_
- _what you decided yourself, and what you checked or changed;_
- _what you'd do differently._

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (overview) and /work.html (workspace)
npm run build      # production build into dist/
npm run preview    # serve the production build
npm test           # 41 unit tests (Vitest)
npm run a11y       # axe-core audit; needs `npm run dev` running in another terminal
```

## Deploy

`netlify.toml` already sets the build: on Netlify, "Add new site → Import an existing project", pick this repo, and the build command (`npm run build`) and publish directory (`dist`) are filled in from it.
On Vercel: framework preset **Vite**, the defaults are right.

## Code map

| File | What it does |
| --- | --- |
| `index.html`, `src/landing/` | Overview page. Its numbers come from the real data, with the same rules as the workspace |
| `work.html`, `src/work/App.jsx` | The workspace: loads the data, holds the view state, keeps it in the URL |
| `src/work/filters.js` | The sidebar views (which job types make each stage), the view state and the filter rules, as pure functions |
| `src/work/components/` | One component per part of the screen: `Sidebar`, `Answers` (the four number tiles), `SummaryBar`, `Filters` (with each person's load), `JobList` (with the Start here row), `Week`, `Detail`, `Toast`, `Team` (Admin and Hiring), `Shortcuts`, `Messages`, plus `Avatar` and `Icon` |
| `src/work/startHere.js` | Picks the one job to start with, and says why; the list marks it |
| `src/work/edits.js` | Done / snooze / note, kept in `localStorage` and applied on top of the JSON |
| `src/work/csv.js` | Builds and downloads the CSV of the current view |
| `*.test.js` | Unit tests next to the code they test |
| `scripts/a11y.mjs` | The axe-core accessibility audit |
| `src/lib/data.js` | Loads the JSON, works out urgency and at-risk, sorts, builds the 5× data |
| `src/lib/theme.jsx` | Light / Auto / Dark: opens in light, remembers the choice across both pages |
| `src/styles/tokens.css`, `src/work/app.css` | Colours (light and dark), type, spacing scale; layout and components |

## The data

- `data/work-items.json`: `today` (treated as the current date, 2026-11-20) and the 50 `items`. Each has `id`, `title`, `client`, `brand`, `type`, `status` (`todo`, `in_progress`, `client_review`, `blocked`, `done`), `priority` (`low`, `normal`, `high`, `urgent`), `owners` (initials) and `due` (YYYY-MM-DD).
- `data/people-and-clients.json`: who the initials belong to, and each client's brands.

The JSON is imported with Vite's `?url`, so it is still fetched at runtime (with real loading and error states) rather than baked into the bundle. All names, clients and brands are made up.
