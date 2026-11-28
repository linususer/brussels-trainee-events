/**
 * Runs every adapter in scrapers/sources.ts and writes data/scraped.json,
 * then re-checks the watchlist (sources without automation) for changes.
 * A failing source keeps its previously scraped events, so one broken site
 * does not wipe its entries from the overview.
 */
import { appendFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { sources } from '../scrapers/sources';
import { politeGet } from '../scrapers/http';
import { runWatch } from '../scrapers/watch';
import { KEEP_DAYS, failingDays, isFailing, keepPrevious, nextFailure, type Failure } from '../scrapers/failures';
import type { FetchContext } from '../scrapers/types';
import type { EventInput } from '../src/lib/event';
import { loadEvents } from '../src/lib/load';
import { upcoming } from '../src/lib/merge';
import { curate } from '../src/lib/curate';
import { curationReport, verdictEntries, type VerdictEntry } from '../src/lib/curation-report';

const OUT = resolve(import.meta.dirname, '../data/scraped.json');
/** Curation verdicts of the upcoming events; committed, so each nightly diff shows what changed. */
const CURATION = resolve(import.meta.dirname, '../data/curation.json');
/** When events were last collected; shown on the start page. */
const META = resolve(import.meta.dirname, '../data/last-fetch.json');

const ctx: FetchContext = {
  async get(url) {
    const res = await politeGet(url);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    return res.text();
  },
};

const previous: EventInput[] = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
const prevMeta: { fetchedAt?: string; failures?: Partial<Failure>[] } = existsSync(META) ? JSON.parse(readFileSync(META, 'utf8')) : {};
const prevFailures = new Map((prevMeta.failures ?? []).map((f) => [f.source, f]));
const today = new Date().toISOString().slice(0, 10);
const result: EventInput[] = [];
let failures = 0;
const report: string[] = [];
const failed: Failure[] = [];

for (const source of sources) {
  try {
    const events = await source.fetch(ctx);
    console.log(`✔ ${source.id}: ${events.length} events`);
    report.push(`| ✔ | ${source.id} | ${events.length} | |`);
    result.push(...events);
  } catch (err) {
    // One failed run is a retry; from the second in a row the source counts as failing.
    // Its previous events are kept for at most KEEP_DAYS days of continuous failure.
    const message = (err as Error).message;
    const failure = nextFailure(prevFailures.get(source.id), source.id, message.slice(0, 200), today, prevMeta.fetchedAt?.slice(0, 10));
    failed.push(failure);
    if (isFailing(failure)) failures++;
    const keep = keepPrevious(failure, today);
    const kept = keep ? previous.filter((e) => e.source === source.id) : [];
    const days = failingDays(failure, today);
    const state = isFailing(failure) ? `✘ failing for ${days} ${days === 1 ? 'day' : 'days'} (${failure.runs} runs)` : '↻ failed once, retry next run';
    const keptNote = keep ? `${kept.length} (kept)` : `0 (kept events expired after ${KEEP_DAYS} days)`;
    console.error(`${isFailing(failure) ? '✘' : '↻'} ${source.id}: ${message} (${keptNote})`);
    report.push(`| ${isFailing(failure) ? '✘' : '↻'} | ${source.id} | ${keptNote} | ${state}: ${message.replace(/\|/g, '/')} |`);
    result.push(...kept);
  }
}

writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
// Which sources failed and why, readable without access to the CI logs.
// `failed` counts sources failing two runs in a row or longer; `failures` also lists first-time failures (runs: 1).
writeFileSync(META, JSON.stringify({ fetchedAt: new Date().toISOString(), sources: sources.length, failed: failures, failures: failed }, null, 2) + '\n');
console.log(`Wrote ${result.length} events from ${sources.length} sources to data/scraped.json`);
if (sources.length === 0) console.log('No sources configured yet: add some in scrapers/sources.ts.');

// Curation verdicts for everything the site would show (scraped plus manual entries).
const previousEntries: VerdictEntry[] = existsSync(CURATION) ? JSON.parse(readFileSync(CURATION, 'utf8')) : [];
const upcomingEvents = upcoming(loadEvents(), today);
const entries = verdictEntries(upcomingEvents);
writeFileSync(CURATION, JSON.stringify(entries, null, 2) + '\n');
const curation = curationReport({
  entries,
  previousEntries,
  scraped: result,
  previousScraped: previous,
  shown: upcomingEvents.filter((e) => curate(e).show),
  today,
});
console.log(`Curation: ${entries.filter((e) => e.show).length} of ${entries.length} upcoming events shown`);
for (const w of curation.warnings) console.warn(`⚠ ${w}`);

const watchItems = process.argv.includes('--no-watch') ? undefined : await runWatch();

// In GitHub Actions, add a readable summary to the run page.
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    `## Event fetch`,
    `${result.length} events from ${sources.length} sources, ${failures} failing (two runs in a row or more), ${failed.length - failures} to retry.`,
    '',
    '| | Source | Events | Note |',
    '|---|---|---|---|',
    ...report,
    '',
    ...curation.lines,
  ];
  if (watchItems) {
    lines.push('## Watchlist', watchItems.length ? watchItems.map((i) => `- ${i}`).join('\n') : 'Nothing new.', '');
  }
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
}
process.exitCode = failures > 0 ? 1 : 0;
