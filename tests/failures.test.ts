import { describe, expect, it } from 'vitest';
import { failingDays, isFailing, keepPrevious, nextFailure } from '../scrapers/failures';

describe('failure streaks', () => {
  it('counts a source as failing only from the second run in a row', () => {
    const first = nextFailure(undefined, 'lv-bw', 'timeout', '2026-11-28');
    expect(first).toEqual({ source: 'lv-bw', error: 'timeout', since: '2026-11-28', runs: 1 });
    expect(isFailing(first)).toBe(false);
    const second = nextFailure(first, 'lv-bw', 'timeout', '2026-11-28');
    expect(second).toMatchObject({ since: '2026-11-28', runs: 2 });
    expect(isFailing(second)).toBe(true);
  });

  it('continues records written before streaks were tracked', () => {
    expect(nextFailure({ source: 'epc', error: '403' }, 'epc', '403', '2026-11-29', '2026-11-28')).toMatchObject({ since: '2026-11-28', runs: 2 });
  });

  it('keeps previous events for 14 days of continuous failure', () => {
    const f = { source: 'x', error: 'e', since: '2026-11-01', runs: 20 };
    expect(failingDays(f, '2026-11-14')).toBe(13);
    expect(keepPrevious(f, '2026-11-14')).toBe(true);
    expect(keepPrevious(f, '2026-11-15')).toBe(false);
  });
});
