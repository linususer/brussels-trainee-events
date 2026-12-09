# Source research

Scope: **public events in Brussels**, international English-language sources open to all trainees (no country code) and German-speaking sources (`country: DE`, `AT`, `CH`, `LI`, `LU`, `BE`, `IT`). How to search: `docs/source-search.md`.
Status as of **2026-11-21**. Each row says how far it was checked:

- **checked**: event page fetched and read
- **search only**: found via web search, page not inspected yet
- **not located**: no Brussels event page found yet

## Re-check policy

Sources without automation are not dropped. They sit on the watchlist (`scrapers/watchlist.ts`), are re-checked on every `npm run fetch`, and come with a monthly reminder for manual review where an automatic check is impossible. See the README section "Watchlist".

## Group A: state level

### Key finding

Most state representations (Landesvertretungen) publish **write-ups after events**, not upcoming calendars. Announcements go out as **emailed invitations**, sometimes as PDF invitations on the website. So for group A:

1. **Get on the invitation lists** (Einladungsverteiler). Most representations will add trainees on request. Invitations then become manual entries in `data/manual-events.yaml`. Adding them automatically from email could come later.
2. **Automate only where a real calendar exists.** In group A that is only the Goethe-Institut, and it blocks automated clients (see below).
3. Keep a **watchlist of recurring annual events** (below) to check each season.

### Sources

