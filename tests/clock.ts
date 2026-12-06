import { afterAll, beforeAll, vi } from 'vitest';

/**
 * Adapters skip events that are already past (relative to today), but test fixtures are
 * saved pages from a fixed day. Without a fixed clock those tests start failing once the
 * fixture's events are in the past (as happened on 2 Dec 2026, which stopped the nightly
 * run). Only Date is faked: timers (rate limits, retries) keep working.
 */
export function freezeClock(iso: string): void {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(iso));
  });
  afterAll(() => {
    vi.useRealTimers();
  });
}

/** The day the adapter fixtures were saved; all adapter tests passed on it. */
export const FIXTURE_DAY = '2026-11-28T12:00:00Z';
