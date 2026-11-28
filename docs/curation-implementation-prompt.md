# Brief: implement curation v1

**Status: implemented on 2026-11-28** (commits "Curation v1, task 1–6"). Kept as the record of what v1 covers; findings from the implementation are in framework §8.

Use this file as the prompt for a Claude Code session in this repository ("Implement docs/curation-implementation-prompt.md").

## Goal

The calendar should show only events a trainee can attend in their free time. Every dropped event must have a recorded reason, and the system must stay robust when a source changes. The rules are in **`docs/curation-framework.md`**. v1 implements the **gates** (§3.1, G1–G8) and the source rules (§5.0, §5.3) and the decisions in "Decisions (v1)". Scores, tiers, cohort timing and the attention budget (§3.2–§4) are **not** part of v1.

## Read first

1. `docs/curation-framework.md`: "Decisions (v1)", §3.1, §5.0, §5.3, §6 and §7
2. `README.md` (project conventions, "Decisions" section)
3. `src/lib/event.ts`, `classify.ts`, `workday.ts`, `location.ts`, `merge.ts`, `load.ts`, `published.ts`, `feeds.ts`, `subscribe.ts`, `calendar.ts`, `ics.ts`
4. `src/pages/index.astro`, `subscribe.astro`, `sources.astro`, `src/scripts/subscribe-client.ts`
5. `scripts/fetch.ts` (nightly summary), `scripts/add.ts`, `data/scraped.json`, `data/manual-events.yaml`
6. The existing tests, especially `tests/classify.test.ts`, `tests/workday.test.ts`, `tests/calendar.test.ts`

## Decisions already made (don't reopen them; flag problems instead)

- Weekday events starting before **17:00** are dropped entirely. There is no opt-in daytime feed.
- **Lunchtime exception:** the event lies entirely within 12:00–14:00, lasts at most 60 minutes, and has a known end and a known venue in the EU quarter. Otherwise it is dropped with the reason "unknown".
- **Reception exception:** an earlier event whose social part runs until 18:30 or later (from a manual `receptionStart`, or explicit text). Shown as "join for the reception".
- **Weekday all-day events** stay only for open-access formats (exhibition, market, festival).
- **No holiday list:** only Saturday and Sunday are free days.
- Gates apply to **every event, manual ones included**. Manual `show: true` / `hide: "<reason>"` overrides the verdict.
- **Price:** no automatic gate. Only a manual `price` field, shown on the event.
- **Added value (G8):** shown only if the event offers people, network and career, the city or insight (framework §1). Insight (a policy talk) counts only with a social part or a young-professional audience stated in the event's own text. Unclassified events fail G8, but must appear in the report.
- **Low-fit sources keep running.** The only change is that **Bruegel and EPC move to the watchlist** (task 4). Don't pause or remove other adapters.
- **Failures:** a source counts as failing only after two runs in a row. Kept events of a failing source expire after 14 days of continuous failure.
- Classification stays **rule-based** (README decision of 2026-11-21). No LLM calls.

## Tasks, in order

Commit locally after each task with a clear message. Run `npm test` before each commit and `npm run build` at the end. **Don't push**: the maintainer decides.

### 1. Gate module and test set

- **New `src/lib/curate.ts`**, a pure function:
  ```ts
  type GateId = 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8';
  interface Verdict {
    show: boolean;
    gates: { id: GateId; pass: boolean; reason?: string; evidence?: string }[];
    note?: string; // e.g. "Join for the reception at 18:30"
  }
  curate(event: Event): Verdict
  ```
  `evidence` is the matched text, or the times that decided G7, e.g. "Tue 16:30, before 17:00".
