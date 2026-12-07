// The Worker's whole request logic: a function of the request, the settings and injected dependencies, so every
// rule can be tested with fakes and no real email, counter or clock (spec AC49).
//
// Fail closed: a missing switch, secret or number, or a dependency that errors, means "nothing is sent or counted".
// Every response is JSON with the Worker's own headers (the site's _headers file does not apply to Worker replies),
// echoes nothing from the request, and the Worker writes exactly one fixed log line per request.
import {
  ALLOWED_HOSTNAMES, CONTACT_BODY_MAX_BYTES, CONTACT_MESSAGE_MAX_CODE_POINTS, FEEDBACK_BODY_MAX_BYTES, MAX_BOX_CODE_POINTS,
} from './limits.mjs';
import { checkTicket, issueTicket, makeAddressKey } from './crypto.ts';
import { buildCapAlertEmail, buildContactEmail, buildFeedbackEmail, looksLikeSingleAddress } from './email.ts';
import { parseStrictJson } from './strict-json.ts';
import { utcDayOf } from './quota-logic.ts';
import { parsePositiveWholeNumber } from './rating-logic.ts';
import { findPersonalDetails, findPersonalDetailsInAny } from './personal-details.mjs';
import { hasSomeText, parseContactBody, parseFeedbackBody, parseRatingBody } from './validate.ts';
import type {
  Dependencies, FeedbackSettings, LogErrorCode, LogLine, LogOutcome, PageEntry, PageList, RateLimiter,
} from './types.ts';

const RESPONSE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json',
};

/** The fixed answers the note route and ticket route give. Nothing from the request is ever put in a body. */
type NoteStatus = 'sent' | 'invalid' | 'refused' | 'not-found' | 'method-not-allowed' | 'ticket-expired' | 'too-large'
  | 'unsupported-type' | 'rate-limited' | 'paused' | 'error' | 'personal-details' | 'bad-reply-address';
/** The only four answers the rating route ever gives (spec A7). */
type RatingStatus = 'counted' | 'paused' | 'refused' | 'error';

interface Verdict {
  readonly httpStatus: number;
  readonly body: Readonly<Record<string, string>>;
  readonly outcome: LogOutcome;
  readonly errorCode: LogErrorCode;
  readonly allow?: string;
}

const noteVerdict = (httpStatus: number, status: NoteStatus, outcome: LogOutcome, errorCode: LogErrorCode, allow?: string): Verdict =>
  ({ httpStatus, body: { status }, outcome, errorCode, ...(allow === undefined ? {} : { allow }) });
const ratingVerdict = (httpStatus: number, status: RatingStatus, outcome: LogOutcome, errorCode: LogErrorCode, allow?: string): Verdict =>
  ({ httpStatus, body: { status }, outcome, errorCode, ...(allow === undefined ? {} : { allow }) });

function toResponse(verdict: Verdict): Response {
  const headers = new Headers(RESPONSE_HEADERS);
  if (verdict.allow !== undefined) headers.set('Allow', verdict.allow);
  return new Response(JSON.stringify(verdict.body), { status: verdict.httpStatus, headers });
}

const isEnabled = (switchValue: string | undefined): boolean => switchValue === 'true';

/** Reads at most `maxBytes` of the body, counted on the bytes actually read (a body with no length header is cut off too). */
async function readBodyText(request: Request, maxBytes: number): Promise<{ readonly kind: 'text'; readonly text: string } | { readonly kind: 'tooLarge' } | { readonly kind: 'unreadable' }> {
  const declaredLength = Number(request.headers.get('Content-Length') ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) return { kind: 'tooLarge' };
  if (request.body === null) return { kind: 'text', text: '' };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return { kind: 'tooLarge' };
    }
    chunks.push(value);
  }
  const joined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) { joined.set(chunk, offset); offset += chunk.byteLength; }
  try {
    return { kind: 'text', text: new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(joined) };
  } catch {
    return { kind: 'unreadable' };
  }
}

/** Same-origin only: the Origin must be exactly "https://" plus this host, and Sec-Fetch-Site, if sent, must say same-origin. */
function isSameOrigin(request: Request, url: URL, originIsRequired: boolean): boolean {
  const origin = request.headers.get('Origin');
  if (origin === null ? originIsRequired : origin !== `https://${url.host}`) return false;
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  return fetchSite === null || fetchSite === 'same-origin';
}

