import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eudAdapter, parseArticle, parseArticleList } from '../scrapers/adapters/eud';

// Europa-Union Brüssel news list and articles as of 2026-11-28.
const fixture = (name: string) => readFileSync(new URL(`./fixtures/eud-${name}.html`, import.meta.url), 'utf8');
const LIST = 'https://bruessel.europa-union.de/aktuelles';

describe('Europa-Union Brüssel', () => {
  it('lists articles with link, title and publication date', () => {
    const links = parseArticleList(fixture('list'), LIST);
    expect(links).toHaveLength(10);
    expect(links[0]).toEqual({
      url: 'https://bruessel.europa-union.de/aktuelles/view/meet-the-mep-mit-damian-boeselager-mdep-09122026-1730-lv-hessen',
      title: 'MEET THE MEP mit Damian Boeselager MdEP, 09.12.2026, 17:30, LV Hessen',
      published: '2026-11-28',
    });
  });

  it('takes the start time, not the doors-open time', () => {
    // "Einlass 17:00 Uhr, Beginn 17:30 Uhr"
    expect(parseArticle(fixture('mep-boeselager'), '2026-11-28')).toMatchObject({
      start: '2026-12-09T17:30',
      location: 'Vertretung des Landes Hessen bei der Europäischen Union, Rue Montoyer 21, 1000 Brüssel',
    });
    // "18.30 Uhr (Einlass ab 18.00 Uhr)"
    expect(parseArticle(fixture('estonia'), '2026-11-28')).toMatchObject({ start: '2026-12-01T18:30' });
    // "Einlass: 18:00 Uhr | Beginn: 18:30 Uhr", venue is a liaison office
    expect(parseArticle(fixture('mep-ecke'), '2026-08-25')).toMatchObject({
      start: '2026-09-07T18:30',
      location: 'Sachsen-Verbindungsbüro, Avenue d’Auderghem 67, Brüssel',
    });
  });

  it('skips reports and association news', () => {
    // Report published on 7 Nov about the event on 12 Oct (no year in the text either).
    expect(parseArticle(fixture('mep-sieper-report'), '2026-11-07')).toBeUndefined();
    // Federal congress in Königswinter: no dated event in Brussels.
    expect(parseArticle(fixture('koenigswinter'), '2026-10-26')).toBeUndefined();
  });

  it('builds events through the adapter interface', async () => {
    const articles: Record<string, string> = {
      'meet-the-mep-mit-damian-boeselager-mdep-09122026-1730-lv-hessen': 'mep-boeselager',
      'europa-im-gespraech-der-resilienztest-der-union-diskussion-mit-estlands-staendiger-vertreterin-bei-der-eu-kyllike-sillaste-elling-1': 'estonia',
      'meet-the-mep-mit-lukas-sieper-mdep-12102026-1830-lv-nrw': 'mep-sieper-report',
      'meet-the-mep-mit-matthias-ecke-mdep-07092026-1830-lv-sachsen': 'mep-ecke',
    };
    const adapter = eudAdapter({ id: 'eud-bxl', organiser: 'Europa-Union Brüssel', country: 'DE', listUrl: LIST });
    const events = await adapter.fetch({
      // Every other article is served as a news item without an event.
      get: async (url) => (url === LIST ? fixture('list') : fixture(articles[url.split('/').pop()!] ?? 'koenigswinter')),
    });
    expect(events.map((e) => e.start)).toEqual(['2026-12-09T17:30', '2026-12-01T18:30', '2026-09-07T18:30']);
    expect(events[0]).toMatchObject({
      id: 'eud-bxl:meet-the-mep-mit-damian-boeselager-mdep-09122026-1730-lv-hessen',
      title: 'MEET THE MEP mit Damian Boeselager MdEP',
      country: 'DE',
      registration: 'required',
      source: 'eud-bxl',
    });
    expect(events[0].categories).toContain('career');
    expect(events[1].categories).toContain('policy');
  });
});
