// Types shared by the Worker's modules. Types only: this file has no runtime code.
import type { CONTACT_TOPICS, RATINGS, ROLES } from './limits.mjs';

export type Rating = (typeof RATINGS)[number];
export type Role = (typeof ROLES)[number];
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

/** One course page that the form may name: the build writes this list and bundles it into the Worker. */
export interface PageEntry {
  readonly path: string;
  readonly title: string;
  readonly course: string;
}
export type PageList = ReadonlyMap<string, PageEntry>;

/** What the Worker reads from its environment. Every secret may be missing: missing always fails closed. */
export interface FeedbackSettings {
  /** Kill switch for all four routes: anything other than the exact text "true" means paused. */
  readonly feedbackEnabled: string | undefined;
  /** Kill switch for ratings and the digest only: anything other than "true" means paused. */
  readonly ratingEnabled: string | undefined;
  readonly ticketKey: string | undefined;
  /** The previous ticket key, kept for the two hours after a rotation. */
  readonly ticketKeyPrevious: string | undefined;
  readonly ipHashKey: string | undefined;
  /** Where notes and alerts are sent. A secret, never in git. */
  readonly feedbackTo: string | undefined;
  /** Starting numbers for ratings (spec A10): each must be a positive whole number or ratings fail closed. */
  readonly ratingBodyMaxBytes: string | number | undefined;
  readonly ratingDailyCap: string | number | undefined;
  /** Kill switch for the contact page's two routes only: anything other than the exact text "true" means paused. Its own secret. */
  readonly contactEnabled: string | undefined;
  /** Where contact messages and their cap alert go. A secret, never in git, and the only source of a contact email's "to". */
  readonly contactTo: string | undefined;
}

export interface OutgoingEmail {
  readonly from: string;
  readonly to: string;
  readonly subject: string;
  readonly text: string;
}

export interface RateLimiter {
  limit(options: { readonly key: string }): Promise<{ readonly success: boolean }>;
}

/** The answer from the worldwide notes counter (FeedbackQuota). "unavailable" means it could not be asked. */
export type QuotaOutcome = 'admitted' | 'capReached' | 'capReachedAlertDue' | 'unavailable';
export interface NoteQuota {
  admit(nowMs: number): Promise<QuotaOutcome>;
}
/** One worldwide counter's two caps. The notes counter and the contact page's counter each have their own. */
export interface QuotaCaps {
  readonly perHour: number;
  readonly perDay: number;
}

export type RecordRatingOutcome = 'counted' | 'capReached' | 'capReachedAlertDue' | 'unavailable';

/** One day's anonymous counts for one page. */
export interface RatingRow {
  readonly utcDay: string;
  readonly pagePath: string;
  readonly happyCount: number;
  readonly notSureCount: number;
  readonly unhappyCount: number;
}
export interface RatingStore {
  recordRating(pagePath: string, rating: Rating, utcDay: string): Promise<RecordRatingOutcome>;
  /** All count rows from `fromDay` to `toDay` inclusive. Throws if the store cannot be read. */
  readPeriod(fromDay: string, toDay: string): Promise<readonly RatingRow[]>;
  /** Deletes every row dated before `cutoffDay`. */
  purgeBefore(cutoffDay: string): Promise<void>;
}

/** The only line the Worker ever logs: no text, path, header, address or error message. */
export type LogOutcome = 'sent' | 'dropped' | 'counted' | 'ticket' | 'refused' | 'paused' | 'error' | 'digest-sent' | 'digest-skipped';
export type LogErrorCode =
  | 'none' | 'kill-switch' | 'origin' | 'method' | 'content-type' | 'too-large' | 'bad-json' | 'invalid'
  | 'bad-ticket' | 'honeypot' | 'bad-path' | 'rate-limited' | 'cap' | 'quota-unavailable' | 'limiter-unavailable'
  | 'page-list-unavailable' | 'store-unavailable' | 'send-failed' | 'config' | 'not-found' | 'internal' | 'personal-details'
  | 'bad-reply-address';
export interface LogLine {
  readonly outcome: LogOutcome;
  readonly status: number;
  readonly errorCode: LogErrorCode;
}

/** Counts whether the in-memory "cap full today" flag is set for this isolate (spec R21, AC87). */
export interface CapFlag {
  fullDay: string | null;
}

export interface Dependencies {
  now(): number;
  log(line: LogLine): void;
  sendEmail(message: OutgoingEmail): Promise<void>;
  feedbackLimiter: RateLimiter;
  ratingLimiter: RateLimiter;
  /** The contact page's own burst limiter (its own namespace, so it never shares a count with notes or ratings). */
  contactLimiter: RateLimiter;
  quota: NoteQuota;
  /** The contact page's own worldwide counter (its own Durable Object instance and its own caps). */
  contactQuota: NoteQuota;
  ratings: RatingStore;
  /** Throws if the list cannot be read. */
  pageList(): PageList;
  /** Hands a request that is not under /api/ to the static site untouched. */
  serveAsset(request: Request): Promise<Response>;
  readonly ratingCapFlag: CapFlag;
}