const isJsonContentType = (request: Request): boolean =>
  /^application\/json\s*(?:;\s*charset=utf-8\s*)?$/i.test(request.headers.get('Content-Type') ?? '');

async function checkWithLimiter(limiter: RateLimiter, key: string): Promise<'allowed' | 'limited' | 'unavailable'> {
  try {
    return (await limiter.limit({ key })).success ? 'allowed' : 'limited';
  } catch {
    return 'unavailable';
  }
}

function readPageList(dependencies: Dependencies): PageList | undefined {
  try {
    return dependencies.pageList();
  } catch {
    return undefined;
  }
}

async function trySend(dependencies: Dependencies, message: Parameters<Dependencies['sendEmail']>[0]): Promise<boolean> {
  try {
    await dependencies.sendEmail(message);
    return true;
  } catch {
    return false;
  }
}

export async function handleFeedbackRequest(request: Request, settings: FeedbackSettings, dependencies: Dependencies): Promise<Response> {
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return respond({ ...noteVerdict(400, 'invalid', 'refused', 'invalid') }, dependencies);
  }
  if (!url.pathname.startsWith('/api/')) return dependencies.serveAsset(request);

  // On any host but the live site, behave exactly as if both switches were off (nothing is sent or counted).
  const hostIsAllowed = (ALLOWED_HOSTNAMES as readonly string[]).includes(url.hostname);
  const effectiveSettings: FeedbackSettings = hostIsAllowed
    ? settings
    : { ...settings, feedbackEnabled: undefined, ratingEnabled: undefined, contactEnabled: undefined };

  let verdict: Verdict;
  try {
    verdict = await route(request, url, effectiveSettings, dependencies);
  } catch {
    verdict = url.pathname.startsWith('/api/rating')
      ? ratingVerdict(500, 'error', 'error', 'internal')
      : noteVerdict(500, 'error', 'error', 'internal');
  }
  return respond(verdict, dependencies);
}

function respond(verdict: Verdict, dependencies: Dependencies): Response {
  const line: LogLine = { outcome: verdict.outcome, status: verdict.httpStatus, errorCode: verdict.errorCode };
  try {
    dependencies.log(line);
  } catch {
    // Logging must never break a reply.
  }
  return toResponse(verdict);
}

async function route(request: Request, url: URL, settings: FeedbackSettings, dependencies: Dependencies): Promise<Verdict> {
  const path = url.pathname;
  if (path === '/api/feedback') return postNote(request, url, settings, dependencies);
  if (path === '/api/feedback/ticket') return getTicket(request, url, settings, dependencies);
  if (path === '/api/contact') return postContact(request, url, settings, dependencies);
  if (path === '/api/contact/ticket') return getContactTicket(request, url, settings, dependencies);
  if (path === '/api/rating') return postRating(request, url, settings, dependencies);
  if (path.startsWith('/api/rating/')) return ratingVerdict(404, 'refused', 'refused', 'not-found');
  return noteVerdict(404, 'not-found', 'refused', 'not-found');
}

async function getTicket(request: Request, url: URL, settings: FeedbackSettings, dependencies: Dependencies): Promise<Verdict> {
  if (request.method !== 'GET') return noteVerdict(405, 'method-not-allowed', 'refused', 'method', 'GET');
  if (!isEnabled(settings.feedbackEnabled)) return noteVerdict(503, 'paused', 'paused', 'kill-switch');
  if (!isSameOrigin(request, url, false)) return noteVerdict(403, 'refused', 'refused', 'origin');
  if (settings.ticketKey === undefined || settings.ticketKey === '') return noteVerdict(503, 'error', 'error', 'config');
  const ticket = await issueTicket(settings.ticketKey, dependencies.now(), 'feedback');
  return { httpStatus: 200, body: { ticket }, outcome: 'ticket', errorCode: 'none' };
}