| Source | Event page | What's there | Feed / API | Automatable? | Status |
|---|---|---|---|---|---|
| Baden-Württemberg | [im.baden-wuerttemberg.de › Vertretung bei der EU](https://im.baden-wuerttemberg.de/de/europa/vertretung-bei-der-eu); registration portal [event-bw.eu](https://event-bw.eu/) | Info and room booking only. The portal only accepts booking numbers from invitations (no public list) and times out for non-browser clients | none | No → invitation list | checked |
| Bayern | [bayern.de › Bayern in Brüssel](https://www.bayern.de/staatskanzlei/bayern-in-bruessel/) | No calendar. Monthly "EB" Europabericht PDFs | none | No → invitation list | checked |
| Berlin | [berlin.de › Büro Brüssel](https://www.berlin.de/sen/europa/buero-bruessel/) | Yearly "Veranstaltungen 2026" page (looks retrospective) and an event newsletter (`/sen/europa/service/veranstaltungsnewsletter/`) | RSS exists but has **0 items** | No → **subscribe to newsletter** | checked |
| Brandenburg | [europa-brandenburg.eu › Vertretung bei der EU](https://www.europa-brandenburg.eu/seite/334943/vertretung-bei-der-eu.html) | Rue Joseph II 108. No calendar; single dates appear in the brandenburg.de Termine list (e.g. LEADER talk on 1 Oct 2026). Joint events with Berlin | none | No → invitation list; watch | checked |
| Bremen | [landesportal.bremen.de › Landesvertretung in Brüssel](https://landesportal.bremen.de/bund-europa-international/die-landesvertretung-in-bruessel) | Avenue Palmerston 22. Describes conferences, exhibitions and concerts; no calendar | none | No → invitation list (events contact listed on the page); watch | checked |
| Hamburg + Schleswig-Holstein (Hanse-Office) | [hanse-office.de](https://hanse-office.de/), category "Veranstaltungen/Termine" | WordPress; category feed only has **write-ups after the event**. Invitation PDFs are uploaded in batches after the events. Registration portal `veranstaltungen.hanse-office.de` lists nothing publicly and works with codes from invitations | `/category/veranstaltungen-termine/feed/` (after-event posts only) | No → invitation list (events@hanse-office.de) | checked |
| Hessen | [staatskanzlei.hessen.de › Vertretung bei der EU](https://staatskanzlei.hessen.de/berlin-europa-und-die-welt/hessen-in-europa/vertretung-des-landes-hessen-bei-der-europaeischen-union) | "Aktivitäten in Brüssel" (retrospective); "Bericht aus Brüssel" PDFs every two weeks; per-event `.ics` downloads seen on partner sites | none | No → invitation list; check whether the Bericht PDFs announce events | checked |
| Mecklenburg-Vorpommern | [eu.landesvertretung-mv.de](https://eu.landesvertretung-mv.de/) (registration portal) | "Offene Veranstaltungen" list, empty at the moment | portal (see below) | **Automated: adapter `lv-mv`** | checked |
| Niedersachsen | [stk.niedersachsen.de › Veranstaltungen und Besuchergruppen](https://www.stk.niedersachsen.de/startseite/die_staatskanzlei/niedersachsische_landesvertretung_bei_der_eu/veranstaltungen_und_besuchergruppen/veranstaltungen-und-besuchergruppen-243358.html) | Write-ups after events (mostly `policy`: panels, breakfasts, Week of Regions) | Site RSS `/rss/` (press, not checked for events) | No → invitation list | checked |
| Nordrhein-Westfalen | [bruessel.veranstaltungen.land.nrw](https://bruessel.veranstaltungen.land.nrw/index.php?Locale=de_DE) (registration portal); write-ups on [mbeim.nrw](https://mbeim.nrw/nrw-bei-der-eu/aktuelle-veranstaltungen-public-events) | Public events list: film screening "Ash and Crayons" with reception, 30 Nov. Known formats: Sommerfest (~1,200 guests), Förderpreis concert in December, Adventsmatinee | portal (see below) | **Automated: adapter `lv-nrw`** | checked |
| Rheinland-Pfalz | [bruessel.landesvertretung-rlp.de](https://bruessel.landesvertretung-rlp.de/) (registration portal) | Public events list ("Die GAP nach 2027", 16 Nov, registration closed). Avenue de Tervueren 60 | portal (see below) | **Automated: adapter `lv-rp`** | checked |
| Saarland | [saarland.de › LV Brüssel](https://www.saarland.de/stk/DE/portale/europa/saarland-in-europa/lv-bruessel) | No calendar. Moving out of Rue du Luxembourg 15 (with Grand Est). The bot protection seen earlier did not block the later Node requests | none | No → invitation list; watch | checked |
| Sachsen | [bxl.sachsen.de › Veranstaltungen](https://www.bxl.sachsen.de/veranstaltungen-3973.html) | No list; registration via veranstaltung@bxl.sachsen.de. Only state institutions may host events there | none | No → invitation list | checked |
| Sachsen-Anhalt | [europa.sachsen-anhalt.de › Veranstaltungen](https://europa.sachsen-anhalt.de/die-landesvertretung/veranstaltungen) | Event section with a Rückblick (archive). Many **culture** formats (film, readings, puppet theatre, music) plus a summer party | none | Maybe: recheck when upcoming entries are listed | checked |
| Thüringen | thueringen.de (no event page found) | Rue Frédéric Pelletier 111, 1030; shared with Hauts-de-France since Oct 2023 | n/a | n/a | not located |
| Ständige Vertretung (Permanent Representation) | [bruessel-eu.diplo.de](https://bruessel-eu.diplo.de/eu-de) | No event section | none | No | checked |
| German Embassy Brussels | [bruessel.diplo.de](https://bruessel.diplo.de/be-de) | No event section. Holds the Day of German Unity reception (1 Oct, by invitation) | none | No | checked |
| Goethe-Institut Brüssel | [goethe.de/ins/be/de/ver.cfm](https://www.goethe.de/ins/be/de/ver.cfm) | **Real calendar of upcoming events**, mostly `culture`, some `policy` talks. Has a location field (Brussels, Liège, Hasselt, online), so filtering to Brussels is easy. A separate calendar "Europanetzwerk Deutsch" lists events by invitation | none found | Technically yes, but **returns 403 to non-browser clients**. Ask Goethe for permission or a feed; until then, enter manually | checked |

### Registration portal shared by several representations

NRW, Rheinland-Pfalz and Mecklenburg-Vorpommern (and Baden-Württemberg, without a public list) use the same registration software ("Online Veranstaltungs-Anmeldung", `eventmanager-system`). The start page lists public events under **"Offene Veranstaltungen"**; event pages carry schema.org JSON-LD, which disappears once registration closes, so the adapter (`scrapers/adapters/eventmanager.ts`) falls back to the date spans shown on the page. Events in the portal are marked "registration required" unless their text says otherwise. `robots.txt` only blocks the software's internal folders. The adapter only reads pages and never submits the registration form.

### More portal instances (2026-11-22)

A search for other installations of the same registration software found:

| Source | Portal | Result |
|---|---|---|
| Sachsen-Anhalt | [lv-bxl.sachsen-anhalt-events.de](https://lv-bxl.sachsen-anhalt-events.de/) | Public list: **automated (`lv-st`)** |
| Baden-Württemberg | [event-bw.eu (German)](https://event-bw.eu/index.php?Locale=de_DE) | Public list only in the **German** version; older portal version states the date only in a sentence ("Veranstaltung am Montag, 30.11.2026 um 16:30 Uhr"), read as a fallback: **automated (`lv-bw`)**. The earlier "times out" finding was a curl-specific problem |
| Niedersachsen | [bruessel.protokoll-nds.de](https://bruessel.protokoll-nds.de/index.php?Locale=de_DE) | Same software, no public list in any language: watchlist |
| Commission Representation in Belgium | belgium.representation.ec.europa.eu events | One entry (French business dialogue), fields not in the usual places: not worth it now |

No further installations of the Hanse-Office/Thüringen software were found, so no adapter for it yet.

### Aggregators seen along the way

| Source | Notes |
|---|---|
| [euagenda.eu](https://euagenda.eu/) | Brussels EU event aggregator with organiser pages (e.g. NRW). **Cloudflare bot protection** (403). Useful to browse by hand; check their terms or ask about an API before automating |

### Watchlist: recurring events (verify dates each year)

| Event | Organiser | Usually | Likely labels |
|---|---|---|---|
| Neujahrsempfang (New Year reception) | Baden-Württemberg | late January | party, networking |
| Erzgebirgischer Weihnachtsmarkt | Sachsen | second half of November | christmas-market |
| Sommerempfang (summer reception) | Hanse-Office | June | party |
| Sommerfest (summer party) | Sachsen-Anhalt | late June | party |
| Oktoberfest | Bayern | every two years (2025 was the last) | party |
| Tag der Deutschen Einheit (Day of German Unity) | German Embassy | 1 October, by invitation | party (invitation) |
| Week of Regions and Cities (side events) | several representations | October | policy |
| Neujahrsempfang (New Year reception) | AHK debelux with German Embassy | January | party, networking |
| Sommerfest (summer party) | AHK debelux | June | party |

### Other public channels checked for the "no public calendar" sources (2026-11-22)

None of these announces the representations' own events in advance:

| Channel | Result |
|---|---|
| Ministers' appointment calendars (Sachsen Ministerpräsident, Brandenburg, MV) | Sachsen: Brussels only in the navigation; Brandenburg and MV render their lists only with JavaScript and showed no Brussels events in static HTML |
| Hessen "Bericht aus Brüssel" (PDF, every two weeks) | The "Vorschau" lists EU institution meetings (Council, Commission, EP plenary), not events of the representation |
| Bayern "Europabericht" (PDF, monthly) | Policy reporting; no event announcements |
| FES central event database (fes.de/veranstaltungen) | Has a place filter, but filter URLs are signed (TYPO3 cHash), and the Brussels office list is empty anyway |

Conclusion: for these sources the information exists only in **invitations and newsletters** (email).

## Group B: political foundations (Brussels offices)

### Key finding

The foundations publish **real lists of upcoming events**, unlike the state representations. Two of them can be automated cleanly today. They are mostly `policy` (panels, workshops, conferences), with some networking formats.

### Sources

| Source | Event page | What's there | Feed / API | Automatable? | Status |
|---|---|---|---|---|---|
| Heinrich-Böll-Stiftung EU office | [eu.boell.org/en/events](https://eu.boell.org/en/events) (embeds the filtered calendar) → [calendar.boell.de, unfiltered](https://calendar.boell.de/en/calendar/advancedsearch) | Upcoming events with detail pages (date, time, format, organiser). **Automated: adapter `boell-eu`**. **Since 2026-12-01 robots.txt forbids filtered calendar URLs** (`Disallow: /*?f%5B`), so the adapter reads the unfiltered list (all offices, near term, one page on 2026-12-06) and keeps events in Brussels; events without a city only when the detail page names the Brussels office as organiser; other offices' Brussels events show their own name. The office page is not used: it only embeds the forbidden filtered URL | Per event: `/en/node/<id>/savetoCalendar` returns `text/calendar`. Detail pages carry `<meta name="datetime-start/end">` | **Yes.** List page → detail links → per-event `.ics`. Quirks: the `.ics` has a **new UID on every request** (use the node id) and **floating times without a time zone** (they are Brussels time); no LOCATION/URL in the `.ics`, so take those from the detail page | checked |
| Rosa-Luxemburg-Stiftung Brussels | [rosalux.eu/termine](https://rosalux.eu/termine/) | Few entries (1 at the moment: "European Forum", 11–13 Dec, **in Berlin**, so filtered out). **Automated: adapter `rosalux-bxl`**; dates come from the event page because the API date and per-event `.ics` carry the publishing time | RSS `/termine/feed/`; WordPress API `/wp-json/wp/v2/termine` with venue taxonomy `terminveranstaltungsort` and type `termintyp` | **Yes.** WordPress API; filter by venue for Brussels. Venue terms are messy (split at commas: "Brussels)", "room 319)") | checked |
| Friedrich-Ebert-Stiftung EU office | [brussels.fes.de/events](https://brussels.fes.de/events.html) | Event list currently empty ("No news available"); past events page exists | none | Watch: structure unknown until entries appear | checked |
| Konrad-Adenauer-Stiftung Europabüro | [kas.de/de/web/bruessel/veranstaltungen](https://www.kas.de/de/web/bruessel/veranstaltungen) | Per search: talks ("KAS Europe Talks", "Brüsseler Gespräch", "Der Morgen danach") | n/a | **Blocked** (web application firewall, 403). Ask KAS / subscribe to invitations | checked |
| Friedrich-Naumann-Stiftung | [freiheit.org/europe](https://www.freiheit.org/europe) | EU office merged into "FNF Europe" in Feb 2026; site-wide event list has no Brussels filter. Formats per search: Liberal Afterwork (networking), New Year's reception | none | No → mailing list; watch | checked |
| Hanns-Seidel-Stiftung | [hss.de/veranstaltungen](https://www.hss.de/veranstaltungen/) | Event list with location filter, but only Bavarian seminars; Brussels page not located | none | No (watching this list would flag every new Bavarian seminar) | not located |

### Recurring formats worth knowing

| Format | Organiser | Likely labels |
|---|---|---|
| Liberal Afterwork | Naumann (Brussels) | networking, policy |
| New Year's reception (Bibliothèque Solvay) | Naumann (Brussels) | party, policy |
| KAS Europe Talks, Brüsseler Gespräch | KAS Europabüro | policy |
| European Forum | Rosa-Luxemburg-Stiftung | policy |

## Groups G–J: EU-wide sources (researched 2026-11-22)

Scope extended to sources open to all trainees regardless of nationality (no `country` tag). `robots.txt` was evaluated per RFC 9309 (longest match, wildcards); **all candidates below allow access**. Python's `urllib.robotparser` reported false "blocked" results for several of them because it ignores wildcards and rule precedence.

**europa.eu sites throttle quickly** (HTTP 429 after a few requests at 1 req/s on commission.europa.eu and cor.europa.eu): adapters for them need a much slower rate.

### Automatable

| Source | Group | Event page | How | Fit | Notes |
|---|---|---|---|---|---|
| YPFP Brussels (Young Professionals in Foreign Policy) | I | [members.ypfp.org/events](https://members.ypfp.org/events/) | RSS `/events/RSS` (event date in title) + detail page ("Location …") | ★★★ networking, e.g. Christmas Pub Quiz | **Automated: `ypfp-bxl`** (only events with a Brussels venue) |
| House of European History | G | [historia.europa.eu › events](https://historia.europa.eu/en/exhibitions-events/events) | List + detail pages in the OpenEuropa template (`oe-sc-event__…` dates/location fields, `<time datetime>`) | ★★★ free talks, film, culture | **Automated: `hoeh`** |
| European Commission events | G | [commission.europa.eu › events](https://commission.europa.eu/get-involved/events_en) | Detail pages carry schema.org `Event` JSON-LD | ★★ conferences, many online or elsewhere | **Automated: `ec-events`** from the list pages alone (ECL meta icons); 10 s interval and 429 back-off |
| Bruegel | H | [bruegel.org/events](https://www.bruegel.org/events) | List page has `<time datetime>` per event; event page has a "Time and location" block | ★★ policy | **Automated: `bruegel`** (labels from the event page text) |
| ECFR | H | [ecfr.eu/events](https://ecfr.eu/events/) | Detail pages have `<time datetime>` start/end | ★★ policy | **Automated: `ecfr`** (RSS returns 403; HTML used; only events clearly in Brussels, most are online) |
| JEF Europe | I | [jef.eu/events](https://jef.eu/events/) | The Events Calendar (WordPress): JSON-LD on detail pages | ★ most events outside Brussels; JSON-LD venue often empty | `?ical=1` returns HTML, not iCal |
| EESC | G | [eesc.europa.eu › upcoming events](https://www.eesc.europa.eu/en/agenda/our-events/upcoming-events) | RSS (publication dates only) + detail pages | ★ mostly institutional (plenaries, hearings) | |

### Closer look (done 2026-11-22)

| Source | Group | Result |
|---|---|---|
| EPC | H | **Automated: `epc`**. Event pages show "Wed Dec 02, 2026 14:00-18:30 In Person" as text; online-only events skipped |
| Friends of Europe | H | **Automated: `friends-of-europe`**. Event header has format (In person/Online), start/end times labelled `+00:00` but shown as local time (read as local); labels only from the event's own "About" text or description (speaker bios caused false labels) |
| CEPS | H | Event pages perfect for trainees ("free and open to the public", When/Where), but **Cloudflare challenge** on repeated requests: **watchlist (blocked)** |
| Carnegie Europe | H | List rendered by JavaScript: **watchlist** |
| Jacques Delors Centre | H | Events in **Berlin** (Hertie School): **not tracked** |
| Committee of the Regions | G | Upcoming-events page answered 429: **watchlist (not located)** |
| European Union portal (all institutions) | G | No event links in static HTML; Commission events are covered by `ec-events` |
| Committee of the Regions | G | **Connector built, paused** (`cor`, see "Paused connectors" below) |
| EESC | G | **Automated: `eesc`** from the list teasers. Only public events in Brussels: no meetings/JCC/DAG/plenaries, no online events, no year-long entries, no postponed/cancelled ones. List times are a 12:00 UTC placeholder; real times are taken from the summary ("from 14:30-16:30") |
| JEF Europe | I | Event calendar not maintained (newest entries from 2022): **not tracked** |

### Manual only

| Source | Group | Finding |
|---|---|---|
| European Commission Trainees' Committee (ECTA) | I | [traineescommittee.com](https://www.traineescommittee.com/) (Wix): T-Card, partner discounts, guides; no event calendar; blog feed has two guides (2025). Events are announced via social media/messenger groups. **On the watchlist** |
| EUNIC Brussels (cultural institutes) | J | No public calendar found; announcements on Instagram/LinkedIn/X. **On the watchlist** (monthly reminder) |
| European Parliament visitor offer | G | Lunchtime tours and visits are recurring offers on visiting.europarl.europa.eu, not dated events |

## Search round 1: international people and career (2026-11-28)

Done with `docs/source-search.md`, order-of-work step 1: trainee associations, traineeship alumni and young-professional networks. Event pages were read directly. robots.txt was checked with `scrapers/robots.ts` via `politeGet` (local fetch, assessment only).

**Key finding: Luma.** Several of these groups publish on [Luma](https://luma.com):
- Calendar pages are public, with no login needed to view them.
- robots.txt has rules only for Googlebot, so our user agent is allowed.
- Each calendar page embeds its upcoming events as structured data (`__NEXT_DATA__` with `start_at` in UTC, plus venue).
- **Official iCal feed (found in round 1b):** the calendar's "Add iCal Subscription" button links to `https://api.luma.com/ics/get?entity=calendar&id=<calendar id>`. robots.txt on api.luma.com disallows only `/insights/`. The feed holds upcoming **and past** events (ECTA: 25 since 1 Oct), with UTC times, end times and venues. `DESCRIPTION` holds only a link (62 characters), so classification has to work from titles.

`lumaAdapter` (`scrapers/adapters/luma.ts`) reads any Luma calendar through this feed (C5 high, C7 very low). It takes the event link from the description, labels from the title only, and keeps only events in Brussels: the address decides when it is clear, otherwise the coordinates do. Reachability from GitHub's servers shows in the next nightly run.

| Organiser | Community | Need | Event page | Format | Sample (C1 / C2) | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|---|
| **ECTA, European Commission Trainees Association** | international | people, career | [Luma calendar "ECTA Events"](https://luma.com/calendar/cal-nXiEKh722BM3u7L); website [traineescommittee.com](https://www.traineescommittee.com/) shows no events | Luma (structured data) | 3 seen: Pub Quiz Mon 30 Nov 19:00 at James Joyce (€3–4); crochet workshop Sun 29 Nov afternoon (€10–12); "BBT beyond the EU: What comes after?" with the Alumni Committee (career exchange plus drinks, Kamilou, past). All pass G7/G8. Only upcoming events are visible, so no 10-event sample yet | Public, prices for non-T-Card holders too, registration with approval; no login to view | **Automated: `ecta`** (`lumaAdapter`, approved 2026-11-28). Corrects the earlier note "events via social media only" | 2026-11-28 |
| **Social Capital** (community for communicators in Brussels) | international | people | [luma.com/socialcapitalbe](https://luma.com/socialcapitalbe) | Luma | 4 upcoming: brunch Sun 6 Dec; after-work apéro Thu 10 Dec 18:00; Christmas dinner Fri 11 Dec 18:30; one in Amsterdam (fails G1). Earlier: networking drinks 30 Apr 18:30, free entry | Public, free entry to drinks events | **out of scope** (maintainer, 2026-11-28): aimed at communication professionals, not trainees | 2026-11-28 |
| **EU Inside & Out** (LGBTQI+ network for people working in and around the EU institutions) | international | people | [euinsideandout.eu/events](https://euinsideandout.eu/events/), single Luma events | HTML list + Luma events (no Luma calendar) | 2 seen in 2026: launch 25 Mar (talk with an MEP, then networking), Pride closing event Tue 30 Jun 18:00–22:00. Ticket type for "Trainees; Students; Job seekers" | Public, paid tickets | **candidate (low yield)** → manual entries from its public event page, or watchlist | 2026-11-28 |
| **Global Shapers Brussels Hub** (World Economic Forum youth network) | international | people | [luma.com/globalshapersbrussels](https://luma.com/globalshapersbrussels) | Luma | No upcoming events. Past: "Generation X The Bubble", 15 Apr 18:30, Pestana Schuman, together with "the Bubble", the EU traineeship alumni network | Public | **watchlist (no upcoming events)** | 2026-11-28 |
| "the Bubble" / AlumNet (EU traineeship alumni) | international | people, career | not located | n/a | Named as co-organiser above. AlumNet appears only on a mirror site | n/a | **not located**: search again in round 1b | 2026-11-28 |
| Schuman Trainees Committee (Parliament trainees) | international | people, career | not located; events announced on Instagram and in newsletters per trainees' posts | n/a | Runs many events per cohort (trainees report 25+ with 2,000 attendees) | Instagram needs a login | **not located** (no public page found); check whether it also uses Luma | 2026-11-28 |
| Council trainees | international | people, career | not located | n/a | Study programme and visits are internal | n/a | **not located** | 2026-11-28 |
| EPSO / EU Careers events | international | career | [eu-careers.europa.eu/en/events](https://eu-careers.europa.eu/en/events) | HTML list | Brussels events are rare (Europe Day stand, 9 May); most are online or at universities elsewhere | Public | **considered, not tracked**: low yield in Brussels; Europe Day goes in as a manual entry | 2026-11-28 |
| Young Professionals in Digital Policy (YPDP) | international | people | not located (only a 2024 drinks event with ICFG found) | n/a | n/a | n/a | **not located** | 2026-11-28 |
| Young Transatlantic Network (GMF) | international | people | [gmfus.org](https://www.gmfus.org/young-transatlantic-network-future-leaders) | n/a | Brussels chapter marked inactive | n/a | **out of scope (inactive)** | 2026-11-28 |
| Weekly international meet-ups (EuroMeet, Brussels Meetup at Quartier Léopold) | international (secondary) | people | meetup.com groups | n/a | Same format every Friday | n/a | **out of scope**: weekly routines fail G3, like Plux | 2026-11-28 |

### Round 1b (2026-11-28)

**ECTA sample from the iCal feed** (25 events, 1 Oct–30 Nov 2026):
- **G7:** 23 pass. ECTA Presentation (Mon 09:30) and Commission Presentation + Visit (Thu 12:30–16:00) fail.
- **Internal formats** (G2): 3 more look internal: Meet ECTA Lunch, Meet the ECTA Board Candidates, Subcommittee Q&A Lunch.
- **C1 about 80 % (20/25), C2 about 10 a month.** Clearly above the entry bar.
- The events are almost all people and city formats: welcome party, pub crawl, international dinners, speed friending, hike, ice skating, karaoke, board games, cinema, pub quiz.
- Flagship events named on ECTA's site: EU Trainees Job Fair, Euroball.

**Classification gap found:** `classify()` labels only 7 of 18 distinct ECTA titles. Unclassified: PLUX Night, Pub Crawl, Treasure Hunt, International Dinner, "After Work BBQ" (the pattern expects "afterwork"/"after-work"), Speed Friending, Crafts & Coffee, Movie Night, Ice skating, Board Games Night, KANAL Afternoon (art). Because the feed has no descriptions, G8 would drop these. Social-format keywords were added to `classify.ts` on 2026-11-28 (pub crawl, dinner, speed friending, after work, BBQ, board games, treasure hunt, Plux, picnic, happy hour, salsa, movie, crafts, crochet, painting, history walk, skating …). None of the 38 events in the data history changed labels. In the full ECTA feed, 27 of 80 titles stay unclassified, mostly career formats ("Meet the DG", "Interview Workshop", info sessions) and ECTA-internal ones.

Side effect: Friends of Europe's saved event page calls the Copernicus event "This policymakers’ dinner", so it is now labelled networking. Under G8 a dinner counts as a social part, so the framework's §7 verdict for that event (drop) needs a look.

| Organiser | Community | Need | Event page | Format | Sample (C1 / C2) | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|---|
| "the Bubble" / AlumNet (traineeship alumni) | international | people, career | not located | n/a | ECTA has an Alumni Coordinator and runs alumni meet-ups on its own Luma calendar, so alumni events may already come through ECTA | n/a | **not located** (no own channel confirmed) | 2026-11-28 |
| Schuman Trainees Committee (Parliament) | international | people, career | not located | n/a | Internal elected body; events per subcommittee | No public page, Instagram needs a login | **not located**: ask Parliament trainees via the suggestion form | 2026-11-28 |
| European Movement Ireland: Irish trainees networking | IE | people | [europeanmovement.ie](https://www.europeanmovement.ie/) | n/a | Twice a year (May, November) | Public | **later**: a national community outside the initial scope | 2026-11-28 |
| Club Alpbach Belgium (European Forum Alpbach alumni) | AT | people, insight | Google Form for a fireside chat found | n/a | n/a | n/a | **lead for the Austria round** | 2026-11-28 |
| CEPS Young Thinkers | international | people, insight | [youngthinkers.ceps.eu](https://youngthinkers.ceps.eu/) | n/a | n/a | CEPS main site is blocked (Cloudflare); this subdomain not checked | **lead**: check in a later round | 2026-11-28 |
| Microsoft Brussels young-leader evenings ("Two Truths and a Take" with LinkedIn, "Tech Young Leaders" at the College of Europe) | international | career, people | event pages per edition | n/a | A few a year, panel plus networking | Public | **manual entries** for single editions | 2026-11-28 |
| ICFG (International Center for Future Generations) | international | people | [cfg.eu](https://cfg.eu/) | n/a | Only one young-professional drinks event (2024) found | Public | **considered, not tracked**: no current young-professional events | 2026-11-28 |
| YMCA Europe | international | n/a | [ymcaeurope.com](https://www.ymcaeurope.com/) | The Events Calendar (iCal) | Mostly its own youth-work events; attends others' young-professional evenings | Public | **out of scope**: its own events are not aimed at trainees | 2026-11-28 |


## Search round 2: German people and career (2026-11-28)

`docs/source-search.md`, order-of-work step 2. Searches were in German and English. Event pages were read directly, and robots.txt was checked with `scrapers/robots.ts`.

| Organiser | Community | Need | Event page | Format | Sample (C1 / C2) | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|---|
| **Europa-Union Deutschland, Verband Brüssel (EUD Brüssel)** | DE | career, people, insight | [bruessel.europa-union.de/aktuelles](https://bruessel.europa-union.de/aktuelles) (eud-bruessel.eu is a frame around it) | TYPO3 news list + article pages. Dates only in the text ("Dienstag, 01.12.2026, 18:30 Uhr"). RSS `/rss/all` has empty links and mixes in national EUD news. No iCal | ~14 events since 2023, all evenings (17:30–18:30) at state representations: "Meet the MEP" series, receptions, discussions with a get-together. Aimed at "Praktikant*innen" and young professionals. Upcoming: Europa im Gespräch with Estonia's Permanent Representative (Tue 1 Dec 18:30, LV NRW, registration closed 27 Nov); Meet the MEP with Damian Boeselager (Wed 9 Dec 17:30, LV Hessen, register by 7 Dec). C1 ≈ 90 %, C2 ≈ 0.7 a month | Public details, registration by form, no membership needed; robots.txt allows `/aktuelles` and `/rss/all` | **Automated: `eud-bxl`** (`eudAdapter`, approved 2026-11-28): reads the 10 newest articles, keeps those with a dated Brussels venue not before the publication date. Some events are also listed on the NRW portal: watch for duplicates | 2026-11-28 |
| JEF Brussels (Young European Federalists, Brussels section) | international | people, insight | [Eventbrite organiser page](https://www.eventbrite.be/o/young-european-federalists-jef-brussels-105973430411) | Eventbrite. Event pages carry schema.org `Event` JSON-LD, but the organiser page loads its list by JavaScript (nothing in the HTML), and the Eventbrite API needs a token | Panels followed by networking drinks, free, roughly every two months (31 Mar, 12 May, 1 Sep, 30 Sep 2026) | Public; robots.txt allows; no list readable without the API | **watchlist** (approved 2026-11-28): no readable list. Single events can come in as manual entries | 2026-11-28 |
| EMPOWER-EU (network for EU-affairs professionals from ethnic minorities) | international | people, career | [Eventbrite organiser page](https://www.eventbrite.de/o/empower-eu-95444496203) | Eventbrite (same limits as JEF Brussels) | No upcoming events; past ones not readable | Public | **watchlist** | 2026-11-28 |
| Alumni der Studienstiftung, Regionalgruppe Belgien | DE (secondary: alumni) | people | [alumni-studienstiftung.org/veranstaltungen](https://www.alumni-studienstiftung.org/veranstaltungen) | One nationwide calendar with per-event iCal; no Belgium filter | Stammtisch and lunches in Brussels about every 1–2 months | Details in the members' forum (login); for alumni members (€60/year) | **out of scope**: members only | 2026-11-28 |
| Auswärtiges Amt, "Karriere in Europa" | DE | career | [auswaertiges-amt.de › Karriere in Europa](https://www.auswaertiges-amt.de/de/karriere/io/karriere-in-europa/praktika) | Newsletter and LinkedIn | Network meetings via the Permanent Representation for concours laureates are not public; the IO careers fair is online | Newsletter subscription needed | **out of scope**: newsletter only | 2026-11-28 |
| Goethe-Institut, Europanetzwerk Deutsch | DE | people, culture | [goethe.de › Europanetzwerk Deutsch](https://www.goethe.de/ins/be/de/m/spr/eng/end.html) | n/a | Receptions and readings for participants of its German courses for EU staff | goethe.de blocks automated clients (403, see Goethe-Institut above) | **out of scope**: for course participants; site blocked | 2026-11-28 |
| Europäische Bewegung Deutschland, "Brüssel-Alumni" Stammtisch | DE | people | [netzwerk-ebd.de](https://netzwerk-ebd.de/aktuelles/events/bruessel-alumni-stammtisch-special-mit-politico/) | n/a | Held in Berlin | n/a | **out of scope**: not in Brussels (G1) | 2026-11-28 |
| German trainees' Stammtisch via an MEP office (Chez Bernard, Place Jourdan) | DE | people | archived MEP page | n/a | Page marked as old content | n/a | **out of scope**: no current trace | 2026-11-28 |
| Thursday evenings at Place du Luxembourg ("Plux") | international | people | none | n/a | Weekly | n/a | **out of scope**: weekly routine (G3) | 2026-11-28 |

**Leads for the Austria round** (step 4):
- Diplomatische Akademie Wien alumni (club.da): "Alumni Stammtisch in Brussels", 23rd edition on 1 Oct 2026 ([club.da-vienna.ac.at](https://club.da-vienna.ac.at/Events/More-Information/Id/4314/23rd-Alumni-Stammtisch-in-Brussels)).
- Steiermark office in Brussels: "Generationencafé in Brüssel: Austausch über Karriere und Europa" ([europa.steiermark.at](https://www.europa.steiermark.at/cms/beitrag/13013649/7481930/)).
- Club Alpbach Belgium (from round 1b).

**Out of scope (maintainer, 2026-11-28):** local groups of political parties in Brussels. Party events stay out (G5), which keeps the calendar neutral (P5). Talks by party-affiliated foundations remain in scope.

## Search round 3: international evening culture (2026-11-28)

`docs/source-search.md`, order-of-work step 3: cultural institutes of EU member states (group J, EUNIC Brussels). General venues stay out. All event pages below are reachable, and robots.txt allows them (checked with `scrapers/robots.ts`). None carries schema.org `Event` data.

**Main finding:** the institutes are active (5–12 events a month), and most events are in the evening or at weekends. But a large share targets their own community: events in the national language only, family and children's events, language clubs and courses, and events in other Belgian cities or the Netherlands. G7 and G8 let most of these through (culture), so admitting an institute would need a **source-specific relevance filter**, as with CoR (framework §5.2).

**Decision (maintainer, 2026-11-28):** cultural institutes are a **secondary group** (`docs/source-search.md` §2). Only their events that are clearly relevant to EU-institution trainees come in, as **manual entries**: EU-linked events (Presidency cultural programme, Europe Day, the EUNIC Brussels Film Festival), events with a reception or networking part, and events explicitly for the international or EU crowd. No adapters for now. Statuses below are updated accordingly.

| Organiser | Community | Need | Event page | Format | Sample (C1 / C2) | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|---|
| **Polish Institute Brussels** | international (PL) | city | [instytutpolski.pl/brussels/en › programme](https://instytutpolski.pl/brussels/en/category/programme-en/) | WordPress; RSS `/category/programme-en/feed/` with the event date, time and venue in the post text ("14 December 2026, 7:00 pm, Venue: …") | ~5 a month: films (Pawlikowski focus, animated shorts), photo exhibition openings, concerts, a conference; some outside Brussels (Leuven, Namur) | Public; English site | **secondary: manual entries for relevant events** (an RSS adapter with a relevance filter would be possible later) | 2026-11-28 |
| **Istituto Italiano di Cultura Bruxelles** | international (IT) | city | [iicbruxelles.esteri.it › calendario](https://iicbruxelles.esteri.it/it/gli_eventi/calendario/) | List with date (no time); detail pages with a fixed block "Data evento: Il 02 Dicembre 2026, 19:00 / Dove: … / A pagamento: No". RSS has news only | ~7–10 a month: films (Italian with English subtitles, €6.50), concerts (jazz festival, free with booking), exhibition openings, talks; several sold out | Public | **secondary: manual entries for relevant events** | 2026-11-28 |
| **Liszt Institute – Hungarian Cultural Centre** | international (HU) | city | [culture.hu/en/brussels/events](https://culture.hu/en/brussels/events) | Platform for all Hungarian institutes; list shows date, time, venue and an "Add to calendar" button; times on detail pages look one hour off (UTC) | ~12 a month: concerts, films, book presentations, but also family concerts, children's and Hungarian-language workshops | Public | **secondary: manual entries for relevant events** | 2026-11-28 |
| **Czech Centre Brussels** | international (CZ) | city, people | [brussels.czechcentres.gov.cz/en/program](https://brussels.czechcentres.gov.cz/en/program) | List with date (no time); detail heading "Wed 9. 12. 2026, 20:00" plus venue; pagination by JavaScript | ~2–4 Brussels events a month (Christmas concert, film, Café Tchèque meet-up); many entries are in the Netherlands, Luxembourg or Czechia, or online language clubs | Public | **secondary: manual entries for relevant events** | 2026-11-28 |
| Instituto Cervantes Bruselas | international (ES) | city | [bruselas.cervantes.es](http://bruselas.cervantes.es/es/default.shtm) (the global agenda on cervantes.org has no Brussels filter we can address) | Homepage block "13/10, 18:30 Instituto Cervantes" without a year; Eventbrite registration | ~3–8 a month, all ≥ 18:00: films with directors (Spanish), concerts, colloquia | **robots.txt allows only named search engines** (`User-agent: *` / `Disallow: /`, checked 2026-12-06) | **blocked**: not read automatically; relevant events as manual entries only | 2026-12-06 |
| Finnish Cultural Institute for the Benelux | international (FI) | city | [finncult.be/programme](https://finncult.be/programme/) | News-style posts, dates only in the text | ~2 public Brussels events per autumn; the rest are professional trips, residencies, articles | Public | **considered, not tracked**: low yield | 2026-11-28 |
| Romanian Cultural Institute (ICR) Brussels | international (RO) | city | [icr.ro/bruxelles/evenimente](https://www.icr.ro/bruxelles/evenimente) | The "Brussels" list is the whole ICR network; dates unreliable | Only one Brussels item on page 1 | Public | **considered, not tracked**: no Brussels-specific list | 2026-11-28 |
| EUNIC Brussels Film Festival | international | city | (per-institute pages, e.g. ICR, Polish Institute) | n/a | Annual, late Nov–early Dec, Cinéma Galeries and Vendôme | Public | **manual entry** each year (flagship) | 2026-11-28 |

Goethe-Institut Brussels (blocked, 403) and the Austrian Cultural Forum (step 4) are covered elsewhere.

## Search round 4: Austria, Switzerland and the smaller German-speaking communities (2026-11-28)

`docs/source-search.md`, order-of-work step 4. robots.txt was checked with `scrapers/robots.ts`.

**Result:** no new adapter. These sources fall into four cases:
- **blocked by robots.txt:** everything on bmeia.gv.at (the Austrian foreign ministry's site, including the Cultural Forum and the Permanent Representation)
- **mostly daytime professional events:** Swiss research and science briefings, the Europaregion office's conferences
- **members or alumni only**
- **one fitting event a year:** these come in as manual entries from their public announcements

| Organiser | Community | Need | Event page | Format | Sample (C1 / C2) | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|---|
| Österreichisches Kulturforum Brüssel (Austrian Cultural Forum) | AT (secondary: cultural institute) | city | [bmeia.gv.at/kf-bruessel/veranstaltungen](https://www.bmeia.gv.at/kf-bruessel/veranstaltungen) | n/a | not read | **robots.txt on bmeia.gv.at: `User-agent: *` / `Disallow: /`** (only Googlebot allowed) | **considered, not tracked**: blocked by robots.txt; relevant events as manual entries | 2026-11-28 |
| Ständige Vertretung Österreichs bei der EU / Austrian Embassy | AT | people, career | bmeia.gv.at (same site) | n/a | Visitor service for groups; no public event list found | robots.txt disallows the whole site | **considered, not tracked** | 2026-11-28 |
| Vertretung der Europaregion Tirol–Südtirol–Trentino | AT, IT (South Tyrol) | city | [europaregion.info/bruessel/veranstaltungen](https://www.europaregion.info/bruessel/veranstaltungen) | TYPO3 list with date, time and venue per event | Archive: summer school, conferences, EURegionsWeek, mostly weekday daytime. One fit: **"Brussels on the Rocks" mountain film festival**, annual (7th edition Tue 1 Dec 2026, 17:30–20:00, Rue de Pascale 47) | Public; robots.txt allows | **considered, not tracked** (C1 ≈ 10 %): the film festival as an annual manual entry | 2026-11-28 |
| Generationencafé (Austrian Permanent Representation, WKÖ, Commission AT network; reported by the Styria office) | AT | career, people | report on [europa.steiermark.at](https://www.europa.steiermark.at/cms/beitrag/13013649/42352729/) | n/a | 2nd edition 15 April (~160 Austrians working in Brussels, mentoring tables) | Invitations go through Austrian networks; no public announcement found | **manual entry** if announced publicly | 2026-11-28 |
| Club Alpbach Belgium Brussels | AT (secondary: alumni) | insight, people | [alpbach.org](https://alpbach.org/club-alpbach-belgium-brussels) | Events listed on EU Agenda (blocked) | Fireside chats; "members get unlimited and privileged access" | No public list we may read | **considered, not tracked** | 2026-11-28 |
| club.da Brussels Chapter (Diplomatische Akademie Wien alumni) | AT (secondary: alumni) | people | [club.da-vienna.ac.at/Brussels](https://club.da-vienna.ac.at/Brussels) | Past-activities list only | Alumni Stammtisch every few months | Alumni only, mailing list | **out of scope** (members only) | 2026-11-28 |
| Austrian Länder offices (Vienna, Lower and Upper Austria, Styria …) | AT | n/a | none found | n/a | n/a | n/a | **not located** | 2026-11-28 |
| Mission of Switzerland to the EU | CH | insight | [eda.admin.ch › events](https://www.eda.admin.ch/missions/mission-eu-brussels/en/home/news/events.html) | List, currently "0" events | Past: Swiss Science Briefings (weekday afternoons) | Public; robots.txt allows | **considered, not tracked**: professional briefings | 2026-11-28 |
| SwissCore (Swiss research and innovation office) | CH | n/a | [swisscore.org/events](https://www.swisscore.org/events/) | The Events Calendar with iCal (`?ical=1`); currently no upcoming events | R&I seminars and briefings | Public | **considered, not tracked**: work formats (G5) | 2026-11-28 |
| Swiss Embassy in Belgium, Cultural Bulletin | CH | city | [schweiz-belgien.eda.admin.ch](https://www.schweiz-belgien.eda.admin.ch/en/event-calendar) | Bulletin (11 a year) of Swiss-related events at venues across Belgium and Luxembourg | n/a | Newsletter-style list, general venues | **out of scope** | 2026-11-28 |
| Embassy/Mission of Liechtenstein | LI | n/a | [llv.li › Brussels](https://llv.li/en/national-administration/diplomatic-representations/brussels-b-) | Events page: "No events found" | n/a | n/a | **considered, not tracked** | 2026-11-28 |
| Permanent Representation of Luxembourg | LU | n/a | [bruxelles-rpue.mae.lu](https://bruxelles-rpue.mae.lu/en/ambassades.html) | n/a | No public events found | n/a | **considered, not tracked** | 2026-11-28 |
| Vertretung der Deutschsprachigen Gemeinschaft (Ostbelgien) | BE | people | none | n/a | "Ostbelgier-Abend" for East Belgians in Brussels on the Community's day (mid-November), announced via BRF/GrenzEcho | Public announcements | **manual entry** when announced | 2026-11-28 |

## Search round 5: secondary groups (2026-11-28)

`docs/source-search.md`, order-of-work step 5: alumni chapters and open international gatherings, held to the secondary bar. Only events clearly relevant to EU-institution trainees count.

**Result:** nothing to automate. Alumni chapters run their events for their own alumni, through members' platforms or alumni invitation lists. The open gatherings are either weekly routines (G3) or one-off evenings. Single relevant events can come in as manual entries, ideally through the trainee suggestion form.

| Organiser | Community | Need | Event page | Sample | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|
| College of Europe Alumni Association (seat in Brussels) | international (secondary: alumni) | career, people | [coleurope.eu › alumni association](https://www.coleurope.eu/about-college/college-network/college-europe-alumni-association); events on collegeofeurope.hivebrite.com | Networking evenings, mentoring, skills workshops, career newsletter | Event details on a members' platform (login) | **out of scope**: login | 2026-11-28 |
| LSE Alumni Association Belgium | international (secondary: alumni) | career, people | LinkedIn; LSE alumni pages | "Welcome to the City" drinks (27 Oct 2026, Grand Central Bar), student–alumni evenings | For LSE alumni | **out of scope**: alumni only | 2026-11-28 |
| Sciences Po Alumni Belgium | international (secondary: alumni) | career, people | [sciencespo-alumni.fr › Belgique](https://sciencespo-alumni.fr/group/belgique/189) | Joint events with LSE, Bocconi and College of Europe alumni | Invitations to registered alumni | **out of scope**: alumni only | 2026-11-28 |
| Hertie School Brussels Alumni Chapter | DE (secondary: alumni) | career, people | [hertie-school.org › events](https://www.hertie-school.org/en/events/event-detail/event/brussels-alumni-students-networking-event-1) | Once a year: speed networking, panel and reception (16 Apr 2026, Goethe-Institut) | For Hertie students and alumni | **out of scope**: alumni and students only | 2026-11-28 |
| EUI Alumni Chapter Brussels, Uni Graz Chapter Brussels, Leiden, Luiss, Bristol (university career trips) | international, AT (secondary: alumni) | career | university pages | A few events a year, often with students visiting Brussels | For their own alumni or students | **out of scope** | 2026-11-28 |
| EuroMeet / Brussels Meetup (Quartier Léopold, Fridays) | international (secondary: open gathering) | people | Eventbrite, meetup.com | Every Friday | n/a | **out of scope**: weekly routine (G3) | 2026-11-28 |
| Transformative Vision Europe networking drinks | international (secondary: open gathering) | people | Eventbrite | Quarterly, free, at Kamilou; theme inclusion and disability justice | Public | **manual entries** if relevant to trainees | 2026-11-28 |
| "A.fterwork Intelligence Drink Brussels" | international (secondary: open gathering) | people | Eventbrite | First edition 24 Nov 2026 (small-group talk on AI, people from around the EU institutions) | Public | **manual entries** if it becomes a series | 2026-11-28 |
| Summit networking nights (e.g. BC4EU Summit) | international | people | Luma | Tied to a summit, for its participants | Participants only | **out of scope** | 2026-11-28 |

## Search round 6: co-organisers and venues (2026-11-28)

`docs/source-search.md`, order-of-work step 6: organisers and venues named in events found so far. robots.txt allows every page below (checked with `scrapers/robots.ts`).

| Organiser | Community | Need | Event page | Format | Sample (C1 / C2) | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|---|
| **Microsoft "Tech Young Leaders"** (European Government Affairs office) | international | career, people | [microsoft.com › Tech Young Leaders](https://www.microsoft.com/en-eu/european-policy/events/tech-young-leaders/default.aspx) | Series page with one page per event; no structured data | 2–4 a year, all evenings: "Two Truths and a Take" with LinkedIn (Thu 7 May, 18:45, panel, LinkedIn profile session, networking reception), transatlantic relations (Wed 24 Jun 2026, 18:15–21:00, AI Innovation Hub), women's careers in AI (6 Nov 2025). Aimed at young professionals in Brussels | Public, registration per event | **manual entries** for each edition (low yield, very relevant); possibly the watchlist | 2026-11-28 |
| **European Parliament concert series** (Visit European Parliament) | international | city | [Citizens' Garden concerts](https://visiting.europarl.europa.eu/en/events/brussels/citizens-garden-concerts), [Tuesday concerts](https://visiting.europarl.europa.eu/en/brussels/info-hub/european-parliament-tuesday-concerts), Piano Festival | One page per series with dates and a daily time slot | Seasonal series in the EU quarter, free: garden concerts Mon–Thu 13:00–13:30 (e.g. 1–25 Sep 2025, up to 100 people), Tuesday concerts at the Info Hub (Jan–Mar 2026, lunchtime), Piano Festival (2–25 Jun 2026, weekdays 13:00). Passes the lunchtime exception | Public, free | **manual entries, one per series** (not one per concert). Unlike the lunchtime tours in `considered.ts`, these are seasonal series (G3 passes) | 2026-11-28 |
| Union of European Federalists (UEF) | international | insight | [federalists.eu/events](https://federalists.eu/events) | WordPress list of all UEF events across Europe | Federal committees, congresses, national sections; Brussels panels are run with JEF Brussels (already on the watchlist) | Public | **considered, not tracked**: mostly internal or outside Brussels | 2026-11-28 |
| StamEuropa (Rue d'Arlon 104) | venue | people | none found | n/a | City-backed meeting space in the EU quarter; JEF Brussels held a debate there | n/a | **not located** (no event calendar); a general venue anyway | 2026-11-28 |
| ELNET, MEP offices, Volt ULB | n/a | n/a | n/a | n/a | Named as co-organisers | n/a | **not pursued**: an advocacy organisation with invitation-style events; individual MEP offices; a party-affiliated student group (party groups are out of scope) | 2026-11-28 |

## Search round 7: people sources (2026-12-09)

Triggered by the coverage check of 2026-12-09: no people events (networking, socials) in the next 14 days. Target: public, readable event lists of trainee, young-professional and EU-affairs networks, especially Luma calendars (one line each with `lumaAdapter`).

**Result:** no new source that can be automated. In the EU bubble, people events are announced on Instagram, in messenger groups and on Eventbrite, not in readable calendars; ECTA's Luma calendar is the exception. The gap is structural, so people events depend on ECTA, manual entries and the trainee suggestion form.

| Organiser | Community | Need | Event page | Finding | Status | Checked |
|---|---|---|---|---|---|---|
| Luma's Brussels discovery page | international | people | [luma.com/brussels](https://luma.com/brussels) | General city life (knitting club, board games, start-up talks); nothing aimed at trainees | **out of scope**: general, like a venue | 2026-12-09 |
| YPFP Brussels (already a source) | international | people | [members.ypfp.org/Brussels-Events](https://members.ypfp.org/Brussels-Events) | The RSS holds only 6 items for all branches; the Brussels page lists only the Advisors Program, so no socials are missed | **active**, nothing announced | 2026-12-09 |
| Young Professionals in Digital Policy (YPDP) | international | people | ypdp.org | Website unreachable (Cloudflare 523, twice); no public event list found elsewhere | **not located** | 2026-12-09 |
| Brussels New Generation (British Chamber of Commerce EU & Belgium) | international | people, career | britishchamber.be | Site renders by JavaScript; no public event list found; free networking cocktails open to non-members reported | **not located** | 2026-12-09 |
| WiPA Brussels (public affairs network) | international | people | Eventbrite ("New Year Drinks") | Eventbrite list not readable automatically | **manual entries** when announced | 2026-12-09 |
| Young European Leadership (YEL) | international | career | younglead.eu | Selective programmes (Young European Council) rather than open events | **out of scope**: application needed | 2026-12-09 |
| Parliament and Council trainee committees | international | people | none found again | No public channel; Instagram needs a login | **not located**: rely on the suggestion form | 2026-12-09 |

## Paused connectors

### Bruegel (`bruegel`) and EPC (`epc`)

- **Paused on 2026-11-28** (curation v1, framework "Decisions (v1)" 7): both answer **403 to GitHub's servers** in every nightly run since 2026-11-23 (they block cloud IP ranges; from a home connection they work). Under the v1 gates they would show almost nothing anyway: 0 of 8 events, nearly all weekday daytime talks.
- **Not worked around:** no local fetch job. They sit on the watchlist as `blocked`, and the nightly watch reports "now reachable" when GitHub's servers get through again.
- **Code kept:** `bruegelAdapter`, `parseEpcPage` and their tests stay in `scrapers/adapters/thinktanks.ts` / `tests/thinktanks.test.ts`.
- **To enable:** uncomment their blocks and the import in `scrapers/sources.ts`, and remove their entries from `scrapers/watchlist.ts`.

### Committee of the Regions (`cor`)

- **Status:** implemented and tested, **not active**. The configuration is commented out in `scrapers/sources.ts`; the organiser appears under "Considered but not tracked" (`scrapers/considered.ts`).
- **Code:** `scrapers/adapters/cor.ts`, tests in `tests/cor.test.ts` with `tests/fixtures/cor-list.html` (copied from the real list markup).
- **Source:** `https://cor.europa.eu/en/plenaries-events/upcoming-events` (`?page=1` for the second page). `robots.txt` allows it.
- **How it reads:** only the list pages, no detail pages. Each card (`article.c-event`) has a date pill ("25 November 2026", "03 - 04 December 2026", "27 November - 17 December 2026"), a type pill ("Conference", "Exhibition", "Local dialogue", "Meeting"), the title link, `.c-event__location` ("Brussels (Belgium)") and `.c-event__time` ("09:00 - 17:30 (Brussels time)" or "Multiple day event"). `parseCorDates` turns these into start/end, including ranges across months and years.
- **Relevance rule (to avoid noise):** keep exhibitions, open days, festivals and concerts; keep conferences only if the title marks a flagship event (forum, summit, awards, Week of Regions); drop project conferences, meetings and local dialogues; keep only venues clearly in Brussels. On 22 Nov 2026 this left 2 exhibitions plus a forum and an awards ceremony out of ~24 cards.
- **Caveat:** europa.eu throttles quickly; the second list page often answers 429. The adapter keeps page 1 results in that case, and the shared rate limit is 10 s for europa.eu.
- **To enable:** uncomment the `corAdapter` import and block in `scrapers/sources.ts` and remove the `cor` entry from `scrapers/considered.ts`.

## Group C: business

| Source | Event page | What's there | Feed / API | Automatable? | Status |
|---|---|---|---|---|---|
| AHK debelux (German-Belgian-Luxembourg chamber of commerce) | [debelux.ahk.de/de/veranstaltungen](https://debelux.ahk.de/de/veranstaltungen) | Upcoming list (5 at the moment), almost all **B2B**: webinars on Belgian labour law and tax, an online security circle, a matchmaking event in Luxembourg. Dates only in the teaser text. `/de/events` also lists old events | none | Not worth it: low relevance for trainees, and the list always has future dates (too noisy to watch). Enter receptions by hand: **Neujahrsempfang** (with the German Embassy, January) and **Sommerfest** (June, with the members' meeting) | checked |

## Group D: German-speaking community

**Decision (2026-11-21): church communities are out of scope.** The research is kept for reference; the generic `jsonLdAdapter` built for the Emmausgemeinde stays available for other sources.

| Source | Event page | What's there | Feed / API | Automatable? | Status |
|---|---|---|---|---|---|
| Emmausgemeinde (Ev. Gemeinde deutscher Sprache) | [degb.be/termine](https://www.degb.be/termine) | Wix Events calendar: Adventsbasar, Adventssingen, Pikkujoulut, Martinsumzug, lunches, plus many services | **schema.org `Event` JSON-LD** on every detail page | **Out of scope** (churches). Was automatable with `jsonLdAdapter` | checked |
| Kath. Gemeinde deutscher Sprache St. Paulus | sankt-paulus.eu (address: Av. de Tervuren 221, 1150) | Site not reachable | n/a | **Out of scope** (churches) | not located |
| Internationale Deutsche Schule Brüssel | [idsb.eu](https://www.idsb.eu/) | Christmas market (date per newsletter) | n/a | **Out of scope**: Wezembeek-Oppem is outside the Brussels region | search only |
