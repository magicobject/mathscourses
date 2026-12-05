// What Cloudflare hands the Worker: its bindings (set in wrangler.json) and its secrets (set by the owner in Cloudflare).
// Every secret is optional here because a missing one must fail closed, never crash.
import type { FeedbackQuota, RatingCounts } from './durable-objects.ts';

export interface WorkerEnvironment {
  readonly ASSETS: Fetcher;
  readonly EMAIL: SendEmail;
  readonly FEEDBACK_RATE_LIMITER: RateLimit;
  readonly RATING_RATE_LIMITER: RateLimit;
  readonly CONTACT_RATE_LIMITER: RateLimit;
  readonly FEEDBACK_QUOTA: DurableObjectNamespace<FeedbackQuota>;
  readonly RATING_COUNTS: DurableObjectNamespace<RatingCounts>;
  /** Plain settings from wrangler.json "vars". */
  readonly RATING_BODY_MAX_BYTES?: string | number;
  readonly RATING_DAILY_CAP?: string | number;
  /** Secrets. */
  readonly FEEDBACK_ENABLED?: string;
  readonly RATING_ENABLED?: string;
  readonly FEEDBACK_TO?: string;
  readonly TICKET_KEY?: string;
  readonly TICKET_KEY_PREVIOUS?: string;
  readonly IP_HASH_KEY?: string;
  /** The contact page's own kill switch and recipient (separate from the notes' FEEDBACK_ENABLED and FEEDBACK_TO). */
  readonly CONTACT_ENABLED?: string;
  readonly CONTACT_TO?: string;
}
