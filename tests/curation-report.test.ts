import { describe, expect, it } from 'vitest';
import { budgetCounts, curationReport, verdictEntries, type VerdictEntry } from '../src/lib/curation-report';
import { EventSchema, type Event, type EventInput } from '../src/lib/event';

let n = 0;
const ev = (over: Partial<EventInput>): Event =>
  EventSchema.parse({ id: `s:${n++}`, title: 'Event', organiser: 'Org', url: 'https://o.example', source: 's', categories: ['networking'], start: '2026-12-01T19:00', ...over } as EventInput);
const entry = (over: Partial<VerdictEntry>): VerdictEntry => ({ id: 'x', source: 's', start: '2026-12-01T19:00', title: 'T', show: true, ...over });
const base = { previousEntries: [], scraped: [], previousScraped: [], shown: [], today: '2026-11-28' };

describe('verdictEntries', () => {
  it('records verdict, first failed gate and unclassified events, sorted by id', () => {
    const list = verdictEntries([ev({ id: 's:b', start: '2026-12-01T10:00' }), ev({ id: 's:a', categories: [] })]);
    expect(list.map((e) => e.id)).toEqual(['s:a', 's:b']);
    expect(list[0]).toMatchObject({ show: false, unclassified: true, reason: expect.stringMatching(/^G8: unclassified/) });
    expect(list[1]).toMatchObject({ show: false, reason: expect.stringMatching(/^G7: weekday start 10:00/) });
  });
});

describe('curationReport', () => {
  it('lists only drops that are new since the last run', () => {
    const entries = [entry({ id: 'old', show: false, reason: 'G7: x' }), entry({ id: 'new', show: false, reason: 'G2: y' })];
    const { lines } = curationReport({ ...base, entries, previousEntries: [entry({ id: 'old', show: false })] });
    expect(lines.join('\n')).toContain('**New drops** (1)');
    expect(lines.join('\n')).toContain('T (s): G2: y');
  });

  it('warns when a source suddenly drops far more of its events', () => {
    const prev = [entry({ id: 'a' }), entry({ id: 'b' })];
    const now = [entry({ id: 'a', show: false }), entry({ id: 'b', show: false })];
    expect(curationReport({ ...base, entries: now, previousEntries: prev }).warnings).toEqual(
      expect.arrayContaining([expect.stringMatching(/s: dropped share rose from 0 % to 100 %/)]),
    );
  });

  it('warns when a source suddenly has mostly all-day or midnight events', () => {
    const previousScraped = [{ source: 's', start: '2026-12-01T19:00' }, { source: 's', start: '2026-12-02T18:30' }];
    const scraped = [{ source: 's', start: '2026-12-01' }, { source: 's', start: '2026-12-02T00:00' }];
    expect(curationReport({ ...base, entries: [], scraped, previousScraped }).warnings).toEqual(
      expect.arrayContaining([expect.stringMatching(/time parsing broken/)]),
    );
  });

  it('warns when a core need has no event in the next two weeks', () => {
    const cultureOnly = [ev({ categories: ['culture'] }), ev({ start: '2026-12-02T19:00', categories: ['culture'] }), ev({ start: '2026-12-03T19:00', categories: ['policy'] })];
    const { warnings } = curationReport({ ...base, entries: [], shown: cultureOnly });
    expect(warnings).toEqual([expect.stringMatching(/^no people event \(networking, party\) shown in the next 14 days/)]);
    const mixed = [...cultureOnly, ev({ start: '2026-12-04T19:00', categories: ['party'] })];
    expect(curationReport({ ...base, entries: [], shown: mixed }).warnings).toEqual([]);
  });

  it('warns when few events are shown in the next two weeks', () => {
    expect(curationReport({ ...base, entries: [], shown: [ev({})] }).warnings).toContain('only 1 event shown in the next 14 days');
    const three = [ev({}), ev({ start: '2026-12-02T19:00', categories: ['culture'] }), ev({ start: '2026-12-03T19:00' })];
    expect(curationReport({ ...base, entries: [], shown: three }).warnings).toEqual([]);
  });
});

describe('budgetCounts', () => {
  it('counts days with more than 3 events per feed', () => {
    const day = [1, 2, 3, 4].map(() => ev({ start: '2026-12-01T19:00' }));
    const all = budgetCounts(day).find((b) => b.feed === 'all');
    expect(all).toEqual({ feed: 'all', days: 1, weeks: 0 });
    expect(budgetCounts(day).find((b) => b.feed === 'culture')).toEqual({ feed: 'culture', days: 0, weeks: 0 });
  });
});
