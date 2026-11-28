import { loadEvents } from './load';
import { upcoming } from './merge';
import { curate, type Verdict } from './curate';
import { isAllDay, type Event } from './event';

/** An event that passed curation, with what the site and calendars show about it. */
export type ShownEvent = Event & Pick<Verdict, 'note' | 'receptionStart'>;

export interface Assessed {
  event: Event;
  verdict: Verdict;
}

const assess = (events: Event[]): Assessed[] => events.map((event) => ({ event, verdict: curate(event) }));

const shown = (list: Assessed[]): ShownEvent[] =>
  list
    .filter((a) => a.verdict.show)
    .map(({ event, verdict }) => ({
      ...event,
      ...(verdict.note ? { note: verdict.note } : {}),
      ...(verdict.receptionStart ? { receptionStart: verdict.receptionStart } : {}),
    }));

/** Formats a price for display: "Free" or "€6.50". */
export const priceText = (price: number) => (price === 0 ? 'Free' : `€${price.toFixed(2).replace(/\.00$/, '')}`);

/**
 * The event as calendar apps get it: the entry starts at the reception when the reception
 * exception applied, and the description starts with the note and the price.
 */
export function forCalendar(e: ShownEvent): Event {
  const start = e.receptionStart && !isAllDay(e) ? `${e.start.slice(0, 10)}T${e.receptionStart}` : e.start;
  const end = e.end && e.end > start ? e.end : undefined;
  const price = e.price === undefined ? undefined : `Price: ${priceText(e.price)}`;
  const description = [e.note, price, e.description].filter(Boolean).join('\n\n') || undefined;
  return { ...e, start, end, description };
}

const today = () => new Date().toISOString().slice(0, 10);

/** Upcoming events with their curation verdict, shown or not (sources page, reports). */
export function assessedSiteEvents(): Assessed[] {
  return assess(upcoming(loadEvents(), today()));
}

/** Events in calendar feeds: everything from 30 days ago on, so recent entries don't vanish at once. */
export function feedEvents(): ShownEvent[] {
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  return shown(assess(upcoming(loadEvents(), since)));
}

/** Events shown on the site and offered as single-event files. */
export function siteEvents(): ShownEvent[] {
  return shown(assessedSiteEvents());
}
