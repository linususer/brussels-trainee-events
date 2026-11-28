import type { Category, Event } from './event';

/**
 * Event groups people choose from when subscribing. Every combination of
 * groups is published as its own feed, so any selection is one subscription.
 */
export const GROUPS = {
  social: {
    name: 'Networking & social',
    description: 'Networking evenings, receptions, career events, Christmas markets and sport.',
    categories: ['networking', 'career', 'party', 'christmas-market', 'sport'],
  },
  culture: {
    name: 'Culture',
    description: 'Exhibitions, films, concerts, readings and guided tours.',
    categories: ['culture'],
  },
  policy: {
    name: 'Policy talks',
    description: 'Panels, debates and conferences on EU politics.',
    categories: ['policy'],
  },
} as const satisfies Record<string, { name: string; description: string; categories: readonly Category[] }>;

export type GroupId = keyof typeof GROUPS;
export const groupIds = Object.keys(GROUPS) as GroupId[];

/**
 * `all` or groups joined by `-` in fixed order, e.g. `social-culture`. Feeds with
 * `-afterwork` appended are kept for existing subscriptions: since curation v1 every
 * feed holds only events outside work hours, so they serve the same events as their base.
 */
export type FeedId = string;

const AFTERWORK = '-afterwork';

/** Splits a feed id into its group part and whether it is a legacy `-afterwork` alias. */
export function parseFeed(feed: FeedId): { base: string; afterWork: boolean } {
  return feed.endsWith(AFTERWORK) ? { base: feed.slice(0, -AFTERWORK.length), afterWork: true } : { base: feed, afterWork: false };
}

/** Feed id for a selection of groups (all or none means `all`). */
export function feedForSelection(selected: readonly GroupId[]): FeedId {
  const chosen = groupIds.filter((g) => selected.includes(g));
  return chosen.length === 0 || chosen.length === groupIds.length ? 'all' : chosen.join('-');
}

export function groupsOfFeed(feed: FeedId): GroupId[] {
  const { base } = parseFeed(feed);
  return base === 'all' ? [...groupIds] : (base.split('-') as GroupId[]);
}

/** Feeds offered for subscription: `all` plus every non-empty proper subset of groups. */
export const baseFeeds: FeedId[] = [
  'all',
  ...Array.from({ length: 2 ** groupIds.length - 2 }, (_, i) => groupIds.filter((_, bit) => ((i + 1) >> bit) & 1).join('-')),
];

/** All published feeds: the base feeds plus their `-afterwork` aliases (same URLs as before curation v1). */
export const feedIds: FeedId[] = [...baseFeeds, ...baseFeeds.map((f) => f + AFTERWORK)];

export function eventsForFeed(events: Event[], feed: FeedId): Event[] {
  const { base } = parseFeed(feed);
  if (base === 'all') return events;
  const cats = groupsOfFeed(feed).flatMap((g) => GROUPS[g].categories as readonly Category[]);
  return events.filter((e) => e.categories.some((c) => cats.includes(c)));
}

export function feedName(feed: FeedId): string {
  const { base } = parseFeed(feed);
  return base === 'all' ? 'Everything' : groupsOfFeed(feed).map((g) => GROUPS[g].name).join(' + ');
}

/** Calendar name shown in calendar apps. */
export const feedTitle = (feed: FeedId) => (parseFeed(feed).base === 'all' ? 'Brussels trainee events' : `Brussels trainee events: ${feedName(feed)}`);

export function feedDescription(feed: FeedId): string {
  const { base } = parseFeed(feed);
  const text =
    base === 'all' ? 'All events: networking, careers, culture, policy talks and more.' : groupsOfFeed(feed).map((g) => GROUPS[g].description).join(' ');
  return `${text} Only events you can attend after work, at lunchtime or at weekends.`;
}

/** Which group a category filter on the events page corresponds to (for "subscribe to this"). */
export function feedForCategory(category: string): FeedId {
  const group = groupIds.find((g) => (GROUPS[g].categories as readonly string[]).includes(category));
  return group ?? 'all';
}
