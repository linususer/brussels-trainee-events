/**
 * Handling of sources that fail during a fetch (framework "Decisions (v1)", §5.3):
 * a source counts as failing only from the second failed run in a row, so one-off
 * timeouts don't make noise, and it keeps its previous events for at most
 * {@link KEEP_DAYS} days of continuous failure, so stale events don't linger.
 */

export const KEEP_DAYS = 14;

export interface Failure {
  source: string;
  error: string;
  /** Date of the first failure in the current streak (`YYYY-MM-DD`). */
  since: string;
  /** Failed runs in a row, this one included. */
  runs: number;
}

/** The failure record for this run, continuing the streak from the previous run if there was one. */
export function nextFailure(prev: Partial<Failure> | undefined, source: string, error: string, today: string, prevFetchDay?: string): Failure {
  if (!prev) return { source, error, since: today, runs: 1 };
  // Records written before streaks were tracked have neither field: count them as one run.
  return { source, error, since: prev.since ?? prevFetchDay ?? today, runs: (prev.runs ?? 1) + 1 };
}

/** Whether the source counts as failing (second failed run in a row or later). */
export const isFailing = (f: Failure) => f.runs >= 2;

/** Days the streak has lasted. */
export const failingDays = (f: Failure, today: string) => Math.floor((Date.parse(today) - Date.parse(f.since)) / 864e5);

/** Whether the source's previous events should still be kept. */
export const keepPrevious = (f: Failure, today: string) => failingDays(f, today) < KEEP_DAYS;