- **Text patterns** follow `classify.ts`: one table per gate, multilingual (EN/FR/DE/NL), with word boundaries. Past false positives to avoid: "anchor"→`chor`, "third-party"→`party`, plain "reading".
  - G2: fully booked ("fully booked", "complet", "ausgebucht", "volzet", "sold out"); registration closed; internal formats (plenary, working group, study group, bureau meeting).
  - G4: cancelled or postponed ("cancelled", "annulé", "abgesagt", "postponed", "verschoben", "reporté").
  - G5: webinar, B2B, matchmaking, religious service.
  - G7: open-access all-day formats (exhibition, Ausstellung, exposition, market, Markt, festival); reception wording with a time ("reception from 18:30", "Empfang ab 18:30 Uhr").
  - G8: passes with a people, city or career signal (categories other than `policy`, or career words: careers, jobs, alumni, EPSO, "meet the"). A `policy`-only event passes only with a social part (reception, drinks, networking, dinner, Q&A, audience discussion) or a young-professional audience (young professionals, trainees, stagiaires, students, or a young-professionals network named in the text). Fails when it is unclassified, or when only work formats are detected (hearing, consultation, stakeholder dialogue, technical or expert workshop, info day on funding calls, project kick-off). Some words are both policy triggers in `classify.ts` and work formats ("hearing", "dialogue", "briefing"): if such a word is the only policy evidence, G8 fails.
