import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { curate, dropReason } from '../src/lib/curate';
import { classify } from '../src/lib/classify';
import { EventSchema, type Event, type EventInput } from '../src/lib/event';

/**
 * Real events from the git history of data/scraped.json (34 events, Nov 2026 to Mar 2027,
 * without the removed parish source). Adapters classify from the full event page, while
 * scraped.json keeps a teaser, so the stored labels are kept and today's rules only add
 * to them (the YPFP Ambassador Series was stored unclassified).
 */
const history: Event[] = (JSON.parse(readFileSync(new URL('./fixtures/curation-history.json', import.meta.url), 'utf8')) as EventInput[]).map(
  (r) => {
    const now = classify({ title: r.title, description: r.description, labels: r.labels });
    return EventSchema.parse({ ...r, categories: [...new Set([...(r.categories ?? []), ...now.categories])] });
  },
);
const find = (title: string) => {
  const e = history.find((x) => x.title.startsWith(title));
  if (!e) throw new Error(`not in fixture: ${title}`);
  return e;
};
const firstFailed = (e: Event) => curate(e).gates.find((g) => !g.pass);

let n = 0;
const ev = (over: Partial<EventInput>): Event =>
  EventSchema.parse({ id: `t:${n++}`, title: 'Event', organiser: 'Org', url: 'https://org.example/e', location: 'Rue Belliard 60, 1040 Brussels', categories: ['networking'], ...over } as EventInput);

describe('calibration set (framework §7)', () => {
  it.each([
    ['YPFP Christmas Pub Quiz'],
    ['YPFP Ambassador Series'],
    ['An evening with David Van Reybrouck'],
    ['Lesung mit Klopstock'],
    ['Filmvorführung "Ash and Crayons"'],
    ['Die GAP nach 2027'],
    ['Food Stories'],
    ['Lunchtime tour - Preparation'],
    // "This policymakers' dinner …": a dinner counts as the social part (maintainer, 2026-11-29).
    ['From satellites to policy'],
  ])('shows %s', (title) => {
    expect(curate(find(title)).show).toBe(true);
  });

  it.each([
    ['Visite Découverte - December', 'G2', /full/],
    ['Bridging Innovation Gaps', 'G7', /longer than 60 min or past 14:00/],
    ['From conditionality to safeguards', 'G7', /longer than 60 min or past 14:00/],
    ['Advancing the Global Gateway', 'G7', /before 17:00/],
    ['Debriefing zum Europäischen Rat', 'G7', /16:30, before 17:00/],
    ['European perspectives on German rearmament', 'G7', /before 17:00/],
    ['EU-India Climate Expert Workshop', 'G7', /before 17:00/],
    ['Investing in the future of Ukraine', 'G7', /before 17:00/],
    ['Keeping Europe on the global battery map', 'G7', /all-day.*no time found/],
  ])('drops %s at %s', (title, gate, reason) => {
    const e = find(title);
    expect(curate(e).show).toBe(false);
    expect(firstFailed(e)).toMatchObject({ id: gate, reason: expect.stringMatching(reason) });
  });

  it('keeps every verdict on record (a rule change must update this deliberately)', () => {
    const verdicts = history.map((e) => `${e.start} ${e.title.slice(0, 50)} → ${dropReason(e, curate(e)) ?? 'show'}`);
    expect(verdicts).toMatchSnapshot();
  });
});

