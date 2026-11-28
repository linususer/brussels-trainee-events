import type { APIRoute, GetStaticPaths } from 'astro';
import { forCalendar, siteEvents, type ShownEvent } from '../../../lib/published';
import { toIcs } from '../../../lib/ics';
import { eventSlug } from '../../../lib/subscribe';

// One small calendar file per event for "add this event" (Apple, Outlook and Thunderbird open it directly).
export const getStaticPaths: GetStaticPaths = () =>
  siteEvents().map((event) => ({ params: { slug: eventSlug(event.id) }, props: { event } }));

export const GET: APIRoute = ({ props }) =>
  new Response(toIcs([forCalendar((props as { event: ShownEvent }).event)], new Date(), { name: (props as { event: ShownEvent }).event.title }), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