async function postNote(request: Request, url: URL, settings: FeedbackSettings, dependencies: Dependencies): Promise<Verdict> {
  if (request.method !== 'POST') return noteVerdict(405, 'method-not-allowed', 'refused', 'method', 'POST');
  if (!isEnabled(settings.feedbackEnabled)) return noteVerdict(503, 'paused', 'paused', 'kill-switch');
  if (!isSameOrigin(request, url, true)) return noteVerdict(403, 'refused', 'refused', 'origin');
  if (!isJsonContentType(request)) return noteVerdict(415, 'unsupported-type', 'refused', 'content-type');
  const { ticketKey, ticketKeyPrevious, ipHashKey, feedbackTo } = settings;
  if (!ticketKey || !ipHashKey || !looksLikeSingleAddress(feedbackTo)) return noteVerdict(503, 'error', 'error', 'config');

  const bodyRead = await readBodyText(request, FEEDBACK_BODY_MAX_BYTES);
  if (bodyRead.kind === 'tooLarge') return noteVerdict(413, 'too-large', 'refused', 'too-large');
  if (bodyRead.kind === 'unreadable') return noteVerdict(400, 'invalid', 'refused', 'bad-json');
  const json = parseStrictJson(bodyRead.text);
  if (!json.ok) return noteVerdict(400, 'invalid', 'refused', 'bad-json');
  const parsed = parseFeedbackBody(json.value);
  if (!parsed.ok || !hasSomeText(parsed.value)) return noteVerdict(400, 'invalid', 'refused', 'invalid');
  const body = parsed.value;

  const nowMs = dependencies.now();
  const ticketCheck = await checkTicket(body.ticket, ticketKey, ticketKeyPrevious || undefined, nowMs, 'feedback');
  if (ticketCheck === 'tooOld') return noteVerdict(409, 'ticket-expired', 'refused', 'bad-ticket');
  if (ticketCheck !== 'ok') return noteVerdict(202, 'sent', 'dropped', 'bad-ticket'); // a silent drop: bots learn nothing
  if (body.trap !== '') return noteVerdict(202, 'sent', 'dropped', 'honeypot');

  // A box that is far longer than the limit once normalised (look-alike letters can expand several-fold) is refused
  // before any matching, so the screen's work is always bounded.
  const longestAllowedAfterNormalising = 2 * MAX_BOX_CODE_POINTS;
  if ([body.liked, body.problem, body.improve].some((text) => text.normalize('NFKC').length > longestAllowedAfterNormalising)) {
    return noteVerdict(400, 'invalid', 'refused', 'invalid');
  }

  // The personal-details screen is a second check behind the page's own: refuse the whole note, never redact it, and
  // never say, log or echo what matched (only the fixed error code below).
  if (findPersonalDetailsInAny([body.liked, body.problem, body.improve]) !== null) {
    return noteVerdict(422, 'personal-details', 'refused', 'personal-details');
  }

  const pageList = readPageList(dependencies);
  if (pageList === undefined) return noteVerdict(503, 'error', 'error', 'page-list-unavailable');
  const page: PageEntry | undefined = pageList.get(body.pagePath);
  if (page === undefined) return noteVerdict(400, 'invalid', 'refused', 'bad-path');

  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const addressKey = await makeAddressKey(ipHashKey, utcDayOf(nowMs), address);
  const burst = await checkWithLimiter(dependencies.feedbackLimiter, addressKey);
  if (burst === 'unavailable') return noteVerdict(503, 'error', 'error', 'limiter-unavailable');
  if (burst === 'limited') return noteVerdict(429, 'rate-limited', 'refused', 'rate-limited');

  let quotaOutcome: Awaited<ReturnType<Dependencies['quota']['admit']>>;
  try {
    quotaOutcome = await dependencies.quota.admit(nowMs);
  } catch {
    quotaOutcome = 'unavailable';
  }
  if (quotaOutcome === 'unavailable') return noteVerdict(503, 'error', 'error', 'quota-unavailable');
  if (quotaOutcome === 'capReachedAlertDue') {
    await trySend(dependencies, buildCapAlertEmail('notes', feedbackTo, utcDayOf(nowMs)));
    return noteVerdict(503, 'paused', 'paused', 'cap');
  }
  if (quotaOutcome === 'capReached') return noteVerdict(503, 'paused', 'paused', 'cap');

  const sent = await trySend(dependencies, buildFeedbackEmail(body, page, feedbackTo, new Date(nowMs)));
  return sent ? noteVerdict(202, 'sent', 'sent', 'none') : noteVerdict(503, 'error', 'error', 'send-failed');
}

