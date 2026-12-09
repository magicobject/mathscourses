// Fake dependencies for the feedback Worker's tests: no real email, counter, limiter or clock is used (spec AC49).
// Shared by the unit tests (loaded through tsx) and by the Playwright tests that run the real handler.
import { QuotaLogic } from '../../worker/quota-logic.ts';
import { CONTACT_PER_DAY_CAP, CONTACT_PER_HOUR_CAP } from '../../worker/limits.mjs';
import { RatingCountsLogic } from '../../worker/rating-logic.ts';
import type { SyncKv } from '../../worker/quota-logic.ts';
import type {
  CapFlag, Dependencies, FeedbackSettings, LogLine, OutgoingEmail, PageList, QuotaOutcome, RatingRow,
  RatingStore, RecordRatingOutcome,
} from '../../worker/types.ts';

export const TEST_ORIGIN_HOST = 'mathscourses.uk';
export const TEST_PAGE_PATH = '/courses/gcse/fractions.html';
export const TEST_PAGE_TITLE = 'Fractions';
/** A made-up address that exists only in tests. */
export const TEST_RECIPIENT = 'inbox@example.invalid';
/** The contact page's own made-up recipient: deliberately not the notes' one, so a test can tell them apart. */
export const TEST_CONTACT_RECIPIENT = 'contact-inbox@example.invalid';
export const TEST_START_MS = Date.UTC(2026, 11, 3, 10, 0, 0);

export const TEST_PAGE_LIST: PageList = new Map([
  [TEST_PAGE_PATH, { path: TEST_PAGE_PATH, title: TEST_PAGE_TITLE, course: 'GCSE' }],
  ['/courses/ks2/y3-addition.html', { path: '/courses/ks2/y3-addition.html', title: 'Adding in your head', course: 'KS2' }],
  ['/courses/gcse/index.html', { path: '/courses/gcse/index.html', title: 'GCSE Maths Course', course: 'GCSE' }],
]);

export const TEST_SETTINGS: FeedbackSettings = {
  feedbackEnabled: 'true',
  ratingEnabled: 'true',
  ticketKey: 'test-ticket-key-current',
  ticketKeyPrevious: undefined,
  ipHashKey: 'test-ip-hash-key',
  feedbackTo: TEST_RECIPIENT,
  ratingBodyMaxBytes: '1024',
  ratingDailyCap: '2000',
  contactEnabled: 'true',
  contactTo: TEST_CONTACT_RECIPIENT,
};

/** An in-memory stand-in for a Durable Object's synchronous key-value store. */
export class MemoryKv implements SyncKv {
  readonly entries = new Map<string, unknown>();
  get<T = unknown>(key: string): T | undefined { return this.entries.get(key) as T | undefined; }
  put<T>(key: string, value: T): void { this.entries.set(key, structuredClone(value)); }
  delete(key: string): boolean { return this.entries.delete(key); }
  list<T = unknown>(options: { prefix?: string; start?: string; end?: string } = {}): Iterable<[string, T]> {
    const { prefix, start, end } = options;
    return [...this.entries.entries()]
      .filter(([key]) => (prefix === undefined || key.startsWith(prefix)) && (start === undefined || key >= start) && (end === undefined || key < end))
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)) as [string, T][];
  }
}

export interface Fakes {
  readonly dependencies: Dependencies;
  readonly clock: { nowMs: number };
  readonly sent: OutgoingEmail[];
  readonly logs: LogLine[];
  readonly limiterKeys: { feedback: string[]; rating: string[]; contact: string[] };
  /** Make a fake dependency fail, or script its answers. */
  readonly behaviour: {
    sendFails: boolean;
    pageListFails: boolean;
    feedbackLimiter: 'allow' | 'deny' | 'throw';
    ratingLimiter: 'allow' | 'deny' | 'throw';
    contactLimiter: 'allow' | 'deny' | 'throw';
    quotaThrows: boolean;
    contactQuotaThrows: boolean;
    ratingsThrow: boolean;
  };
  readonly quotaKv: MemoryKv;
  readonly contactQuotaKv: MemoryKv;
  readonly ratingKv: MemoryKv;
  readonly ratingStoreCalls: { count: number };
  readonly ratingCapFlag: CapFlag;
}

