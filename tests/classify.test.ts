import { describe, expect, it } from 'vitest';
import { classify } from '../src/lib/classify';

describe('classify categories', () => {
  it.each([
    ['Podiumsdiskussion zur Zukunft der Kohäsionspolitik, anschließend Empfang', ['policy', 'party']],
    ['Adventsempfang der Landesvertretung', ['party']],
    ['Besuch des Weihnachtsmarkts', ['christmas-market']],
    ['Plaisirs d’Hiver together', ['christmas-market']],
    ["Plaisirs d'Hiver together", ['christmas-market']],
    ['Stammtisch der Jungen Europäer', ['networking']],
    ['Vernissage: Fotografie aus Thüringen', ['culture']],
    ['Brussels 20 km run with colleagues', ['sport']],
    ['Mitgliederversammlung', []],
    ['European perspectives on German rearmament (Discussion)', ['policy']],
    ['EU-India Climate Expert Workshop', ['policy']],
    ['Upcycling workshop', []], // a workshop alone is not a policy event
    ['YPFP Ambassador Series: Moldova’s European Future', ['policy']],
    ['Fireside chat with the Director-General', ['policy']],
    ['EESC Consumer Policy Dialogue', ['policy']],
    ['Adventsbasar', ['christmas-market']],
    ['Adventssingen', ['culture']],
    ['Chorprobe', []], // "chor" only as a word
    // Social formats of trainee associations (titles only, e.g. ECTA's Luma feed)
    ['Pub Crawl', ['party']],
    ['Égalité After Work BBQ', ['networking']],
    ['Speed Friending', ['networking']],
    ['🎲 Board Games Night', ['networking']],
    ['International Dinner vol. 2', ['networking']],
    ['Brussels Treasure Hunt', ['networking']],
    ['1st PLUX Night', ['networking']],
    ['Trainee Happy Hour & Salsa Night', ['party', 'networking']],
    ['Halloween Movie Night', ['culture']],
    ['Paint & Brew - 2nd Ed.', ['culture']],
    ['CROCHETING WORKSHOP – Coffee, Crafts & Good Company', ['culture']],
    ['Ice skating', ['sport']],
    // Careers in and around the institutions
    ['Meet the DG - Insights from FISMA, DEFIS and JRC', ['career']],
    ['Meet an MEP: Sabrina Repp (S&D Group)', ['career']],
    ['Interview Workshop', ['career']],
    ['Workshop - AI skills for your career', ['career']],
    ['Panel Talk with EU Officials: Life After the Concours', ['policy', 'career']],
    ['EU Trainees Job Fair', ['career']],
    ['Karriereabend für junge Europäer', ['career']],
    ['Jobs and growth: the next MFF', []], // "jobs" alone is policy talk, not careers
    ['Information session on the call for proposals', []],
  ])('%s → %j', (title, expected) => {
    expect(classify({ title }).categories).toEqual(expected);
  });

  it('labels by event content, not by who organises it', () => {
    // A political foundation's summer party is a party, not a policy event.
    expect(classify({ title: 'Sommerfest der Stiftung' }).categories).toEqual(['party']);
  });

  it("uses the description and the source's own labels", () => {
    expect(classify({ title: 'Europa am Abend', description: 'Ein Konzert mit anschließenden Drinks' }).categories).toEqual([
      'networking',
      'culture',
    ]);
    expect(classify({ title: 'Europa am Abend', labels: ['Diskussion'] }).categories).toEqual(['policy']);
  });

  it('does not match short words inside other words', () => {
    expect(classify({ title: 'Festival of Regions' }).categories).toEqual([]);
    expect(classify({ title: 'Brunch' }).categories).toEqual([]);
    expect(classify({ title: 'Insights that will anchor the debate' }).categories).toEqual(['policy']);
    expect(classify({ title: 'Reading the new regulation' }).categories).toEqual([]);
    expect(classify({ title: 'Third-party cookies and third party data' }).categories).toEqual([]);
    expect(classify({ title: 'Christmas party' }).categories).toEqual(['party']);
    expect(classify({ title: 'Book reading and Chor concert' }).categories).toEqual(['culture']);
    expect(classify({ title: 'Findings presented after workshops in the regions' }).categories).toEqual([]);
    expect(classify({ title: 'Aircraft emissions and the ETS' }).categories).toEqual([]);
    expect(classify({ title: 'Plenary on the Pluxemburg file' }).categories).toEqual([]);
  });
});

describe('classify registration', () => {
  it.each([
    ['Teilnahme nur auf Einladung', 'invitation'],
    ['By invitation only', 'invitation'],
    ['Participation sur invitation', 'invitation'],
    ['Keine Anmeldung erforderlich', 'not-required'],
    ['Anmeldung erforderlich bis 1.12.', 'required'],
    ['Please register via the link', 'required'],
    ['Bitte meldet Euch bis zum 7. Dezember über diesen Anmeldelink an', 'required'],
    ['LINK zur Anmeldung', 'required'],
    ['Eintritt frei', 'unknown'],
  ])('%s → %s', (description, expected) => {
    expect(classify({ title: 'Event', description }).registration).toBe(expected);
  });
});
