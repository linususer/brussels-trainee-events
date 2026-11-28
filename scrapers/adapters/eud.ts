import * as cheerio from 'cheerio';
import type { EventInput } from '../../src/lib/event';
import { classify } from '../../src/lib/classify';
import { inBrussels } from '../../src/lib/location';
import { parseDate } from './html';
import { htmlToText, summarize } from '../text';
import { sourceInfo, type Adapter, type SourceDefaults } from '../types';

/**
 * Europa-Union Deutschland, Verband Brüssel (TYPO3 news). Events are announced as
 * news articles; the date, time and venue are only in the article text, e.g.
 * "Mittwoch, 9. Dezember 2026, Einlass 17:00 Uhr, Beginn 17:30 Uhr Wo? Vertretung des
 * Landes Hessen …, Rue Montoyer 21, 1000 Brüssel". The list also has reports and
 * association news, so an article counts as an event only if its text has a date with
 * a year that is not before the article's publication date (reports are published after
 * the event) and a venue in Brussels right after that date.
 */

export interface ArticleLink {
  url: string;
  title: string;
  /** Publication date, `YYYY-MM-DD`. */
  published: string;
}

export function parseArticleList(html: string, base: string): ArticleLink[] {
  const $ = cheerio.load(html);
  return $('.news-list-view .article')
    .map((_, el) => {
      const a = $(el).find('h3 a').first();
      const href = a.attr('href');
      const published = $(el).find('time[datetime]').attr('datetime');
      if (!href || !published) return undefined;
      return { url: new URL(href, base).href, title: a.text().replace(/\s+/g, ' ').trim(), published };
    })
    .get();
}

// "9. Dezember 2026", "01. Dezember 2026", "09.12.2026"
const DATE = /\b(\d{1,2})\.\s?(?:(\d{1,2})\.|([A-Za-zÄäÖöÜüß]+)\s)\s?(\d{4})\b/;
// Start time, never the doors-open time ("Einlass 17:00 Uhr", "Einlass ab 18.00 Uhr").
const BEGINN = /Beginn:?\s*(\d{1,2})[:.](\d{2})/i;
const TIME = /(?<!Einlass:?\s(?:ab\s)?)\b(\d{1,2})[:.](\d{2})\s*Uhr/;
// Venue: from a representation, liaison office or street up to "Brüssel".
const VENUE = /(?:[\wÄÖÜäöüß-]*(?:Vertretung|Verbindungsbüro)|Rue |Avenue |Square |Place )[^|]{0,160}?Brüssel/;

export interface ArticleEvent {
  start: string;
  location: string;
  text: string;
}

export function parseArticle(html: string, published: string): ArticleEvent | undefined {
  const $ = cheerio.load(html);
  const text = htmlToText($('.news-text-wrap').first().html() ?? '');
  const date = DATE.exec(text);
  const day = date ? parseDate(date[0])?.slice(0, 10) : undefined;
  if (!date || !day || day < published) return undefined;

  const after = text.slice(date.index + date[0].length);
  const time = BEGINN.exec(after.slice(0, 120)) ?? TIME.exec(after.slice(0, 120));
  const venue = VENUE.exec(after.slice(0, 300))?.[0].replace(/\s+,/g, ',').replace(/^Wo\?\s*/, '').trim();
  if (!venue || inBrussels(venue) === 'no') return undefined;

  return { start: time ? `${day}T${time[1].padStart(2, '0')}:${time[2]}` : day, location: venue, text };
}

/** Titles repeat date, time and venue ("…, 09.12.2026, 17:30, LV Hessen"): keep the name. */
const cleanTitle = (title: string) => title.replace(/,\s*\d{1,2}\.\d{1,2}\.\d{4}.*$/, '').trim();

export function eudAdapter(src: SourceDefaults & { listUrl: string }): Adapter {
  return {
    id: src.id,
    organiser: src.organiser,
    info: sourceInfo(src),
    async fetch(ctx) {
      const events: EventInput[] = [];
      for (const link of parseArticleList(await ctx.get(src.listUrl), src.listUrl)) {
        const ev = parseArticle(await ctx.get(link.url), link.published);
        if (!ev) continue;
        const title = cleanTitle(link.title);
        events.push({
          id: `${src.id}:${new URL(link.url).pathname.split('/').pop()}`,
          title,
          start: ev.start,
          location: ev.location,
          organiser: src.organiser,
          country: src.country,
          url: link.url,
          description: summarize(ev.text),
          ...classify({ title, description: ev.text }),
          source: src.id,
        });
      }
      return events;
    },
  };
}
