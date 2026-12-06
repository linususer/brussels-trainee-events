import { afterEach, describe, expect, it, vi } from 'vitest';
import { isAllowed, parseRobots } from '../scrapers/robots';
import { retryAfterMs } from '../scrapers/http';

const TOKEN = 'brussels-trainee-events';

describe('robots.txt', () => {
  it('uses the * group, longest match wins, Allow wins ties', () => {
    const r = parseRobots('User-agent: *\nDisallow: /events\nAllow: /events/public\nDisallow: /a\nAllow: /a', TOKEN);
    expect(isAllowed(r, '/events/2026')).toBe(false);
    expect(isAllowed(r, '/events/public/x')).toBe(true);
    expect(isAllowed(r, '/a')).toBe(true);
    expect(isAllowed(r, '/other')).toBe(true);
  });

  it('supports * and $ (which Python robotparser ignores)', () => {
    const r = parseRobots('User-agent: *\nDisallow: /*add-to-cart=*\nDisallow: /*.pdf$\nAllow: /core/*.css$', TOKEN);
    expect(isAllowed(r, '/shop?add-to-cart=5')).toBe(false);
    expect(isAllowed(r, '/files/report.pdf')).toBe(false);
    expect(isAllowed(r, '/files/report.pdf?x=1')).toBe(true);
    expect(isAllowed(r, '/events/')).toBe(true);
  });

  it('prefers a group naming us over *, and merges grouped user-agents', () => {
    const text = 'User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nUser-agent: brussels-trainee-events\nDisallow: /\n';
    expect(isAllowed(parseRobots(text, TOKEN), '/events')).toBe(false);
    expect(isAllowed(parseRobots('User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /', TOKEN), '/events')).toBe(true);
  });

  it('treats an empty Disallow as allow-all and reads Crawl-delay', () => {
    const r = parseRobots('User-agent: *\nDisallow:\nCrawl-delay: 5', TOKEN);
    expect(isAllowed(r, '/anything')).toBe(true);
    expect(r.crawlDelaySeconds).toBe(5);
  });

  it('blocks everything for "Disallow: /"', () => {
    expect(isAllowed(parseRobots('User-agent: *\nDisallow: /', TOKEN), '/events')).toBe(false);
  });
});

describe('Retry-After', () => {
  it('reads seconds and HTTP dates', () => {
    const now = Date.parse('2026-11-22T12:00:00Z');
    expect(retryAfterMs('30', now)).toBe(30_000);
    expect(retryAfterMs('Sun, 22 Nov 2026 12:00:45 GMT', now)).toBe(45_000);
    expect(retryAfterMs(null, now)).toBeUndefined();
    expect(retryAfterMs('soon', now)).toBeUndefined();
  });
});

describe('politeGet and redirects', () => {
  afterEach(() => vi.unstubAllGlobals());

  // Each test uses its own hosts: politeGet caches robots.txt and paces requests per host.
  const stubWeb = (pages: Record<string, Response | (() => Response)>) => {
    const requested: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      requested.push(url);
      const page = pages[url];
      if (!page) return new Response('', { status: 404 });
      return typeof page === 'function' ? page() : page.clone();
    });
    return requested;
  };

  it('checks robots.txt for every redirect hop', async () => {
    const { politeGet, RobotsDisallowedError } = await import('../scrapers/http');
    const requested = stubWeb({
      'https://a1.example/robots.txt': new Response('User-agent: *\nAllow: /'),
      'https://a1.example/events': new Response('', { status: 302, headers: { location: 'https://b1.example/calendar?f%5B0%5D=office' } }),
      'https://b1.example/robots.txt': new Response('User-agent: *\nDisallow: /*?f%5B'),
    });
    await expect(politeGet('https://a1.example/events')).rejects.toBeInstanceOf(RobotsDisallowedError);
    expect(requested).not.toContain('https://b1.example/calendar?f%5B0%5D=office');
  });

  it('follows allowed redirects to the final page', async () => {
    const { politeGet } = await import('../scrapers/http');
    stubWeb({
      'https://a2.example/robots.txt': new Response(''),
      'https://a2.example/old': new Response('', { status: 301, headers: { location: '/new' } }),
      'https://a2.example/new': () => new Response('final page'),
    });
    const res = await politeGet('https://a2.example/old');
    expect(await res.text()).toBe('final page');
  });
});
