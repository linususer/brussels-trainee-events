# Curation framework: what belongs in the trainee calendar

This file sets out the principles and criteria for deciding **which sources to track** and **which events to show**. Read it before adding, pausing or dropping a source, before changing `classify.ts`, `workday.ts`, `location.ts` or the feeds, and whenever an event is a borderline case.

Status: **v1 agreed with the maintainer and implemented** (2026-11-28, `src/lib/curate.ts`), see "Decisions (v1)" below. v1 implements the gates (§3.1). Scores, tiers, cohort timing and the attention budget (§3.2–§4) are kept as the design for later, not implemented. The numbers marked *(calibrate)* in those sections are still starting values.

## Decisions (v1, 2026-11-28)

1. **Gates only.** v1 implements §3.1 (G1–G8) and records every drop with its gate, reason and the matched text (P7). §3.2 (scores, tiers), §3.3 (cohort timing) and §4 (budget) are deferred. **Trigger to revisit:** the nightly report counts, per feed, days with more than 3 shown events and weeks with more than 12. Once that count is above zero, ranking starts to matter.
2. **Time gate (G7).** Weekday events starting before **17:00** are dropped. There is no opt-in daytime feed. Exceptions:
   - **Lunchtime:** the event lies entirely within 12:00–14:00 (start at 12:00 or later, end at 14:00 or earlier) and lasts at most 60 minutes. The end must be known, and the venue must be known and in the EU quarter. If the end or venue is unknown, the event is dropped with the reason "unknown", and a manual entry can add the missing data.
   - **Reception:** an earlier event whose social part runs until 18:30 or later. Comes from a manual `receptionStart`, or from explicit text ("reception from 18:30", "Empfang ab 18:30 Uhr"). Shown as "join for the reception".
   - **Weekday all-day events** are shown only for open-access formats (exhibition, market, festival). Otherwise they are dropped ("no time found" when the source gave no time, as with the EESC conferences).
   - **No holiday list:** only Saturday and Sunday count as free days. The rare daytime event on an institution holiday can be kept with a manual `show: true`. A yearly holiday list was considered and dropped: few events fall on those days, and it needs updating every year.
   - The "Outside work hours" toggle is retired. The `-afterwork` feed URLs stay as aliases of their base feeds, so existing subscriptions keep working.
3. **Gates apply to every event, manual entries included.** A manual entry can override the verdict with `show: true` or `hide: "<reason>"` (same id, as with category corrections today).
4. **Price:** no automatic gate in v1, because text detection is unreliable ("temporary €3 customs duty" would read as a ticket price). An optional manual `price` field is shown on the event.
5. **Robustness:**
   - Structured signals from adapters (`status: full | cancelled`) take precedence over text patterns.
   - Verdicts are committed in `data/curation.json`, so every nightly diff shows what changed.
   - A nightly sanity check per source warns when the share of dropped events jumps, or times suddenly turn 00:00 or all-day. A gate must not hide a broken adapter.
   - A low-volume warning fires when few events are shown in the next 14 days.
   - A regression test covers real events from the git history of `data/scraped.json` (§7).
