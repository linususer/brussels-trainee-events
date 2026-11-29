# Source search protocol

How to search for new sources, so every search covers the same ground and every result is recorded the same way. The selection itself stays manual: the maintainer decides which candidates are built. The rules for that decision are in `docs/curation-framework.md` §5.

Status: agreed 2026-11-28. Scope for the initial setup has two equal parts:
- **International, English-language** networking and gatherings open to all trainees, whatever their nationality (no country code)
- **German-speaking** communities

## 1. What we look for

An organiser that **publicly lists dated upcoming events in Brussels** that give EU-institution trainees added value (framework §1, gate G8):

| Need | Formats that count | Examples of search targets |
|---|---|---|
| **People** | Get-togethers, regulars' tables (Stammtisch), quizzes, receptions, meet-ups | Young-professional networks, alumni groups of scholarship foundations and universities, trainee associations |
| **Network & career** | Career evenings, "meet the …", alumni events, job fairs | Organisations that support EU careers for their nationals, professional associations, chambers of commerce (receptions only) |
| **The city** | Film, readings, concerts, exhibitions, seasonal events | Cultural institutes and cultural forums, culture programmes of representations |
| **Insight** | Talks and debates **with** a social part or a young-professional audience | Foundations, representations, think tanks with evening formats |

**Search first where the calendar has gaps** (framework §5.4): today that is people and career, then evening culture. Policy-only sources come last.

## 2. Where we look: communities × kinds of organiser

Two parts, searched with equal weight.

**International, English-language (no country code).** Often the most valuable part for *people*: trainees from every country meet here, in the shared language.

| Kind of organiser | Examples of search targets |
|---|---|
| Trainee associations | Trainee committees of the Commission, Parliament, Council and other bodies; their public events, socials and welcome events |
| Traineeship alumni | Alumni networks of the Blue Book, Schuman and other traineeship programmes |
| Young-professional networks | Foreign-policy, EU-affairs and sector networks for young professionals with a Brussels chapter (like YPFP) |
| University and school alumni *(secondary, see below)* | Brussels chapters of universities and colleges with many EU alumni |
| Open international gatherings *(secondary, see below)* | Public meet-up groups, language exchanges, quiz nights and socials aimed at internationals or the EU crowd. Only with a public event list that needs no login (step 3) |

**Secondary groups** (alumni chapters, open international gatherings, and **cultural institutes of member states**, decided 2026-11-28) count only for events that are **very interesting to EU-institution trainees**: EU-affairs networking, careers in or around the institutions, events aimed at trainees or young professionals in the EU field. For cultural institutes: events tied to the EU (EU Presidency cultural programme, Europe Day, the EUNIC Brussels Film Festival), events with a reception or networking part, and events explicitly for the international or EU crowd (in English or multilingual). A general alumni dinner, a city-wide language exchange, or an institute's regular programme for its own community (national-language talks, family and children's events, language clubs and courses) is not enough. So for these groups:
- **Single events** come in as manual entries (public announcement only).
- **An adapter** only with a source-specific relevance filter that keeps just such events (like the CoR rule), and only if the sample shows they are regular.
- In the sample (step 3.5), count only events that meet this bar.

**German-speaking communities**, each with its country code (`country` on the source):

| Community | Code | Kinds of organiser to cover |
|---|---|---|
| Germany | `DE` | Federal (permanent representation, embassy), state representations, political foundations, cultural institute, chambers, alumni and young-professional groups |
| Austria | `AT` | Permanent representation, embassy, cultural forum, offices of the Länder and cities, chamber of commerce, alumni and young-professional groups |
| Switzerland | `CH` | Mission to the EU, embassy, cultural and research offices, Swiss associations |
| Liechtenstein | `LI` | Mission to the EU, embassy |
| Luxembourg | `LU` | Permanent representation, embassy, cultural events (German is one of three languages; include only German-language or multilingual formats) |
| German-speaking Community of Belgium | `BE` | Its representation in Brussels and cultural offer |
| South Tyrol | `IT` | Its office in Brussels (shared Tyrol–South Tyrol–Trentino office) |

Germany has been researched already (`docs/sources.md`, groups A–D). For Germany, search the **people** and **career** rows; for all other communities, search every row.

The names in this table are search targets, not verified facts. Every one must be checked (step 3) before it is recorded.

## 3. How a search is done

For each cell (community × need):

