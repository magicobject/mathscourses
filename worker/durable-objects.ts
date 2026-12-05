// The two Durable Object classes. Each is a thin wrapper: the logic is in quota-logic.ts and rating-logic.ts.
// Neither has a fetch handler, so nothing can reach them over HTTP; only the Worker's own code calls their methods.
// Every method catches everything and logs only the fixed line (spec AC40), never an error message, path or count.
import { DurableObject } from 'cloudflare:workers';
import { QuotaLogic } from './quota-logic.ts';
import { RatingCountsLogic } from './rating-logic.ts';
import type { AdmitOutcome } from './quota-logic.ts';
import type { QuotaCaps, Rating, RatingRow, RecordRatingOutcome } from './types.ts';
import type { WorkerEnvironment } from './environment.ts';

function logStoreFailure(): void {
  console.log(JSON.stringify({ outcome: 'error', status: 500, errorCode: 'store-unavailable' }));
}

/** Holds exactly five numbers: the worldwide cap on notes. */
export class FeedbackQuota extends DurableObject<WorkerEnvironment> {
  private readonly logic: QuotaLogic | undefined;

  constructor(ctx: DurableObjectState, env: WorkerEnvironment) {
    super(ctx, env);
    try {
      this.logic = new QuotaLogic(ctx.storage.kv);
    } catch {
      logStoreFailure();
    }
  }

  /** `caps` names the instance's limits; the notes' instance omits it and gets the notes' caps. */
  admit(nowMs: number, caps?: QuotaCaps): AdmitOutcome | 'unavailable' {
    try {
      // Fail closed: caps that are not positive whole numbers mean nothing is admitted.
      if (caps !== undefined && !(Number.isInteger(caps.perHour) && caps.perHour > 0 && Number.isInteger(caps.perDay) && caps.perDay > 0)) return 'unavailable';
      return this.logic ? this.logic.admit(nowMs, caps) : 'unavailable';
    } catch {
      logStoreFailure();
      return 'unavailable';
    }
  }
}

/** Holds the anonymous rating counts: one row per page per day, and one cap row per day. */
export class RatingCounts extends DurableObject<WorkerEnvironment> {
  private readonly logic: RatingCountsLogic | undefined;

  constructor(ctx: DurableObjectState, env: WorkerEnvironment) {
    super(ctx, env);
    try {
      this.logic = new RatingCountsLogic(ctx.storage.kv, env.RATING_DAILY_CAP);
    } catch {
      logStoreFailure(); // for example a missing or invalid cap: nothing is counted
    }
  }

  recordRating(pagePath: string, rating: Rating, utcDay: string): RecordRatingOutcome {
    try {
      return this.logic ? this.logic.recordRating(pagePath, rating, utcDay) : 'unavailable';
    } catch {
      logStoreFailure();
      return 'unavailable';
    }
  }

  readPeriod(fromDay: string, toDay: string): RatingRow[] {
    try {
      if (!this.logic) throw new Error('unavailable');
      return this.logic.readPeriod(fromDay, toDay);
    } catch {
      logStoreFailure();
      throw new Error('unavailable');
    }
  }

  purgeBefore(cutoffDay: string): void {
    try {
      if (!this.logic) throw new Error('unavailable');
      this.logic.purgeBefore(cutoffDay);
    } catch {
      logStoreFailure();
      throw new Error('unavailable');
    }
  }
}