describe('G7 free time', () => {
  it('drops weekday events before 17:00 and keeps them from 17:00', () => {
    expect(curate(ev({ start: '2026-12-01T16:59' })).show).toBe(false); // Tuesday
    expect(curate(ev({ start: '2026-12-01T17:00' })).show).toBe(true);
    expect(curate(ev({ start: '2026-12-05T10:00' })).show).toBe(true); // Saturday
  });

  it.each([
    ['12:00', '13:00', true],
    ['13:00', '14:00', true],
    ['13:00', '14:15', false],
    ['11:30', '12:30', false],
    ['12:30', '14:30', false],
  ])('lunchtime %s–%s → %s', (from, to, shown) => {
    expect(curate(ev({ start: `2026-12-01T${from}`, end: `2026-12-01T${to}` })).show).toBe(shown);
  });

  it('needs a known end and an EU-quarter venue for the lunchtime exception', () => {
    expect(firstFailed(ev({ start: '2026-12-01T12:15' }))).toMatchObject({ reason: 'lunchtime slot with unknown end' });
    expect(firstFailed(ev({ start: '2026-12-01T12:15', end: '2026-12-01T13:00', location: undefined }))).toMatchObject({
      reason: 'lunchtime slot with unknown venue',
    });
    expect(firstFailed(ev({ start: '2026-12-01T12:15', end: '2026-12-01T13:00', location: 'Grand-Place, 1000 Bruxelles' }))).toMatchObject({
      reason: 'lunchtime slot outside the EU quarter',
    });
  });

  it('keeps earlier events for their reception', () => {
    const manual = curate(ev({ start: '2026-12-01T15:00', receptionStart: '18:30' }));
    expect(manual).toMatchObject({ show: true, note: 'Join for the reception at 18:30', receptionStart: '18:30' });
    const text = curate(ev({ start: '2026-12-01T16:00', description: 'Panel, followed by drinks. Empfang ab 18:30 Uhr.' }));
    expect(text).toMatchObject({ show: true, receptionStart: '18:30' });
    const after = curate(ev({ start: '2026-12-01T15:00', end: '2026-12-01T19:00', description: 'Debate followed by a reception.' }));
    expect(after).toMatchObject({ show: true, note: 'Join for the reception at the end (until 19:00)' });
    // A reception that ends before 18:30 is still during the working day.
    expect(curate(ev({ start: '2026-12-01T15:00', end: '2026-12-01T18:00', description: 'Followed by a reception.' })).show).toBe(false);
  });

  it('keeps weekday all-day events only for open-access formats or when they include a weekend', () => {
    expect(curate(ev({ start: '2026-12-01', title: 'Photo exhibition', categories: ['culture'] })).show).toBe(true);
    expect(curate(ev({ start: '2026-12-01', title: 'Annual conference', categories: ['policy', 'networking'] })).show).toBe(false);
    expect(curate(ev({ start: '2026-12-04', end: '2026-12-06', title: 'Conference', categories: ['networking'] })).show).toBe(true);
  });
});

describe('G8 added value', () => {
  const evening = { start: '2026-12-01T19:00' };
  it('drops unclassified events and keeps people, career and city formats', () => {
    expect(firstFailed(ev({ ...evening, categories: [] }))).toMatchObject({ id: 'G8', reason: expect.stringMatching(/unclassified/) });
    expect(curate(ev({ ...evening, categories: ['career'] })).show).toBe(true);
    expect(curate(ev({ ...evening, categories: ['culture'] })).show).toBe(true);
  });

  it('keeps a policy talk only with a social part or a young-professional audience', () => {
    expect(curate(ev({ ...evening, categories: ['policy'], description: 'A debate on enlargement.' })).show).toBe(false);
    expect(curate(ev({ ...evening, categories: ['policy'], description: 'A debate, then drinks.' })).show).toBe(true);
    expect(curate(ev({ ...evening, categories: ['policy'], description: "This policymakers' dinner brings together decision-makers." })).show).toBe(true);
    expect(curate(ev({ ...evening, categories: ['policy'], description: 'For trainees and young professionals.' })).show).toBe(true);
    // A manual reception time is a social part too.
    expect(curate(ev({ start: '2026-12-01T15:00', categories: ['policy'], receptionStart: '18:30' })).show).toBe(true);
  });

  it('drops work formats', () => {
    expect(firstFailed(ev({ ...evening, title: 'EU-India Climate Expert Workshop', categories: ['policy'] }))).toMatchObject({
      id: 'G8',
      reason: 'work format',
    });
  });
});

describe('other gates', () => {
  const evening = { start: '2026-12-01T19:00' };
  it.each<[string, Partial<EventInput>]>([
    ['G1', { location: 'Online' }],
    ['G2', { description: 'This event is fully booked.' }],
    ['G2', { status: 'full' as const }],
    ['G2', { title: 'Mitgliederversammlung' }],
    ['G3', { description: 'We meet every Friday at Place Lux.' }],
    ['G4', { title: 'CANCELLED: Christmas drinks' }],
    ['G4', { status: 'cancelled' as const }],
    ['G5', { title: 'Webinar: careers in the EU', categories: ['career'] }],
    ['G6', { url: undefined }],
  ])('%s drops %j', (gate, over) => {
    const e = ev({ ...evening, ...over });
    expect(curate(e).show).toBe(false);
    expect(firstFailed(e)?.id).toBe(gate);
  });

  it('does not take every mention of a date change for a cancellation', () => {
    expect(curate(ev({ ...evening, description: 'Moved from 12 November to 15 December.' })).show).toBe(true);
  });
});

describe('manual overrides', () => {
  it('show: true keeps an event the gates would drop; hide drops it with the reason', () => {
    const daytime = { start: '2026-12-01T10:00' };
    expect(curate(ev({ ...daytime, show: true })).show).toBe(true);
    const hidden = ev({ start: '2026-12-01T19:00', hide: 'duplicate of the NRW entry' });
    expect(curate(hidden).show).toBe(false);
    expect(dropReason(hidden, curate(hidden))).toBe('hidden by hand: duplicate of the NRW entry');
  });
});
