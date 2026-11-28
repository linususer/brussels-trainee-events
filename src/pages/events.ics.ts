import type { APIRoute } from 'astro';
import { feedEvents, forCalendar } from '../lib/published';
import { toIcs } from '../lib/ics';
import { feedDescription, feedTitle } from '../lib/feeds';

// Original feed address, kept so existing subscriptions keep working (same as /calendar/all.ics).
export const GET: APIRoute = () =>
  new Response(toIcs(feedEvents().map(forCalendar), new Date(), { name: feedTitle('all'), description: feedDescription('all') }), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
