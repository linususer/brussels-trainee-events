import { isAllDay, type Event } from './event';
import { inBrussels, inEuQuarter } from './location';

/**
 * Curation v1: which events a trainee can and would attend in their free time.
 * Rules: docs/curation-framework.md, §3.1 (gates G1–G8) and "Decisions (v1)".
 *
 * Every gate is evaluated and recorded with its reason and the text or times that
 * decided it, so a drop can be checked and a rule change shows up in the verdicts
 * (data/curation.json, tests/curate.test.ts). Patterns follow classify.ts: one table
 * per gate, multilingual, with word boundaries where short words could match inside
 * others.
 */

export type GateId = 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8';

export interface GateResult {
  id: GateId;
  pass: boolean;
  reason?: string;
  /** Matched words, or the times that decided G7. */
  evidence?: string;
}

export interface Verdict {
  show: boolean;
  gates: GateResult[];
  /** Shown on the event, e.g. "Join for the reception at 18:30". */
  note?: string;
  /** Start of the reception when the reception exception applied (`HH:mm`). */
  receptionStart?: string;
}

/** End of the working day: weekday events starting earlier are not free time. */
export const WORKDAY_END = '17:00';
/** The lunchtime exception: the whole event within this window, at most this long. */
export const LUNCH = { from: '12:00', to: '14:00', maxMinutes: 60 };
/** The reception exception: the social part must run until at least this time. */
export const RECEPTION_UNTIL = '18:30';