6. **Added value (G8).** An event is shown only if it offers trainees at least one of the needs in §1: people, network and career, the city, or insight. **Insight counts only with a social part or a young-professional audience**, as the event's own text states. A plain talk after work is not enough. This applies to every organiser, EU institutions included (§5.0).
7. **Sources** (§5):
   - Entry and exit rules are separate.
   - Only public invitations become manual entries.
   - No general Brussels venues.
   - Low-fit sources that work keep running (EESC, Commission, Böll, BW). The gates filter per event, and the report shows each source's fit rate (C1).
   - **Bruegel and EPC** (403 on GitHub's servers since 23 Nov, 0 events shown under v1) move to the watchlist as blocked. Their adapters and tests stay.
   - A failing source counts only after two failed runs in a row, and its kept events expire after 14 days.

---

## 0. The test

Before any detailed rule, ask:

> **Would a trainee, after a full working day and on a grant of about €1,540 a month, plausibly go to this, and be glad they did?**

If the honest answer is "only if their unit sends them", the event is work, not free time, and it does not belong in the default calendar.

---

## 1. Who we curate for

Facts (sources at the end):

| Fact | Consequence for curation |
|---|---|
| The big programmes run **5-month cohorts**. Commission Blue Book and EP Schuman: 1 Oct–28 Feb and 1 Mar–31 Jul. Council: 1 Feb–30 Jun and 1 Sep–31 Jan. | New people arrive in **Feb/Mar and Sep/Oct**. Nobody stays long enough to learn the city's event landscape: that is the gap this site fills. **August** has almost no trainees from these programmes. |
| Traineeships are **full-time**. | Weekday events before the end of the working day are not free time. |
| The monthly grant is about **€1,538** (Blue Book and Council). | Free events win. Paid events must be cheap (cinema/museum-ticket level). |
| Cohorts are **multinational**, mostly recent graduates, new to Brussels. English is the shared language and French is widely understood. | Language is an access barrier. An event in German serves one community and must be tagged with `country`. |
| Brussels social and professional life runs on **networking**. The classic informal spot is Place du Luxembourg ("Plux") on Thursday evenings. | Formats where people mingle (receptions, drinks, quizzes, meet-ups) matter at least as much as talks. Plux itself is a weekly routine, not an event (see gate G3). |

**What trainees need from free-time events**, in order:

1. **People**: meet other trainees and young professionals, so they are not alone in a new city.
2. **Network and career**: meet practitioners and learn how Brussels works beyond their own unit. This matters most towards the end of a cohort, when the next job is due.
3. **The city**: culture, seasonal events (Christmas markets, summer parties) and places they would not find alone.
4. **Insight**: policy debates, *when* they fit after work and come with a chance to talk to people.

The current data inverts this order (21 of 28 events are policy talks only). That is mostly a **source gap**, not a classification problem (see §5).

---

## 2. Principles (in priority order; the higher one wins in a conflict)

**P1. Attendable or absent.** An event appears only if a trainee can actually go: right time, in Brussels, open to them, affordable, still bookable. An event they cannot attend is noise in their *personal* calendar.

**P2. Fewer, better.** The calendar is read by a person scanning a week, and subscribed events sit next to their own appointments. **Precision beats recall.** A missed event costs a trainee nothing they knew about. A wrong or excess event costs attention every day. Respect the attention budget (§4).

**P3. Describe the event, not the organiser.** This already applies in `classify.ts`: labels, gates and scores come from the event's own text and data. The organiser's reputation goes into the *source* assessment (§5), never into an event's score.

**P4. Verifiable.** Every event links to the organiser's own page and has a date, a start time (or a genuine all-day format) and a venue. If we can't check it, we don't show it.

**P5. Fair to all trainees.** No nationality, political family or institution is favoured by design. Where coverage is uneven because of technical reasons (blocked sites, no feed), the sources page says so, and filling the gap gets priority (§5.4).

**P6. Respect the sources.** robots.txt, terms, rate limits and no bot-protection workarounds. This already applies in `scrapers/http.ts`; it is restated here because it limits which sources are eligible at all.

**P7. Every exclusion has a reason on record.** Dropped sources go to `considered.ts` with a reason. Hidden events carry the gate or score that hid them, so decisions can be reviewed and reversed.

---

## 3. Event criteria

### 3.1 Gates (all must pass, otherwise the event is not shown)

| Gate | Passes when | Fails, for example | Code today |
|---|---|---|---|
| **G1 In Brussels, in person** | Venue in the Brussels-Capital Region, or unknown (unknown is penalised in S7) | Berlin, Liège, online-only, hybrid with no in-person audience | `inBrussels()` |
| **G2 A trainee can get in** | Public, or registration still open, or an invitation can be requested (sign-up path known) | "fully booked", "registration closed", invitation-only with no sign-up path, members-only, internal meetings (plenaries, working groups, study groups) | partly: `registration`, EESC/CoR adapter rules. The state registration portals list only open events, so a closed one disappears on the next fetch |
| **G3 Dated and specific** | One-off, or limited to a season | Permanent offers and weekly routines: EP lunchtime tours, Plux Thursdays, permanent exhibitions without an opening event | `considered.ts` (EP visits) |
| **G4 Still happening** | Not ended, cancelled or postponed | "cancelled", "postponed", "new date tbc" | `upcoming()`, EESC adapter |
| **G5 In scope** | Free-time social, cultural, career or public-debate event | Religious services, B2B sales or matchmaking, webinars, party campaign events. Talks hosted by party-affiliated foundations *are* in scope (public debates) | church decision in `docs/sources.md` |
| **G6 Checkable** | Link to the organiser page plus a start date | No link, or a date that can't be parsed | `EventSchema` |
| **G7 Free time** (v1) | Weekend; weekday start at 17:00 or later; lunchtime or reception exception; weekday all-day open-access format (see "Decisions (v1)") | Weekday start before 17:00 outside the exceptions; weekday all-day conference; lunchtime slot with unknown end or venue | `curate.ts` (v1) |
| **G8 Added value** (v1) | The event offers at least one of the needs in §1: **people** (networking, reception, party, quiz, meet-up), **network and career** (category `career`: careers, job fairs, alumni, EPSO, concours, interview training, "meet the DG/an MEP …"), **the city** (culture, Christmas market, sport) or **insight**: a public talk or debate, but only with a **social part** (reception, drinks, networking, dinner, Q&A or audience discussion mentioned) or a **young-professional audience** (the event's own text addresses young professionals, trainees, stagiaires or students, or names a young-professionals network) | Nothing detected (unclassified); work formats only: hearing, consultation, stakeholder dialogue, technical or expert workshop, info day on funding calls, project kick-off | `curate.ts` (v1), categories from `classify.ts` |

For v1, G7 replaces score S1: time is a yes/no decision, not a weight. G8 is the event-level form of the scope rule in §5.0. An unclassified event fails G8, but it always appears in the nightly report, so a gap in the classification rules shows up instead of silently hiding an event. A manual entry with categories, or `show: true`, fixes it.

### 3.2 Scores (for events that pass every gate)

> **Deferred (v1 decision).** With the current volume (7 of 26 upcoming events passed the gates before the new sources were added), a ranking could only thin out a calendar that is already thin. Most dimensions would also come from teaser text that is truncated or empty, so they would mostly score "not stated". Kept here as the design for a later version.

Each dimension scores 0, 1 or 2. **"Not stated" scores 1** unless a rule says otherwise, so missing information neither rewards nor kills an event.

| Dim | 2 | 1 | 0 |
|---|---|---|---|
| **S1 Time** | Weekend; weekday starting ≥ 17:30 *(calibrate)*; all-day *open-access* formats (exhibition, market, festival) | Weekday 14:00–17:29; **short lunchtime slot** (starts 12:00–13:00, ≤ 60 min, in or next to the EU quarter) | Weekday start before 14:00 (other than lunchtime); **all-day conferences or forums on a weekday** |
| **S2 Cost** | Free | ≤ €15 *(calibrate)*, or not stated | > €15 |
| **S3 People** | Built for mingling: reception, drinks, networking, quiz, party, meet-up, food | Talk or show with Q&A or informal time afterwards | Pure listening, seated, no social part |
| **S4 Insight & career** | Meet practitioners; how the institutions or Brussels work; careers; well-known speaker | A topical policy debate | None (fine for purely social events) |
| **S5 Access** | Open, in English or multilingual, no dress or membership barrier | Registration needed; French- or German-only; invitation obtainable | Hurdles stack up (e.g. German-only *and* invitation needed) |
| **S6 Distinctive** | Rare, annual or seasonal: Sommerfest, New Year reception, Christmas market, notable guest | Part of a regular series | One of several near-identical events the same week |
| **S7 Complete** | Time, venue and registration link all present | One missing | Two or more missing |

**Total 0–14 → tier** *(calibrate)*

| Tier | Total | Where it shows |
|---|---|---|
| **pick** | ≥ 9, and S1 ≥ 1 | Default list and feeds; first in line for the budget |
| **listed** | 6–8, and S1 ≥ 1 | Default list and feeds if the budget has room |
| **hidden** | < 6, or S1 = 0 | Not in default views. Recorded with reasons (P7). See open question 1 for a possible "during work hours" opt-in feed |

S1 = 0 forces *hidden* whatever the total: an excellent talk at 10:30 on a Tuesday is still not a free-time event (§0).

### 3.3 Timing within the cohort

> **Deferred** together with §3.2: it only adjusts scores.

Within a session, shift weight *(calibrate)*:

- **First 3 weeks of a cohort** (early Feb, Mar, Sep, Oct): +1 for welcome, meet-up and orientation formats (S3 = 2 events).
- **Last 6 weeks of a cohort** (Jan–Feb, Jun–Jul): +1 for career formats (S4 = 2 with careers, job fairs, alumni).

---

## 4. Attention budget

> **Deferred (v1 decision).** After the gates, no day currently has more than one event, so none of the limits below would apply. The nightly report counts days and weeks over the limits per feed. That count is the trigger for implementing this section.

A person can read only a few events side by side in a calendar day or week view. The budget applies to **what one subscriber sees**, so it is enforced per feed after category filtering, and on the website's default list.

| Limit | Default *(calibrate)* |
|---|---|
| Events at the same time (overlapping) | ≤ 2 |
| Events per day | ≤ 3 |
| Events per week | ≤ 12 |
| Events from one organiser per week | ≤ 2 |
| Share of policy-only events per week | ≤ 50 % when there are enough alternatives |

**When over budget, keep in this order:** tier (pick before listed) → higher total → higher S3 (people) → better category mix → earlier announcement (stable feeds). Events dropped by the budget are recorded with the reason `budget`, the same as hidden events.

The budget must not empty a day. It only removes events when there are more than the limit.

---

## 5. Source criteria

A source is an organiser plus a way to read its events. Assess it **before** writing an adapter, record the result in `docs/sources.md`, and re-assess when the data says it behaves differently.

### 5.0 Scope: added value for trainees (2026-11-28)

A source belongs in the calendar only if its events give EU-institution trainees something they get out of it: **people, network and career, the city, or insight** (§1). This is decided per event (gate G8), and a source is judged by how many of its events pass (C1). No kind of organiser is in or out by default:

- An **EU institution** is a source only for events with added value, e.g. the House of European History's talks, films and tours. Its institutional conferences, hearings and stakeholder dialogues are work, not free time, and trainees hear about them through their institution anyway.
- **General Brussels venues** (concert halls, cinemas, theatres) are not sources. Their programme is not aimed at trainees and would swamp the calendar. A flagship event can come in as a manual entry from a public announcement.
- **Invitations:** only invitations that are posted publicly (website, public PDF, public event page) become manual entries. Nothing that needs a newsletter subscription, login or membership (project rule). `docs/invitation-lists.md` is advice for trainees, not an intake channel.

### 5.1 Criteria

| Criterion | Question | How to estimate |
|---|---|---|
| **C1 Fit rate** | What share of its events pass all gates (G1–G8)? | New source: the last 10–20 events (archive or past listings). Active source: `data/curation.json` over time. No verdict below 10 events |
| **C2 Yield** | How many events per month pass? | Same sample. No fixed minimum: a few flagship events a year (Sommerfest, New Year reception) can be worth it if C7 is low |
| **C3 Gap filling** | Does it add what the calendar lacks (now: after-work networking and social, culture in the evening, non-German communities, the political families not covered yet)? Would trainees hear about it anyway through their own institution? | Compare with the current category mix |
| **C4 Permission** | Do robots.txt and the terms allow it, and is it reachable from GitHub's servers without bot protection? | `politeGet`; manual check of the terms |
| **C5 Robustness** | Feed or structured data (iCal, JSON-LD, API), or fragile HTML? Rate limits? | Adapter choice per README |
| **C6 Trust** | Is it the organiser itself, or a reliable aggregator that links to the organiser? If an aggregator, the organiser's own entry wins on duplicates | Inspection |
| **C7 Cost** | How much work to build and keep running? A shared adapter or feed is cheap; a custom HTML scraper is expensive | Adapter choice |

### 5.2 Entry rule (new sources) *(calibrate)*

| Result | Action | File |
|---|---|---|
| C4 ok, C1 ≥ 40 % on a sample of at least 10, and C2 worth C7 | **Add adapter** | `scrapers/sources.ts` |
| C4 ok, C1 below 40 % but a clear subset passes | **Add only with a source-specific relevance filter** (like the CoR rule: keep exhibitions and flagship events, drop project conferences), or pause | `sources.ts` / paused |
| No listing yet, blocked (also: blocked only from GitHub's servers), or not located | **Watchlist**, with a sign-up path if one exists. The watchlist reports when it becomes reachable | `scrapers/watchlist.ts` |
| Events announced only in public invitations | **Manual entries** | `data/manual-events.yaml` |
| C1 near 0, or out of scope (§5.0, G5) | **Considered, not tracked**, with a reason | `scrapers/considered.ts` |

### 5.3 Exit rule (active sources)

A working adapter costs little to run, so an active source is kept unless:

- it is **permanently unreachable** from GitHub's servers → watchlist as blocked, adapter and tests kept (as with Bruegel and EPC, 2026-11-28);
- its **scope changed** (moved, closed, no longer public events) → considered or watchlist;
- it shows **0 events out of at least 10 over at least 3 months** → pause (like CoR) or add a relevance filter.

**Failures:**
- A source counts as failing only after **two runs in a row** fail, so occasional timeouts (BW, a one-off at EESC or the Commission) don't make noise.
- A failing source keeps its previous events for **at most 14 days of continuous failure**. After that they are removed, and the report says so.

Apply the source rules to **organisers**, not to individual events. Then apply §3 to every event of an admitted source anyway: a good source does not lift a weak event (P3).

### 5.4 Balance check (P5)

Look at the active sources as a set, not one by one:

- **Political foundations:** automated today are Böll (Greens) and Rosa-Luxemburg (Left). KAS is blocked, FES has an empty list, Naumann has no Brussels list, Hanns-Seidel is not located. Until that evens out, look for their *public* event announcements (manual entries), and keep the gap visible on the sources page.
- **Nationality:** the initial setup covers international, English-language sources (no code) and German-speaking communities (`DE`, `AT`, `CH`, `LI`, `LU`, `BE`, `IT` for South Tyrol). Today only `DE` has sources. That is a phase of the project, not a principle. Equivalent sources for other member states should be assessed by the same rules.
- **Category mix:** if after-work social or culture stays below about a third of shown events for a month, source search for those categories gets priority over more think tanks.

---

## 6. Using the framework in code (v1)

- **`src/lib/curate.ts`** (new, pure): `curate(event) → { show, gates: { id, pass, reason?, evidence? }[], note? }`. It is rule-based and reads the same text as `classify.ts`. Pattern tables sit next to each other so they are easy to review, with word boundaries (past false positives: "anchor"→`chor`, "third-party"→`party`). `evidence` holds the matched words, or the times that decided G7.
- **Schema additions**, all optional:
  - `status` (`full` | `cancelled`), set by adapters where the site states it. It takes precedence over text patterns.
  - `show: true` / `hide: "<reason>"`, manual overrides.
  - `price` (EUR, shown only) and `receptionStart` (`HH:mm`), set manually.
- **Build:** `siteEvents()` and `feedEvents()` apply `curate()`, so the site, month view and every feed use the same verdicts. The `-afterwork` feeds become aliases of their base feeds. The "Outside work hours" toggle is removed, and a value still saved in a visitor's browser is ignored.
- **Nightly (`scripts/fetch.ts`):**
  - Writes `data/curation.json` (id, show, failed gate, reason, evidence).
  - The step summary lists drops that are new since the last run, the fit rate per source (C1), and sanity warnings: a jump in a source's drop share, times turning 00:00 or all-day, few events shown in the next 14 days.
  - It also counts days with more than 3 and weeks with more than 12 shown events per feed. That count is the trigger for §3.2 and §4.
- **Tests:** a fixture of real events from the git history of `data/scraped.json` (§7), with an expected verdict each. A rule change that flips a verdict makes the test fail, so the change has to be deliberate.
- **`fitsAroundWork()` / `AFTER_WORK_FROM`** are replaced by G7.

**When Claude works on this project:** assess new sources with §5 and write the result into `docs/sources.md` before writing an adapter. Explain every dropped event with the gate that dropped it. When a rule and the test in §0 disagree, flag the case instead of forcing it.

---

## 7. Calibration set (v1 verdicts)

Real events from `data/scraped.json` and its git history (as of 2026-11-28). The regression test should reproduce these verdicts. The DEGB parish events in the history are left out, because that source was removed (churches are out of scope).

| Event | Verdict | Gate / why |
|---|---|---|
| YPFP Christmas Pub Quiz, Wed 25 Nov 19:00 | show | Weekday evening |
| YPFP Ambassador Series: Moldova, Thu 26 Nov 18:30 | show | Weekday evening; G8 insight with a young-professional audience ("YPFP Brussels is pleased to invite you" names the network in the event's own text). Stored unclassified in the history, so the test must use the current classification |
| HoEH: An evening with David Van Reybrouck, Thu 26 Nov 19:00 | show | Weekday evening |
| Sachsen-Anhalt: Lesung Heike Geißler, Thu 19 Nov 17:30 | show | Weekday, from 17:00 |
| NRW: film "Ash and Crayons", Mon 30 Nov 17:30 | show | Weekday, from 17:00 |
| RLP: "Die GAP nach 2027", Mon 16 Nov 18:00 | show | Weekday evening (the portal stops listing it once registration closes) |
| Friends of Europe: Copernicus debate, Tue 1 Dec 19:00, venue not stated | show | G8: its event page calls it "a policymakers' dinner"; a dinner counts as the social part (maintainer, 2026-11-29). An unknown venue only matters for the lunchtime exception |
| HoEH: Food Stories, Sat 12 Dec 11:00 | show | Weekend |
| HoEH: Lunchtime tour, Tue 15 Dec 12:15–13:00, Rue Belliard | show | Lunchtime exception (within 12–14, 45 min, EU quarter) |
| HoEH: Visite Découverte, Sun 13 Dec 14:30 | drop | G2: "fully booked" |
| Bruegel: Bridging Innovation Gaps, Tue 8 Dec 13:00–14:15 | drop | G7: 75 min, ends after 14:00 |
| EPC: Rule of law resilience, Tue 8 Dec 12:30–14:30 | drop | G7: 2 h, ends after 14:00 |
| Bruegel: Advancing the Global Gateway, Mon 30 Nov 11:30–12:30 | drop | G7: starts before 12:00 |
| BW: Debriefing zum Europäischen Rat, Mon 30 Nov 16:30 | drop | G7: before 17:00 (boundary case) |
| Böll: German rearmament, Tue 1 Dec 14:00 | drop | G7: before 17:00 |
| Böll: EU-India Climate Expert Workshop, Thu 26 Nov 09:00 | drop | G7: daytime (also an invitation-only expert circle) |
| Bruegel: Investing in the future of Ukraine, Tue 1 Dec 10:30 | drop | G7: daytime |
| EESC: Keeping Europe on the global battery map, Mon 30 Nov (all day) | drop | G7: weekday all-day, not an open-access format ("no time found") |
| Böll: EU-India Climate Expert Workshop (if it were held in the evening) | drop | G8: expert workshop, a work format |

Of the 26 upcoming events on 2026-11-28 (before ECTA and Europa-Union Brüssel were added), **7 are shown**: NRW film, HoEH Food Stories, Visite Découverte (January), the two HoEH lunchtime tours, and the two Friends of Europe evening dinners. After the first curated nightly run (2026-11-29), with the new sources, 12 of 25 are shown.

---

## 8. Open questions for the maintainer

1. ~~**Scope:** German-first?~~ **Decided (2026-11-28):** the initial setup has two equal parts: **international, English-language** networking and gatherings open to all trainees (no country code), and **German-speaking** communities (Germany, Austria, Switzerland, Liechtenstein, Luxembourg, the German-speaking Community of Belgium, South Tyrol). Other communities come after that, assessed with §5. How to search: `docs/source-search.md`.
2. ~~**Holidays?**~~ **Decided (2026-11-28):** no holiday list (see "Decisions (v1)", G7).
3. **G8 work formats:** is the list in §3.1 (hearing, consultation, stakeholder dialogue, technical or expert workshop, info day, project kick-off) right? A European Council debriefing at a state representation is kept as insight.
4. **Found during implementation (2026-11-28):**
   - **Verdicts depend on how much text a source gives.** Friends of Europe's evening events read like plain talks in their stored teasers, but their full event pages (which the adapter reads) call them "a policymakers' dinner". **Decided 2026-11-29: a dinner counts as the social part**, so they are shown; §7 and the test set use the adapter's labels.
   - **The test set keeps stored labels.** Adapters classify from the full page, `scraped.json` keeps a teaser; re-classifying the teaser alone loses labels (RLP's "Die GAP nach 2027", Van Reybrouck). The test keeps the stored categories and adds what today's rules find.
   - **A manual `receptionStart` counts as the social part** of a policy talk (G8), like a reception named in the text.
   - **Invitation-only events are not dropped by G2**: publicly listed events with a guest list stay and are flagged "Get an invitation first" (project scope rule); G2 drops only full, closed and internal events.
5. **Deferred until §3.2/§4 are revisited:** budget numbers (2 overlapping / 3 per day / 12 per week) and the cost ceiling.

---

## Sources for §1

- Blue Book session calendar: https://traineeships.ec.europa.eu/about/calendar-sessions_lv
- Blue Book grant €1,538.16: https://eu4moldova.eu/en/blue-book-traineeship-programme-applications-now-open-for-october-2026-session/
- EP Schuman sessions: https://youth.europa.eu/go-abroad/traineeships/schuman-traineeships-european-parliament-0_it
- Council periods and grant: https://programmes.eurodesk.eu/eu/programme/19600/eu
- Plux and trainee networking: https://www.brusselstimes.com/brussels-2/668280/how-to-make-the-most-out-of-an-eu-traineeship-top-tips-from-previous-trainees/