- **G7 uses times, not text**, wherever possible.
  - Weekday comes from `start`, computed as in `workday.ts` (no dependence on the machine's timezone).
  - The EU-quarter check reuses `location.ts`. Export the EU-quarter part as its own constant, and prefer postcodes (1000, 1040, 1047, 1049, 1050, 1210) over a street list where that is more robust.
- **Structured signals win over text.** If an event has `status: 'full' | 'cancelled'` (task 2), G2/G4 use it and skip the text patterns.
- **Test set:** `tests/fixtures/curation-history.json`.
  - Contents: the unique events from the git history of `data/scraped.json` (`git log -- data/scraped.json`, every version, deduplicated by id), without `degb` (removed church source).
  - `tests/curate.test.ts` asserts **every verdict and gate in framework §7**, plus the remaining events in the fixture with their verdict as a snapshot. A rule change that flips a verdict must make a test fail.
  - Add unit tests for: the 17:00 boundary (16:59 / 17:00); the lunchtime window (12:00–13:00 in, 13:00–14:00 in, 13:00–14:15 out, 11:30–12:30 out, end unknown out, venue unknown out); the reception exception; weekday all-day exhibition vs conference; G8 (unclassified, work format, career words, policy-only with and without a social part or young-professional audience); manual `show` / `hide`.
- The YPFP Ambassador Series event is stored unclassified in the history. Adapters classify from the full event page while `scraped.json` keeps a teaser, so the test keeps the stored categories and adds what the current `classify()` rules find in the stored text (re-classifying from the teaser alone loses labels, e.g. RLP's "Die GAP nach 2027").

### 2. Schema, manual overrides and adapter signals

- **Extend `EventSchema`** with optional fields: `status` (`full` | `cancelled`), `show` (boolean), `hide` (string, the reason), `price` (number, EUR, 0 = free), `receptionStart` (`HH:mm`).
- **Manual entries** override scraped fields as today (same id).
- **Update** the comment block in `data/manual-events.yaml` and the `npm run add` prompts (`scripts/add.ts`): it should ask for `price` and `receptionStart` only when relevant, and warn when an entry would be dropped by G7, with the reason.
- **Adapters set `status` only where the site states it in a structured way** (a CSS class, a field in JSON or the API, a fixed label such as HoEH's "(fully booked)"). Add a fixture test for each.
- **Don't change other adapter logic**, and don't touch `scrapers/http.ts` or the watchlist.

### 3. Wire it into the build

- **`src/lib/published.ts`:** `siteEvents()` and `feedEvents()` apply `curate()` and keep only `show: true`. The site, month view, single-event `.ics` files and all feeds use these.
- **`feeds.ts`:** every `-afterwork` feed serves the same events as its base feed. The 14 file names in `dist/calendar/` stay. Remove the work-hours wording from feed names and descriptions.
- **Retire the "Outside work hours" toggle** on the events page and the Add-to-calendar page. A value still saved in a visitor's browser (localStorage) must be ignored, not hide events. `?feed=…-afterwork` links still preselect the base selection.
- **`workday.ts`:** replace `fitsAroundWork` / `AFTER_WORK_FROM` with the G7 logic, or keep a thin wrapper if other code needs it. Update its tests deliberately.
- **Event cards and the `.ics` DESCRIPTION** show `note` and `price`. For the reception exception, the calendar entry starts at `receptionStart` when it is known.
- **Sources page:** for active sources whose upcoming events are all dropped, say so (e.g. "5 upcoming, all during work hours"), so the source doesn't look broken.

### 4. Sources and failure handling

- **Move Bruegel and EPC to the watchlist** as `blocked` (note: "403 from GitHub's servers since 2026-11-23; adapter built"), the same way CoR was paused:
  - Comment out their blocks in `scrapers/sources.ts`, with re-enable notes.
  - Keep the adapters and tests.
  - Document it under "Paused connectors" in `docs/sources.md`.
  - The watchlist then reports when they become reachable.
- **Two failures in a row:** record per source the date it started failing, e.g. `failingSince` in `data/last-fetch.json`. The summary marks a source as failing only from the second failed run on; a single failure is listed as "retry".
- **Expiry:** a failing source keeps its previous events for at most 14 days from `failingSince`, then drops them. The summary says so.
- Update the framework's calibration and the README if source counts change.

### 5. Reporting and sanity checks

- **`scripts/fetch.ts` writes `data/curation.json`:** one entry per upcoming event, with id, source, show, the first failed gate, reason and evidence. Sort by id so the nightly git diff stays small.
- **Add a "Curation" section to the GitHub step summary:**
  - Counts shown / dropped, and per gate.
  - Drops that are **new since the previous `curation.json`**, with reason and evidence.
  - **Every unclassified event (G8)**, so gaps in `classify.ts` are visible.
  - Per source: the share of upcoming events shown (fit rate, framework C1).
  - Warnings:
    - A source's drop share rose by more than 50 percentage points since the last run.
    - More than half of a source's events are suddenly all-day or start at 00:00, compared with the last run.
    - Fewer than 3 events shown in the next 14 days.
  - **Budget trigger:** per feed, the number of days with more than 3 shown events and weeks with more than 12. This is a count only, nothing is cut.
- **No change to the workflow files** is needed (the existing `git add data` commits `curation.json`). If one seems necessary, stop and ask.

### 6. Docs

- **README:**
  - Replace the "Outside work hours" descriptions.
  - Explain the gates, the overrides and `curation.json` in a few sentences.
  - Add a "Decisions" entry dated with the day of implementation, linking `docs/curation-framework.md`.
- **Don't change the framework's rules.** If the implementation shows a rule is wrong or ambiguous, add the case under §8 and mention it in the final summary.

## Constraints

- Tests stay offline (fixtures only), like the existing ones.
- Keep functions pure and small; follow the style of `classify.ts` (pattern tables, comments that explain *why*).
- Don't remove or rename published URLs (`/calendar/*.ics`, `/events.ics`, `/subscribe/`, `/sources/`).
- No new runtime dependencies without a reason in the commit message.
- Astro stays pinned at 7.4.1 (local Node 22.22).
- Check UI changes in the browser before reporting done: `npm run build`, then `npm run preview -- --port 4322 --host 127.0.0.1`. Check the computed display of hidden elements, not only the attribute.

## Stop and ask before

- Deleting any published feed or page.
- Changing a §7 verdict to make a test pass.
- Changing CI (GitHub Actions workflows).
- Adding an LLM call or any network access at build time.
- `git push`.

## Final summary for the maintainer

When done, report:
- What changed per task.
- How many current events are shown and dropped, per gate and per source (from `data/scraped.json`).
- Anything left open, and cases where the rules and the framework's test in §0 disagreed.