// G2: the event is full, registration has closed, or it is an internal meeting.
const FULL = /fully booked|\bsold[- ]out\b|ausgebucht|\bcomplet\b|\bvolzet\b|registration (is )?closed|anmeldung (ist )?geschlossen|inscriptions? (sont )?(closes?|clôturées?)|waiting list only|nur noch warteliste/i;
const INTERNAL = /\bplenary session\b|plenarsitzung|\bworking group\b|arbeitsgruppe|study group|bureau meeting|mitgliederversammlung|general assembly of members|board meeting|vorstandssitzung/i;
// G3: routines and permanent offers, not dated events.
const ROUTINE = /\b(every|each) (monday|tuesday|wednesday|thursday|friday|saturday|sunday|week)\b|\bweekly\b|jeden (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|wöchentlich|chaque (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|semaine)|permanent exhibition|dauerausstellung|exposition permanente/i;
// G4: cancelled or postponed. In the title any mention counts; in the text only a clear statement.
const CANCELLED_TITLE = /cancel+ed|abgesagt|annulé|postponed|verschoben|reporté|\bentfällt\b/i;
const CANCELLED_TEXT = /(has been|is|was) (cancel+ed|postponed)|wurde (abgesagt|verschoben)|(est|a été) (annulée?|reportée?)|fällt aus|new date (to be confirmed|tbc)/i;
// G5: not a free-time event.
const OUT_OF_SCOPE = /\bwebinar\b|\bb2b\b|matchmaking|gottesdienst|holy mass|sunday mass|messe dominicale|worship service|\bonline[- ]only\b/i;
// G7: open-access formats that are fine as all-day weekday events.
const OPEN_ACCESS = /exhibition|ausstellung|exposition|tentoonstelling|\bmarket\b|\bmarkt\b|\bmarché\b|weihnachtsmarkt|christmas market|festival/i;
// G7: reception with a time ("reception from 18:30", "Empfang ab 18:30 Uhr", "cocktail à 19h").
const RECEPTION_AT = /(?:reception|empfang|cocktail|drinks|apéro|apero|get-together)\D{0,30}?(?:from|at|ab|um|à partir de|à|vanaf)\s*(\d{1,2})[:.h](\d{2})/i;
// G7: reception after the programme without a time ("followed by a reception").
const RECEPTION_AFTER = /followed by (a |an )?(reception|drinks|networking|cocktail|apéro)|anschließend(em)? (empfang|get-together)|mit anschließendem empfang|suivi d['’]un (cocktail|verre|apéro)|networking reception/i;
// G8: a social part or a young-professional audience turns a talk into added value.
const SOCIAL_PART = /reception|drinks|networking|\bdinner\b|apéro|apero|cocktail|empfang|get-together|vernetz|\bq ?& ?a\b|questions from the audience|discussion with the audience|publikumsdiskussion|diskussion mit dem publikum|fireside chat|meet and greet|snacks/i;
const YOUNG_AUDIENCE = /young professionals?|trainees?|stagiaires?|praktikant|students?|studierende|berufseinsteiger|junge europäer|young europeans?|\bypfp\b|\bjef\b|young leaders?/i;
// G8: work formats that are not free time even after hours.
const WORK_FORMAT = /\bhearing\b|anhörung|consultation|stakeholder dialogue|expert workshop|fachworkshop|technical workshop|info ?day|information day|kick-?off|steering committee/i;

const textOf = (e: Event) => [e.title, e.description ?? '', ...(e.labels ?? [])].join('\n');
const firstMatch = (re: RegExp, text: string) => re.exec(text)?.[0];
const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const timeOf = (local: string) => local.slice(11, 16);
const dayOf = (local: string) => local.slice(0, 10);
const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay(); // 0 = Sunday
const isWeekend = (day: string) => [0, 6].includes(weekday(day));
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Days from start to end (inclusive), at most two weeks: enough to find a weekend. */
function daysOf(e: Event): string[] {
  const first = dayOf(e.start);
  const last = e.end ? dayOf(e.end) : first;
  const days: string[] = [];
  for (let d = new Date(`${first}T00:00:00Z`); days.length < 15; d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.toISOString().slice(0, 10);
    if (day > last) break;
    days.push(day);
  }
  return days;
}

function g7(e: Event, text: string): GateResult & { note?: string; receptionStart?: string } {
  const day = dayOf(e.start);
  const when = `${WEEKDAYS[weekday(day)]}${isAllDay(e) ? ' (all day)' : ` ${timeOf(e.start)}`}`;
  if (isAllDay(e)) {
    if (daysOf(e).some(isWeekend)) return { id: 'G7', pass: true, evidence: `${when}, includes a weekend` };
    const format = firstMatch(OPEN_ACCESS, text);
    if (format) return { id: 'G7', pass: true, evidence: `${when}, open-access format "${format}"` };
    return { id: 'G7', pass: false, reason: 'weekday all-day event that is not an open-access format (no time found)', evidence: when };
  }
  if (isWeekend(day)) return { id: 'G7', pass: true, evidence: when };
  const start = timeOf(e.start);
  if (start >= WORKDAY_END) return { id: 'G7', pass: true, evidence: when };

  // Lunchtime exception: entirely within 12:00–14:00, at most 60 minutes, in the EU quarter.
  if (start >= LUNCH.from && start < LUNCH.to) {
    const end = e.end && dayOf(e.end) === day ? timeOf(e.end) : undefined;
    const where = inEuQuarter(e.location);
    const fits = end !== undefined && end <= LUNCH.to && minutes(end) - minutes(start) <= LUNCH.maxMinutes;
    if (fits && where === 'yes') return { id: 'G7', pass: true, evidence: `${when}–${end}, lunchtime in the EU quarter` };
    if (!end) return { id: 'G7', pass: false, reason: 'lunchtime slot with unknown end', evidence: when };
    if (fits && where === 'unknown') return { id: 'G7', pass: false, reason: 'lunchtime slot with unknown venue', evidence: `${when}–${end}` };
    if (fits) return { id: 'G7', pass: false, reason: 'lunchtime slot outside the EU quarter', evidence: `${when}–${end}, ${e.location}` };
    // Too long or past 14:00: falls through to the reception check and the general rule.
  }

  // Reception exception: the social part runs until 18:30 or later.
  const at = e.receptionStart ?? (() => {
    const m = RECEPTION_AT.exec(text);
    return m ? `${m[1].padStart(2, '0')}:${m[2]}` : undefined;
  })();
  if (at && at >= WORKDAY_END) {
    return { id: 'G7', pass: true, evidence: `${when}, reception at ${at}`, note: `Join for the reception at ${at}`, receptionStart: at };
  }
  const after = firstMatch(RECEPTION_AFTER, text);
  const end = e.end && dayOf(e.end) === day ? timeOf(e.end) : undefined;
  if (after && end && end >= RECEPTION_UNTIL) {
    return { id: 'G7', pass: true, evidence: `${when}–${end}, "${after}"`, note: `Join for the reception at the end (until ${end})` };
  }

  const lunch = start >= LUNCH.from && start < LUNCH.to;
  return {
    id: 'G7',
    pass: false,
    reason: lunch
      ? `lunchtime slot longer than ${LUNCH.maxMinutes} min or past ${LUNCH.to}`
      : `weekday start ${start}, before ${WORKDAY_END}`,
    evidence: `${when}${end ? `–${end}` : ''}`,
  };
}

function g8(e: Event, text: string): GateResult {
  const other = e.categories.filter((c) => c !== 'policy');
  if (other.length) return { id: 'G8', pass: true, evidence: other.join(', ') };
  if (!e.categories.length) return { id: 'G8', pass: false, reason: 'unclassified: no added value detected' };
  if (e.receptionStart) return { id: 'G8', pass: true, evidence: `policy talk with a reception at ${e.receptionStart}` };
  const social = firstMatch(SOCIAL_PART, text);
  if (social) return { id: 'G8', pass: true, evidence: `policy talk with a social part: "${social}"` };
  const young = firstMatch(YOUNG_AUDIENCE, text);
  if (young) return { id: 'G8', pass: true, evidence: `policy talk for a young audience: "${young}"` };
  const work = firstMatch(WORK_FORMAT, text);
  if (work) return { id: 'G8', pass: false, reason: 'work format', evidence: work };
  return { id: 'G8', pass: false, reason: 'policy talk without a social part or young-professional audience' };
}

export function curate(e: Event): Verdict {
  const text = textOf(e);
  const check = (id: GateId, failed: string | undefined, reason: string): GateResult =>
    failed ? { id, pass: false, reason, evidence: failed } : { id, pass: true };

  const where = inBrussels(e.location);
  const time = g7(e, text);
  const gates: GateResult[] = [
    where === 'no' ? { id: 'G1', pass: false, reason: 'not in Brussels or online', evidence: e.location } : { id: 'G1', pass: true },
    e.status === 'full'
      ? { id: 'G2', pass: false, reason: 'fully booked (stated by the source)' }
      : check('G2', firstMatch(FULL, text) ?? firstMatch(INTERNAL, text), 'full, registration closed, or an internal meeting'),
    check('G3', firstMatch(ROUTINE, text), 'routine or permanent offer, not a dated event'),
    e.status === 'cancelled'
      ? { id: 'G4', pass: false, reason: 'cancelled (stated by the source)' }
      : check('G4', firstMatch(CANCELLED_TITLE, e.title) ?? firstMatch(CANCELLED_TEXT, text), 'cancelled or postponed'),
    check('G5', firstMatch(OUT_OF_SCOPE, text), 'not a free-time event (webinar, B2B, religious service …)'),
    e.url ? { id: 'G6', pass: true } : { id: 'G6', pass: false, reason: 'no link to the organiser page' },
    { id: time.id, pass: time.pass, reason: time.reason, evidence: time.evidence },
    g8(e, text),
  ];

  const passed = gates.every((g) => g.pass);
  const show = e.hide ? false : e.show ? true : passed;
  const note = show && time.pass ? time.note : undefined;
  return {
    show,
    // The gates stay as evaluated, also under a manual override; dropReason reports `hide`.
    gates,
    ...(note ? { note } : {}),
    ...(show && time.pass && time.receptionStart ? { receptionStart: time.receptionStart } : {}),
  };
}

/** The first failed gate, or the manual reason: what the report shows for a dropped event. */
export function dropReason(e: Event, v: Verdict): string | undefined {
  if (v.show) return undefined;
  if (e.hide) return `hidden by hand: ${e.hide}`;
  const g = v.gates.find((x) => !x.pass);
  return g ? `${g.id}: ${g.reason}${g.evidence ? ` (${g.evidence})` : ''}` : undefined;
}
