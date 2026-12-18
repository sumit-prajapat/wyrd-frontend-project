# All work: "What do I do first?" (React version)

The **All work** screen of a production studio's tracker has 50 jobs across 5 clients. In the original, every job looked the same, so the late and blocked ones got lost. I redesigned it so the first thing you see is what's late.

There are two versions:
- **React + Vite (this repo):** [wyrd-jobs-mgmt.netlify.app](https://wyrd-jobs-mgmt.netlify.app/) · the workspace itself is at [/work.html](https://wyrd-jobs-mgmt.netlify.app/work.html)
- **Plain HTML/CSS/JS:** [repo](https://github.com/sumit-prajapat/automation-gif-frontend-assignment) · [live](https://wyrd-jobs-plain.netlify.app/)

| Laptop | Phone |
| --- | --- |
| ![Laptop, light theme](docs/after-laptop-light.png) | ![Phone](docs/after-phone.png) |

| Dark theme | Detail panel |
| --- | --- |
| ![Laptop, dark theme](docs/after-laptop-dark.png) | ![Detail panel](docs/after-detail.png) |

| Week view | Admin: team & workload |
| --- | --- |
| ![Week view](docs/after-week.png) | ![Admin page](docs/after-admin.png) |

Before: [docs/starting-screen.png](docs/starting-screen.png)

---

## The 3 questions

If I open this screen at 10 am, I want to know:

1. **What's already late, and how late is it?**
2. **What has to go out today?**
3. **What's stuck with someone else, and who's holding it?**

The three numbers at the top of the page answer these. Each number is also a filter, so clicking it shows exactly the jobs it counts.

## What I removed

- **"Normal" priority.** Almost half the jobs are normal, so the word on every row was just noise. Now only Urgent, High and Low show, and no tag means normal.
- **Pills on routine tags.** "To do", "In progress" and "Low" are plain grey text now. Only tags that change what you do next keep a pill: Urgent, High, Blocked and With client.
- **The 9-column table.** A table makes every column equally important. In the new rows, the title and the due date carry the weight.
- **Dates you have to work out.** "Nov 17" makes you count days. The row now says **"3 days late"** or **"Due today"**, and the exact date is in the detail panel.

## What I grouped

- **Jobs by urgency:** Late → Due today → Waiting on someone → Next 7 days → Later → Done, the order you'd actually work through them. Each job sits in one group, and its tags still tell the rest. A late job that's also blocked still shows **Blocked**.
- **Client, brand, type and ID** on one quiet line under the title. They help you recognise a job but rarely decide what to do first.
- **Owners** as initials, with full names on hover and for screen readers.
- **Workload by person** in the person filter, busiest first (*Mihir Kapoor · 11 open, 4 late*). The full breakdown is on the Admin page.

## What I moved or hid behind a click

- **Details:** clicking a job opens a side panel with full owner names, the exact date, and one line on why the job is in its group.
- **Today's date** is at the top, because "late" and "due today" only make sense against it.
- **Done** is folded away at the bottom. Any other group folds the same way.
- **Long groups** in the 5× state show 12 jobs plus a "Show all" button, so the Late group can't push "Due today" off the screen.
- **The demo data switch** (Real / Empty / 5×) is only for reviewers, so it sits at the foot of the sidebar.
- **Group headings** stay pinned while you scroll.

## A few choices worth explaining

- **Colour only means status:** red is late, amber is today, purple is waiting, green is done.
- **Late jobs are sorted by how late they are**, most overdue first. Other groups sort by priority, then date.
- **"Waiting on someone" shows 12, but its group has 7.** Five of those jobs are also late or due today, so they sit in those groups. Clicking the number shows all 12.
- **The numbers follow the filters.** Pick a client and you see that client's numbers.
- **Dates are read as UTC**, so a job never changes group because of the viewer's timezone. No fields were added to the JSON; everything is worked out in `src/lib/data.js`.

## States

- Normal: `/work.html`
- Empty: `/work.html?state=empty`. The numbers show 0, the filters are hidden, and a message explains what will appear here.
- Overloaded, 5× (250 jobs): `/work.html?state=overloaded`. Generated from the real 50 the same way every time.

It also handles a filter that matches nothing, loading, and a failed fetch.

## What the React version adds

I ported the plain version first, then added improvements one commit at a time:

- **Every sidebar link works.** Shoots, Post and Deliveries split the jobs by production stage. Every job is in exactly one stage (13 + 16 + 21 = 50). Admin shows each person's workload. Hiring says plainly that there's no hiring data, instead of making it up.
- **A new look** with a dark sidebar, bolder numbers, rounded cards and a colour per person. Every text colour passes WCAG AA contrast.
- **"Start here":** one job is marked as the first to pick up, with the reason on the row.
- **"At risk":** jobs due in the next two days that nobody has started get a tag and a fourth, quieter tile.
- **Week view:** the same jobs shown as columns, one per day.
- **Act on a job:** mark it done, snooze it or add a note, with Undo. There's no backend, so changes are saved in the browser only, and they can be reset.
- **Shareable views:** the filters live in the URL, e.g. `?client=Kestrel+Motors&focus=late`.
- **Keyboard shortcuts:** `/` search, `1`–`4` for the tiles, `j`/`k` to move between jobs, `Enter` to open one, `?` for help.
- **CSV export** of exactly what's on screen.
- **A calmer header.** At one point, seven bands of content sat above the list and no job was visible without scrolling. I cut it down to the title, one row of tiles and one toolbar row.
- **Tests and accessibility:** 41 unit tests for the data rules, and an axe-core audit over 18 screens in both themes, which now finds 0 violations.

## How I used AI

I used **Claude** (Anthropic), working inside **Google Antigravity**.

**What I decided.** I wanted a separate React version next to the plain one, so reviewers could compare them. I set the bar: it had to look clearly better, and every sidebar link had to do something. Claude suggested a list of improvements, and I picked eight: Start here, at-risk, week view, local actions, motion, CSV export, tests and the accessibility audit. I also decided the site should open in light mode.

**What Claude did.** It ported the code to React, built each feature in small commits, and checked the page with screenshots at laptop and phone sizes, in both themes and all data states. It wrote the unit tests and ran the accessibility audit, then fixed the problems the audit found.

**What I caught myself.** Checking in my own browser, I found things the automated checks had missed:
- broken lines inside the outlined headings on the overview page
- a header so crowded that no job showed without scrolling (Claude proposed three layouts, and I chose the calmest one)
- sidebar links that still did nothing in the plain version

I deployed both versions on Netlify and tested them live.

**What I'd do differently:** decide early what must be visible on first load, and check every new feature against it. The header got crowded because I added features one at a time without doing that.

---

## Run it

```bash
npm install
npm run dev      # http://localhost:5173, workspace at /work.html
npm run build    # production build into dist/
npm test         # unit tests
npm run a11y     # accessibility audit (needs npm run dev running)
```

**Deploy:** `netlify.toml` already has the settings. On Netlify, import the repo and it picks them up. On Vercel, choose the **Vite** preset.

## Code map

| Where | What |
| --- | --- |
| `src/lib/data.js` | Loads the JSON and works out urgency, at-risk and sorting; builds the 5× data |
| `src/work/App.jsx` | The workspace and its URL state |
| `src/work/filters.js` | Sidebar views and filter rules |
| `src/work/components/` | One component per part of the screen |
| `src/work/startHere.js`, `edits.js`, `csv.js` | Start here, local edits, CSV export |
| `src/styles/tokens.css` | Colours, type and spacing for both themes |
| `*.test.js`, `scripts/a11y.mjs` | Tests and the accessibility audit |

## The data

`data/work-items.json` has `today` (2026-11-20) and the 50 jobs. `data/people-and-clients.json` has the people and the clients. All names are made up.