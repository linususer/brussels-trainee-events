import ical, { type VEvent } from 'node-ical';
import type { EventInput } from '../../src/lib/event';
import { classify } from '../../src/lib/classify';
import { inBrussels } from '../../src/lib/location';
import { parseIcs } from './ical';
import { sourceInfo, type Adapter, type SourceDefaults } from '../types';

/**
 * Luma calendars (luma.com). Every calendar's "Add iCal Subscription" button offers
 * `https://api.luma.com/ics/get?entity=calendar&id=<calendar id>`, with past and
 * upcoming events, UTC times, venue and coordinates. Luma-specific clean-up on top
 * of `parseIcs`:
 *
 * - DESCRIPTION is boilerplate ("Get up-to-date information at: <link> … Hosted by …"):
 *   the link becomes the event URL, the text is dropped, and labels come from the
 *   title only, so venue names in the address can't trigger labels.
 * - Only events in Brussels are kept. The address decides when it is clear; otherwise
 *   the coordinates (GEO) decide, so day trips (Hallerbos, Dinant) are dropped.
 *   Online events carry a Luma URL as location and are dropped too.
 * - Events are booked through Luma, so registration is required.
 */

// Bounding box of the Brussels-Capital Region. Slightly larger than the region at its
// corners, which is why it is only used when the address itself is not conclusive.
const BRUSSELS_BOX = { latMin: 50.763, latMax: 50.914, lonMin: 4.244, lonMax: 4.482 };

const inBox = (geo: { lat: number; lon: number }) =>
  geo.lat >= BRUSSELS_BOX.latMin && geo.lat <= BRUSSELS_BOX.latMax && geo.lon >= BRUSSELS_BOX.lonMin && geo.lon <= BRUSSELS_BOX.lonMax;

const LUMA_LINK = /https:\/\/luma\.com\/[A-Za-z0-9-]+/;

export function parseLuma(body: string, src: SourceDefaults): EventInput[] {
  const geoById = new Map<string, { lat: number; lon: number }>();
  for (const c of Object.values(ical.sync.parseICS(body))) {
    const ev = c as VEvent & { geo?: { lat: number; lon: number } };
    if (ev?.type === 'VEVENT' && ev.uid && ev.geo) geoById.set(`${src.id}:${ev.uid}`, ev.geo);
  }

  return parseIcs(body, src).flatMap((e) => {
    if (/^test event$/i.test(e.title)) return [];
    const location = e.location;
    if (!location || /^https?:\/\//.test(location)) return [];
    const where = inBrussels(location);
    const geo = geoById.get(e.id);
    if (where === 'no' || (where === 'unknown' && !(geo && inBox(geo)))) return [];
    return [
      {
        ...e,
        url: e.description?.match(LUMA_LINK)?.[0] ?? e.url,
        description: undefined,
        ...classify({ title: e.title }),
        registration: 'required' as const,
      },
    ];
  });
}

/** Adapter for a public Luma calendar, read through its iCal feed. */
export function lumaAdapter(src: SourceDefaults & { calendarId: string }): Adapter {
  const url = `https://api.luma.com/ics/get?entity=calendar&id=${src.calendarId}`;
  return {
    id: src.id,
    organiser: src.organiser,
    info: sourceInfo(src),
    fetch: async (ctx) => parseLuma(await ctx.get(url), src),
  };
}
