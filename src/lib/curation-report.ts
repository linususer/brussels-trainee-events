import { isAllDay, type Category, type Event, type EventInput } from './event';
import { curate, dropReason } from './curate';
import { baseFeeds, eventsForFeed } from './feeds';

/**
 * What the nightly run records about curation (framework "Decisions (v1)" 5):
 * the verdicts (committed as data/curation.json, so every nightly diff shows what
 * changed), a summary for the run page, and warnings that catch an adapter breaking
 * behind the gates (a time-parsing bug would otherwise look like "all daytime events").
 */

export interface VerdictEntry {
  id: string;
  source: string;
  start: string;
  title: string;
  show: boolean;
  /** First failed gate and its reason, e.g. "G7: weekday start 10:30, before 17:00 (Tue 10:30)". */
  reason?: string;
  /** Unclassified events are listed every night: they point at gaps in classify.ts. */
  unclassified?: true;
}

/** Sorted by id so the committed file changes only where verdicts change. */
export function verdictEntries(upcomingEvents: Event[]): VerdictEntry[] {
  return upcomingEvents
    .map((e) => {
      const v = curate(e);
      const reason = dropReason(e, v);
      return {
        id: e.id,
        source: e.source,
        start: e.start,
        title: e.title,
        show: v.show,
        ...(reason ? { reason } : {}),
        ...(e.categories.length === 0 ? { unclassified: true as const } : {}),
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Trainees' needs (framework §1) and the categories that serve them. */
export const NEEDS = {
  people: ['networking', 'party'],
  career: ['career'],
  city: ['culture', 'christmas-market', 'sport'],
  insight: ['policy'],
} as const satisfies Record<string, readonly Category[]>;
/** Needs that should never be empty for two weeks: what trainees come for first (framework §1). */
export const WATCHED_NEEDS: (keyof typeof NEEDS)[] = ['people', 'city'];

const share = (n: number, of: number) => (of ? n / of : 0);
const pct = (x: number) => `${Math.round(x * 100)} %`;
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Monday of the week (Brussels wall-clock dates). */
const weekOf = (day: string) => {
  const d = new Date(`${day}T00:00:00Z`);
  return addDays(day, -((d.getUTCDay() + 6) % 7));
};

/** Days with more than 3 and weeks with more than 12 shown events, per feed: the trigger for the attention budget (§4). */
export function budgetCounts(shown: Event[]): { feed: string; days: number; weeks: number }[] {
  return baseFeeds.map((feed) => {
    const perDay = new Map<string, number>();
    const perWeek = new Map<string, number>();
    for (const e of eventsForFeed(shown, feed)) {
      const day = e.start.slice(0, 10);
      perDay.set(day, (perDay.get(day) ?? 0) + 1);
      perWeek.set(weekOf(day), (perWeek.get(weekOf(day)) ?? 0) + 1);
    }
    return { feed, days: [...perDay.values()].filter((n) => n > 3).length, weeks: [...perWeek.values()].filter((n) => n > 12).length };
  });
}

/** Share of a source's events that are all-day or start at 00:00: a sudden rise means its time parsing broke. */
const timelessShare = (events: Pick<EventInput, 'source' | 'start'>[], source: string) => {
  const own = events.filter((e) => (e.source ?? 'manual') === source);
  return { n: own.length, share: share(own.filter((e) => isAllDay({ start: e.start }) || e.start.endsWith('T00:00')).length, own.length) };
};

export interface ReportInput {
  entries: VerdictEntry[];
  previousEntries: VerdictEntry[];
  /** Scraped events of this run and of the previous run (for the time-parsing check). */
  scraped: Pick<EventInput, 'source' | 'start'>[];
  previousScraped: Pick<EventInput, 'source' | 'start'>[];
  /** Events shown on the site (for the volume warning and the budget counts). */
  shown: Event[];
  today: string;
}

export function curationReport({ entries, previousEntries, scraped, previousScraped, shown, today }: ReportInput): { lines: string[]; warnings: string[] } {
  const warnings: string[] = [];
  const dropped = entries.filter((e) => !e.show);
  const byGate = new Map<string, number>();
  for (const e of dropped) {
    const gate = e.reason?.startsWith('hidden by hand') ? 'by hand' : (e.reason?.slice(0, 2) ?? '?');
    byGate.set(gate, (byGate.get(gate) ?? 0) + 1);
  }

  // Drops that are new since the last run: newly dropped, or a new event that is dropped.
  const before = new Map(previousEntries.map((e) => [e.id, e]));
  const newDrops = dropped.filter((e) => before.get(e.id)?.show !== false);

  // Fit rate per source, and the sanity check: a jump in the drop share by more than 50 points.
  const sources = [...new Set(entries.map((e) => e.source))].sort();
  const fit = sources.map((source) => {
    const own = entries.filter((e) => e.source === source);
    const ownBefore = previousEntries.filter((e) => e.source === source);
    const dropShare = share(own.filter((e) => !e.show).length, own.length);
    const dropBefore = share(ownBefore.filter((e) => !e.show).length, ownBefore.length);
    if (ownBefore.length >= 2 && own.length >= 2 && dropShare - dropBefore > 0.5) {
      warnings.push(`${source}: dropped share rose from ${pct(dropBefore)} to ${pct(dropShare)}: check the adapter before trusting the gates`);
    }
    return { source, shown: own.filter((e) => e.show).length, total: own.length };
  });

  // Sanity check: more than half of a source's events suddenly all-day or at 00:00.
  for (const source of [...new Set(scraped.map((e) => e.source ?? 'manual'))].sort()) {
    const now = timelessShare(scraped, source);
    const then = timelessShare(previousScraped, source);
    if (now.n >= 2 && now.share > 0.5 && then.share <= 0.5 && then.n > 0) {
      warnings.push(`${source}: ${pct(now.share)} of its events are now all-day or at 00:00 (was ${pct(then.share)}): time parsing broken?`);
    }
  }

  // Volume: fewer than 3 events shown in the next 14 days.
  const upcoming14 = shown.filter((e) => e.start.slice(0, 10) >= today && e.start.slice(0, 10) <= addDays(today, 14));
  const soon = upcoming14.length;
  if (soon < 3) warnings.push(`only ${soon} ${soon === 1 ? 'event' : 'events'} shown in the next 14 days`);
  // Mix: a core need with no event at all in the next 14 days (framework §1, §5.4), even if the total looks fine.
  for (const need of WATCHED_NEEDS) {
    const served: readonly Category[] = NEEDS[need];
    if (!upcoming14.some((e) => e.categories.some((c) => served.includes(c)))) {
      warnings.push(`no ${need} event (${NEEDS[need].join(', ')}) shown in the next 14 days: look for manual entries or new sources`);
    }
  }

  const budget = budgetCounts(shown).filter((b) => b.days || b.weeks);
  const unclassified = entries.filter((e) => e.unclassified);

  const lines = [
    '## Curation',
    `${entries.length - dropped.length} of ${entries.length} upcoming events shown; dropped by gate: ${[...byGate].map(([g, n]) => `${g} ${n}`).join(', ') || 'none'}.`,
    '',
    ...(warnings.length ? ['**Warnings**', ...warnings.map((w) => `- ⚠ ${w}`), ''] : []),
    `**New drops** (${newDrops.length})`,
    ...(newDrops.length ? newDrops.map((e) => `- ${e.start} ${e.title} (${e.source}): ${e.reason}`) : ['- none']),
    '',
    `**Unclassified** (${unclassified.length}; add keywords to classify.ts or label by manual entry)`,
    ...(unclassified.length ? unclassified.map((e) => `- ${e.start} ${e.title} (${e.source})`) : ['- none']),
    '',
    '**Fit rate per source** (shown / upcoming)',
    '| Source | Shown | Upcoming | Fit |',
    '|---|---|---|---|',
    ...fit.map((f) => `| ${f.source} | ${f.shown} | ${f.total} | ${pct(share(f.shown, f.total))} |`),
    '',
    budget.length
      ? `**Attention budget trigger:** ${budget.map((b) => `${b.feed}: ${b.days} days > 3, ${b.weeks} weeks > 12`).join('; ')}. Time to revisit framework §3.2/§4.`
      : 'Attention budget trigger: no feed has a day with more than 3 or a week with more than 12 events.',
    '',
  ];
  return { lines, warnings };
}
