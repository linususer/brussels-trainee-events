import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lumaAdapter, parseLuma } from '../scrapers/adapters/luma';

// ECTA's public Luma calendar feed as of 2026-11-28 (80 events since April 2026).
const body = readFileSync(new URL('./fixtures/luma-ecta.ics', import.meta.url), 'utf8');
const src = { id: 'ecta', organiser: 'European Commission Trainees Association (ECTA)', group: 'network' as const };
const events = parseLuma(body, src);
const byTitle = (t: string) => events.find((e) => e.title === t);

describe('parseLuma', () => {
  it('reads times in Brussels time, venue and the Luma event link', () => {
    expect(byTitle('🍻 Pub Quiz')).toMatchObject({
      start: '2026-11-30T19:00',
      end: '2026-11-30T22:00',
      location: 'Rue Archimède 34, 1000 Bruxelles, Belgium',
      url: 'https://luma.com/4du72pso',
      categories: ['networking'],
      registration: 'required',
      source: 'ecta',
    });
  });

  it('handles summer time', () => {
    expect(byTitle('1st PLUX Night')).toMatchObject({ start: '2026-10-01T19:00', end: '2026-10-02T00:00' });
  });

  it('drops the boilerplate description and leaves internal formats unclassified', () => {
    expect(byTitle('🍻 Pub Quiz')!.description).toBeUndefined();
    // Internal ECTA formats get no label from the title, so the added-value gate can drop them.
    expect(byTitle('Meet the ECTA Board Candidates')?.categories).toEqual([]);
  });

  it('keeps Brussels events and drops online events and trips outside Brussels', () => {
    expect(events).toHaveLength(72);
    const titles = events.map((e) => e.title);
    expect(titles).not.toContain('Hike to Hallerbos'); // address unclear, coordinates outside the region
    expect(titles).not.toContain('Dinant Day Trip');
    expect(titles).not.toContain('ECTA Presentation'); // online: location is a Luma URL
    expect(titles).not.toContain('Test Event');
    expect(titles).toContain('Hike: Sonian Forest'); // starts in Uccle (1180)
  });

  it('works through the adapter interface with the calendar feed URL', async () => {
    let requested = '';
    const adapter = lumaAdapter({ ...src, calendarId: 'cal-nXiEKh722BM3u7L' });
    const result = await adapter.fetch({ get: async (url) => ((requested = url), body) });
    expect(requested).toBe('https://api.luma.com/ics/get?entity=calendar&id=cal-nXiEKh722BM3u7L');
    expect(result).toHaveLength(72);
  });
});