/** The contact page's ticket: the same signed "made at this time" ticket as the notes, but behind the contact page's own switch. */
async function getContactTicket(request: Request, url: URL, settings: FeedbackSettings, dependencies: Dependencies): Promise<Verdict> {
  if (request.method !== 'GET') return noteVerdict(405, 'method-not-allowed', 'refused', 'method', 'GET');
  if (!isEnabled(settings.contactEnabled)) return noteVerdict(503, 'paused', 'paused', 'kill-switch');
  if (!isSameOrigin(request, url, false)) return noteVerdict(403, 'refused', 'refused', 'origin');
  if (settings.ticketKey === undefined || settings.ticketKey === '') return noteVerdict(503, 'error', 'error', 'config');
  const ticket = await issueTicket(settings.ticketKey, dependencies.now(), 'contact');
  return { httpStatus: 200, body: { ticket }, outcome: 'ticket', errorCode: 'none' };
}

/**
 * One contact message. It follows the notes route step for step, but uses only the contact page's own switch, recipient,
 * limiter and counter. Nothing the visitor typed reaches the email's from, to or subject (see buildContactEmail).
 */
async function postContact(request: Request, url: URL, settings: FeedbackSettings, dependencies: Dependencies): Promise<Verdict> {
  if (request.method !== 'POST') return noteVerdict(405, 'method-not-allowed', 'refused', 'method', 'POST');
  if (!isEnabled(settings.contactEnabled)) return noteVerdict(503, 'paused', 'paused', 'kill-switch');
  if (!isSameOrigin(request, url, true)) return noteVerdict(403, 'refused', 'refused', 'origin');
  if (!isJsonContentType(request)) return noteVerdict(415, 'unsupported-type', 'refused', 'content-type');
  const { ticketKey, ticketKeyPrevious, ipHashKey, contactTo } = settings;
  if (!ticketKey || !ipHashKey || !looksLikeSingleAddress(contactTo)) return noteVerdict(503, 'error', 'error', 'config');

  const bodyRead = await readBodyText(request, CONTACT_BODY_MAX_BYTES);
  if (bodyRead.kind === 'tooLarge') return noteVerdict(413, 'too-large', 'refused', 'too-large');
  if (bodyRead.kind === 'unreadable') return noteVerdict(400, 'invalid', 'refused', 'bad-json');
  const json = parseStrictJson(bodyRead.text);
  if (!json.ok) return noteVerdict(400, 'invalid', 'refused', 'bad-json');
  const parsed = parseContactBody(json.value);
  if (!parsed.ok) {
    return parsed.reason === 'bad-reply-address'
      ? noteVerdict(400, 'bad-reply-address', 'refused', 'bad-reply-address')
      : noteVerdict(400, 'invalid', 'refused', 'invalid');
  }
  const body = parsed.value;

  const nowMs = dependencies.now();
  const ticketCheck = await checkTicket(body.ticket, ticketKey, ticketKeyPrevious || undefined, nowMs, 'contact');
  if (ticketCheck === 'tooOld') return noteVerdict(409, 'ticket-expired', 'refused', 'bad-ticket');
  if (ticketCheck !== 'ok') return noteVerdict(202, 'sent', 'dropped', 'bad-ticket'); // a silent drop: bots learn nothing
  if (body.trap !== '') return noteVerdict(202, 'sent', 'dropped', 'honeypot');

  // As for notes: text far longer than the limit once normalised is refused before any matching, so the screen's work is bounded.
  if (body.message.normalize('NFKC').length > 2 * CONTACT_MESSAGE_MAX_CODE_POINTS) return noteVerdict(400, 'invalid', 'refused', 'invalid');

  // The message is screened like a note: refused whole, never redacted, and never said, logged or echoed. The reply
  // address is not screened (it is meant to be an email address) but it has already passed the strict check above.
  if (findPersonalDetails(body.message) !== null) return noteVerdict(422, 'personal-details', 'refused', 'personal-details');

  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const addressKey = await makeAddressKey(ipHashKey, utcDayOf(nowMs), address);
  const burst = await checkWithLimiter(dependencies.contactLimiter, addressKey);
  if (burst === 'unavailable') return noteVerdict(503, 'error', 'error', 'limiter-unavailable');
  if (burst === 'limited') return noteVerdict(429, 'rate-limited', 'refused', 'rate-limited');

  let quotaOutcome: Awaited<ReturnType<Dependencies['contactQuota']['admit']>>;
  try {
    quotaOutcome = await dependencies.contactQuota.admit(nowMs);
  } catch {
    quotaOutcome = 'unavailable';
  }
  if (quotaOutcome === 'unavailable') return noteVerdict(503, 'error', 'error', 'quota-unavailable');
  if (quotaOutcome === 'capReachedAlertDue') {
    await trySend(dependencies, buildCapAlertEmail('contact', contactTo, utcDayOf(nowMs)));
    return noteVerdict(503, 'paused', 'paused', 'cap');
  }
  if (quotaOutcome === 'capReached') return noteVerdict(503, 'paused', 'paused', 'cap');

  const sent = await trySend(dependencies, buildContactEmail(body, contactTo, new Date(nowMs)));
  return sent ? noteVerdict(202, 'sent', 'sent', 'none') : noteVerdict(503, 'error', 'error', 'send-failed');
}