1. **Search** in German, English and French, with queries like:
   - `<organisation> Brüssel Veranstaltungen`, `<organisation> Brussels events`, `<organisation> Bruxelles événements`
   - `Stammtisch Brüssel <community>`, `junge <Österreicher|Schweizer|Deutsche> Brüssel`, `young professionals Brussels <community>`
   - `Alumni Brüssel Regionalgruppe <foundation or university>`
   - `trainees Brussels events`, `stagiaires Bruxelles événements`, `Praktikanten Brüssel Treffen`
2. **Open the event page itself** (not a search snippet). A hit must show **upcoming, dated events** in Brussels. If it has only reports of past events, record it as "no calendar".
3. **Check the hard rules** (framework §5.0 and the project rules):
   - public, with no newsletter subscription, login or membership needed to see the events
   - not a church, not a general Brussels venue, not a local group of a political party
   - in the Brussels-Capital Region
   - no block: if the page answers 403 or shows bot protection, record "blocked" and stop. Never work around it.
4. **Check robots.txt** with our own implementation (`scrapers/robots.ts`, RFC 9309), not with Python's robotparser.
5. **Take a sample**: the last 10–20 events (upcoming plus archive). Apply gates G1–G8 by hand and note how many pass (C1) and how many per month (C2).
6. **Note the format**: iCal, RSS, JSON-LD, API, a shared portal (like the state registration portal), or HTML only (C5, C7).
7. **Note co-organisers and venues** named in the events: they are new search targets (snowballing). Event texts already name ELNET, the German Embassy together with the Goethe-Institut, and an MEP's office.

Searches use the web search tool (standard mode first, extended mode for niche or hard-to-find organisers) and read pages through the web-fetch agent. Nothing is scraped during a search.

## 4. How results are recorded

Every checked organiser goes into `docs/sources.md`, in the section for its community, with one row:

| Organiser | Community | Need | Event page | Format | Sample (C1 / C2) | Rules check | Status | Checked |
|---|---|---|---|---|---|---|---|---|

Status is one of:
- **candidate**: passes the rules; waiting for the maintainer's decision
- **no calendar**
- **blocked**
- **not located**
- **out of scope** (with the reason)

Then it follows the entry rule (framework §5.2): adapter, watchlist, manual entries from public invitations, or `considered.ts`.

Candidates the maintainer approves first go on the **watchlist** for a few nights. The nightly run on GitHub's servers then shows whether the site is reachable from there before an adapter is written.

## 5. Order of work

1. People and career, international and English-language: trainee associations, traineeship alumni, young-professional networks. The secondary groups come later (step 5).
2. People and career, Germany.
3. Evening culture, international: cultural institutes, held to the secondary bar above (done 2026-11-28: relevant events as manual entries, no adapters).
4. All needs, Austria; then Switzerland; then the smaller German-speaking communities.
5. Secondary international groups (alumni chapters, open international gatherings), held to the stricter bar above. (Done 2026-11-28: alumni chapters run events for their own alumni, so they are out of scope; open gatherings are weekly routines or one-offs, so they come in as manual entries.)
6. Co-organisers and venues collected in step 3.7.

Re-run the search for a community when its sources go quiet (no shown events for a month) or once per cohort (February/March and September/October), when new groups and new trainees arrive.

## 6. Suggestions from trainees

Trainees know events we miss. Suggesting one has to be very easy: no account, works on a phone. Decided 2026-11-28; **live since 2026-11-29** at [forms.gle/gTjFpuH1btkC8G6w8](https://forms.gle/gTjFpuH1btkC8G6w8) (Google Form owned by the maintainer; the link is set in `src/pages/sources.astro`).

- **A hosted form** on a no-login form service, set up by the maintainer (e.g. Google Forms or Microsoft Forms). It has two fields:
  1. *Link to the event or the organiser's event page* (required)
  2. *What makes it worth it for trainees?* (optional)

  It asks for no personal data. In the form settings, sign-in and e-mail collection stay off.
- **One button on the Sources page**, next to the coverage overview: "Know an organiser or event we're missing? Suggest it". It sits under a short note naming the form service and saying that no personal data is asked for.
- **Review:** the maintainer goes through the responses.
  - A link to a single, publicly posted event that passes the gates becomes a manual entry.
  - A link to an organiser goes through steps 2–7 of this protocol like any other candidate.
  - A suggestion is not an instruction. It is checked against the same rules as everything else.