export function makeFakes(options: { pageList?: PageList; ratingDailyCap?: number } = {}): Fakes {
  const clock = { nowMs: TEST_START_MS };
  const sent: OutgoingEmail[] = [];
  const logs: LogLine[] = [];
  const limiterKeys = { feedback: [] as string[], rating: [] as string[], contact: [] as string[] };
  const behaviour: Fakes['behaviour'] = {
    sendFails: false, pageListFails: false, feedbackLimiter: 'allow', ratingLimiter: 'allow', contactLimiter: 'allow', quotaThrows: false, contactQuotaThrows: false, ratingsThrow: false,
  };
  const quotaKv = new MemoryKv();
  const ratingKv = new MemoryKv();
  const contactQuotaKv = new MemoryKv();
  const quotaLogic = new QuotaLogic(quotaKv);
  const contactQuotaLogic = new QuotaLogic(contactQuotaKv);
  const ratingLogic = new RatingCountsLogic(ratingKv, options.ratingDailyCap ?? 2000);
  const ratingStoreCalls = { count: 0 };
  const ratingCapFlag: CapFlag = { fullDay: null };

  const limiterFor = (which: 'feedback' | 'rating' | 'contact') => ({
    limit: (call: { readonly key: string }) => {
      limiterKeys[which].push(call.key);
      const mode = which === 'feedback' ? behaviour.feedbackLimiter : which === 'rating' ? behaviour.ratingLimiter : behaviour.contactLimiter;
      if (mode === 'throw') return Promise.reject(new Error('limiter down'));
      return Promise.resolve({ success: mode === 'allow' });
    },
  });

  const ratings: RatingStore = {
    recordRating: (pagePath, rating, utcDay): Promise<RecordRatingOutcome> => {
      ratingStoreCalls.count++;
      if (behaviour.ratingsThrow) return Promise.reject(new Error('store down'));
      return Promise.resolve(ratingLogic.recordRating(pagePath, rating, utcDay));
    },
    readPeriod: (fromDay, toDay): Promise<readonly RatingRow[]> => {
      if (behaviour.ratingsThrow) return Promise.reject(new Error('store down'));
      return Promise.resolve(ratingLogic.readPeriod(fromDay, toDay));
    },
    purgeBefore: (cutoffDay): Promise<void> => {
      if (behaviour.ratingsThrow) return Promise.reject(new Error('store down'));
      ratingLogic.purgeBefore(cutoffDay);
      return Promise.resolve();
    },
  };

  const dependencies: Dependencies = {
    now: () => clock.nowMs,
    log: (line) => { logs.push(line); },
    sendEmail: (message) => {
      if (behaviour.sendFails) return Promise.reject(new Error('mail down'));
      sent.push(message);
      return Promise.resolve();
    },
    feedbackLimiter: limiterFor('feedback'),
    ratingLimiter: limiterFor('rating'),
    contactLimiter: limiterFor('contact'),
    quota: {
      admit: (nowMs): Promise<QuotaOutcome> => {
        if (behaviour.quotaThrows) return Promise.reject(new Error('quota down'));
        return Promise.resolve(quotaLogic.admit(nowMs));
      },
    },
    contactQuota: {
      admit: (nowMs): Promise<QuotaOutcome> => {
        if (behaviour.contactQuotaThrows) return Promise.reject(new Error('contact quota down'));
        return Promise.resolve(contactQuotaLogic.admit(nowMs, { perHour: CONTACT_PER_HOUR_CAP, perDay: CONTACT_PER_DAY_CAP }));
      },
    },
    ratings,
    pageList: () => {
      if (behaviour.pageListFails) throw new Error('list unreadable');
      return options.pageList ?? TEST_PAGE_LIST;
    },
    serveAsset: () => Promise.resolve(new Response('<html>static page</html>', { status: 200, headers: { 'Content-Type': 'text/html' } })),
    ratingCapFlag,
  };
  return { dependencies, clock, sent, logs, limiterKeys, behaviour, quotaKv, contactQuotaKv, ratingKv, ratingStoreCalls, ratingCapFlag };
}

/** A request the way the page's script makes it: same origin, JSON. */
export function makeRequest(
  path: string,
  init: { method?: string; host?: string; headers?: Record<string, string | null>; body?: BodyInit | null } = {},
): Request {
  const method = init.method ?? 'POST';
  const host = init.host ?? TEST_ORIGIN_HOST;
  const headers = new Headers();
  const defaults: Record<string, string | null> = method === 'POST'
    ? { Origin: `https://${host}`, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin', 'CF-Connecting-IP': '203.0.113.7' }
    : { 'Sec-Fetch-Site': 'same-origin', 'CF-Connecting-IP': '203.0.113.7' };
  for (const [name, value] of Object.entries({ ...defaults, ...init.headers })) if (value !== null) headers.set(name, value);
  const requestInit: RequestInit & { duplex?: 'half' } = { method, headers };
  if (init.body !== undefined && init.body !== null && method !== 'GET' && method !== 'HEAD') {
    requestInit.body = init.body;
    if (typeof init.body !== 'string') requestInit.duplex = 'half';
  }
  return new Request(`https://${host}${path}`, requestInit);
}