async function postRating(request: Request, url: URL, settings: FeedbackSettings, dependencies: Dependencies): Promise<Verdict> {
  if (request.method !== 'POST') return ratingVerdict(405, 'refused', 'refused', 'method', 'POST');
  if (!isEnabled(settings.feedbackEnabled) || !isEnabled(settings.ratingEnabled)) return ratingVerdict(503, 'paused', 'paused', 'kill-switch');
  if (!isSameOrigin(request, url, true)) return ratingVerdict(403, 'refused', 'refused', 'origin');
  if (!isJsonContentType(request)) return ratingVerdict(415, 'refused', 'refused', 'content-type');

  // The starting numbers are never left unset: a missing or invalid one means ratings fail closed (spec AC89).
  const bodyLimitBytes = parsePositiveWholeNumber(settings.ratingBodyMaxBytes);
  const dailyCap = parsePositiveWholeNumber(settings.ratingDailyCap);
  if (!settings.ipHashKey || bodyLimitBytes === undefined || dailyCap === undefined) return ratingVerdict(503, 'error', 'error', 'config');

  const bodyRead = await readBodyText(request, bodyLimitBytes);
  if (bodyRead.kind === 'tooLarge') return ratingVerdict(413, 'refused', 'refused', 'too-large');
  if (bodyRead.kind === 'unreadable') return ratingVerdict(400, 'refused', 'refused', 'bad-json');
  const json = parseStrictJson(bodyRead.text);
  if (!json.ok) return ratingVerdict(400, 'refused', 'refused', 'bad-json');
  const parsed = parseRatingBody(json.value);
  if (!parsed.ok) return ratingVerdict(400, 'refused', 'refused', 'invalid');

  const pageList = readPageList(dependencies);
  if (pageList === undefined) return ratingVerdict(503, 'error', 'error', 'page-list-unavailable');
  if (!pageList.has(parsed.value.pagePath)) return ratingVerdict(400, 'refused', 'refused', 'bad-path');

  const nowMs = dependencies.now();
  const utcDay = utcDayOf(nowMs);
  const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const burst = await checkWithLimiter(dependencies.ratingLimiter, await makeAddressKey(settings.ipHashKey, utcDay, address));
  if (burst === 'unavailable') return ratingVerdict(503, 'error', 'error', 'limiter-unavailable');
  if (burst === 'limited') return ratingVerdict(429, 'refused', 'refused', 'rate-limited');

  // Once this isolate has seen the cap reached today, it stops asking the counter until the next UTC day (spec R21).
  if (dependencies.ratingCapFlag.fullDay === utcDay) return ratingVerdict(503, 'refused', 'refused', 'cap');

  let outcome: Awaited<ReturnType<Dependencies['ratings']['recordRating']>>;
  try {
    outcome = await dependencies.ratings.recordRating(parsed.value.pagePath, parsed.value.rating, utcDay);
  } catch {
    outcome = 'unavailable';
  }
  switch (outcome) {
    case 'counted':
      return ratingVerdict(200, 'counted', 'counted', 'none');
    case 'capReached':
      dependencies.ratingCapFlag.fullDay = utcDay;
      return ratingVerdict(503, 'refused', 'refused', 'cap');
    case 'capReachedAlertDue':
      dependencies.ratingCapFlag.fullDay = utcDay;
      if (looksLikeSingleAddress(settings.feedbackTo)) await trySend(dependencies, buildCapAlertEmail('ratings', settings.feedbackTo, utcDay));
      return ratingVerdict(503, 'refused', 'refused', 'cap');
    case 'unavailable':
      return ratingVerdict(503, 'error', 'error', 'store-unavailable');
    default:
      return outcome satisfies never;
  }
}
