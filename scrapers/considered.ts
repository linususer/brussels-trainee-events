import type { SourceGroup } from './types';

/**
 * Sources that were researched but are deliberately not tracked (neither
 * automated nor on the watchlist). Shown on the sources page so it is clear
 * they were considered. Details: docs/sources.md.
 */
export interface ConsideredSource {
  id: string;
  organiser: string;
  group: SourceGroup;
  reason: string;
  homepage?: string;
}

export const considered: ConsideredSource[] = [
  { id: 'ep-visits', organiser: 'European Parliament visitor offer', group: 'eu-institution', reason: 'Recurring tours and visits (e.g. lunchtime tours), not dated events', homepage: 'https://visiting.europarl.europa.eu/homepage/pagecontent/offer/lunchtime-tours.html' },
  { id: 'cor', organiser: 'European Committee of the Regions', group: 'eu-institution', reason: 'Connector built but paused for now (only exhibitions and flagship events would be shown)', homepage: 'https://cor.europa.eu/en/plenaries-events/upcoming-events' },
  { id: 'jef-europe', organiser: 'JEF Europe (Young European Federalists)', group: 'network', reason: 'Event calendar not maintained: newest entries are from 2022', homepage: 'https://jef.eu/events/' },
  { id: 'delors-centre', organiser: 'Jacques Delors Centre', group: 'think-tank', reason: 'Events take place in Berlin (Hertie School)', homepage: 'https://www.delorscentre.eu/en/events-at-the-jacques-delors-centre' },
  { id: 'debelux', organiser: 'AHK debelux (chamber of commerce)', group: 'business', reason: 'Mostly B2B webinars; only its receptions are relevant (enter by hand)', homepage: 'https://debelux.ahk.de/de/veranstaltungen' },
  { id: 'degb', organiser: 'Emmausgemeinde (Protestant parish)', group: 'community', reason: 'Church communities are out of scope', homepage: 'https://www.degb.be/termine' },
  { id: 'st-paulus', organiser: 'St. Paulus (Catholic parish)', group: 'community', reason: 'Church communities are out of scope' },
  { id: 'social-capital', organiser: 'Social Capital (communicators community)', group: 'network', reason: 'Aimed at communication professionals, not trainees', homepage: 'https://luma.com/socialcapitalbe' },
  { id: 'epso-events', organiser: 'EPSO / EU Careers events', group: 'eu-institution', reason: 'Few events in Brussels; most are online or at universities elsewhere (Europe Day is entered by hand)', homepage: 'https://eu-careers.europa.eu/en/events' },
  { id: 'gmf-ytn', organiser: 'Young Transatlantic Network (German Marshall Fund)', group: 'network', reason: 'Brussels chapter inactive', homepage: 'https://www.gmfus.org/young-transatlantic-network-future-leaders' },
  { id: 'at-kulturforum', organiser: 'Österreichisches Kulturforum Brüssel', group: 'culture', reason: 'robots.txt of bmeia.gv.at disallows automated access; relevant events are entered by hand', homepage: 'https://www.bmeia.gv.at/kf-bruessel/veranstaltungen' },
  { id: 'euregio-bxl', organiser: 'Vertretung der Europaregion Tirol–Südtirol–Trentino', group: 'state', reason: 'Mostly daytime conferences; its annual mountain film festival is entered by hand', homepage: 'https://www.europaregion.info/bruessel/veranstaltungen' },
  { id: 'ch-mission-eu', organiser: 'Mission of Switzerland to the EU', group: 'state', reason: 'Mostly professional science briefings during the day', homepage: 'https://www.eda.admin.ch/missions/mission-eu-brussels/en/home/news/events.html' },
  { id: 'swisscore', organiser: 'SwissCore (Swiss research and innovation office)', group: 'other', reason: 'Research and innovation seminars (work formats)', homepage: 'https://www.swisscore.org/events/' },
  { id: 'idsb', organiser: 'Internationale Deutsche Schule Brüssel', group: 'community', reason: 'Located outside the Brussels region (Wezembeek-Oppem)', homepage: 'https://www.idsb.eu/' },
];
