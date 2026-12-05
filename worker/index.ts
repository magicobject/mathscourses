// The Worker's entry point. Requests under /api/ are handled here; everything else goes to the static site untouched.
// All the rules live in handler.ts and scheduled.ts; this file only connects them to Cloudflare's bindings.
import pageListFile from './generated/page-list.json';
import { handleFeedbackRequest } from './handler.ts';
import { applyContactGate, applyGoLiveGate } from './go-live-gate.ts';
import { CONTACT_PER_DAY_CAP, CONTACT_PER_HOUR_CAP, CONTACT_QUOTA_INSTANCE } from './limits.mjs';
import { runDailyRatingJob } from './scheduled.ts';
import type { WorkerEnvironment } from './environment.ts';
import type { CapFlag, Dependencies, FeedbackSettings, LogLine, PageEntry, PageList } from './types.ts';

export { FeedbackQuota, RatingCounts } from './durable-objects.ts';

/** The one named instance of each Durable Object. */
const QUOTA_INSTANCE = 'site';
const RATING_INSTANCE = 'site';
/** The contact page's counter is its own instance of the same class, with its own caps. */
const CONTACT_CAPS = { perHour: CONTACT_PER_HOUR_CAP, perDay: CONTACT_PER_DAY_CAP } as const;

// Each Worker isolate remembers in memory that the rating cap was reached today (spec R21).
const ratingCapFlag: CapFlag = { fullDay: null };

let cachedPageList: PageList | undefined;
function readBundledPageList(): PageList {
  cachedPageList ??= new Map<string, PageEntry>(pageListFile.pages.map((page): [string, PageEntry] => [page.path, page]));
  return cachedPageList;
}

function settingsFrom(env: WorkerEnvironment): FeedbackSettings {
  // The go-live gates (worker/go-live-gate.ts) force the form, ratings and digest off, and separately the contact page,
  // until each has had its security review.
  return applyContactGate(applyGoLiveGate({
    feedbackEnabled: env.FEEDBACK_ENABLED,
    ratingEnabled: env.RATING_ENABLED,
    ticketKey: env.TICKET_KEY,
    ticketKeyPrevious: env.TICKET_KEY_PREVIOUS,
    ipHashKey: env.IP_HASH_KEY,
    feedbackTo: env.FEEDBACK_TO,
    ratingBodyMaxBytes: env.RATING_BODY_MAX_BYTES,
    ratingDailyCap: env.RATING_DAILY_CAP,
    contactEnabled: env.CONTACT_ENABLED,
    contactTo: env.CONTACT_TO,
  }));
}

function dependenciesFrom(env: WorkerEnvironment): Dependencies {
  return {
    now: () => Date.now(),
    log: (line: LogLine) => console.log(JSON.stringify(line)),
    sendEmail: async (message) => { await env.EMAIL.send({ from: message.from, to: message.to, subject: message.subject, text: message.text }); },
    feedbackLimiter: env.FEEDBACK_RATE_LIMITER,
    ratingLimiter: env.RATING_RATE_LIMITER,
    contactLimiter: env.CONTACT_RATE_LIMITER,
    quota: { admit: (nowMs) => env.FEEDBACK_QUOTA.getByName(QUOTA_INSTANCE).admit(nowMs) },
    contactQuota: { admit: (nowMs) => env.FEEDBACK_QUOTA.getByName(CONTACT_QUOTA_INSTANCE).admit(nowMs, CONTACT_CAPS) },
    ratings: {
      recordRating: (pagePath, rating, utcDay) => env.RATING_COUNTS.getByName(RATING_INSTANCE).recordRating(pagePath, rating, utcDay),
      readPeriod: (fromDay, toDay) => env.RATING_COUNTS.getByName(RATING_INSTANCE).readPeriod(fromDay, toDay),
      purgeBefore: (cutoffDay) => env.RATING_COUNTS.getByName(RATING_INSTANCE).purgeBefore(cutoffDay),
    },
    pageList: readBundledPageList,
    serveAsset: (request) => env.ASSETS.fetch(request),
    ratingCapFlag,
  };
}

export default {
  fetch(request: Request, env: WorkerEnvironment): Promise<Response> {
    return handleFeedbackRequest(request, settingsFrom(env), dependenciesFrom(env));
  },
  async scheduled(_controller: ScheduledController, env: WorkerEnvironment): Promise<void> {
    await runDailyRatingJob(settingsFrom(env), dependenciesFrom(env));
  },
} satisfies ExportedHandler<WorkerEnvironment>;
