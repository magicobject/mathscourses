// The logic of the worldwide note counter (FeedbackQuota), kept apart from the Durable Object class so it can be
// tested without Cloudflare. It stores exactly five values under one key (spec AC32): no address, no hash, no text.
import { NOTES_PER_DAY_CAP, NOTES_PER_HOUR_CAP } from './limits.mjs';
import type { QuotaCaps } from './types.ts';

/** The notes' caps: what the counter uses unless the caller names others (the contact page names its own). */
export const NOTE_CAPS: QuotaCaps = { perHour: NOTES_PER_HOUR_CAP, perDay: NOTES_PER_DAY_CAP };

/** The small synchronous key-value store a SQLite-backed Durable Object provides (ctx.storage.kv). */
export interface SyncKv {
  get<T = unknown>(key: string): T | undefined;
  put<T>(key: string, value: T): void;
  delete(key: string): boolean;
  list<T = unknown>(options?: { prefix?: string; start?: string; end?: string }): Iterable<[string, T]>;
}

export interface QuotaRecord {
  utcDay: string;
  dayCount: number;
  hourStart: number;
  hourCount: number;
  capAlertSent: boolean;
}

const QUOTA_KEY = 'quota';
const HOUR_MS = 60 * 60 * 1000;

export type AdmitOutcome = 'admitted' | 'capReached' | 'capReachedAlertDue';

export function utcDayOf(nowMs: number): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

function isQuotaRecord(value: unknown): value is QuotaRecord {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record['utcDay'] === 'string' && typeof record['dayCount'] === 'number' && typeof record['hourStart'] === 'number'
    && typeof record['hourCount'] === 'number' && typeof record['capAlertSent'] === 'boolean';
}

export class QuotaLogic {
  private readonly kv: SyncKv;

  constructor(kv: SyncKv) {
    this.kv = kv;
  }

  /**
   * Counts one note against the hour and day caps. At the cap it refuses, and says once per UTC day that an alert
   * is due. The call runs to the end without waiting, so two calls can never both take the last place.
   */
  admit(nowMs: number, caps: QuotaCaps = NOTE_CAPS): AdmitOutcome {
    const utcDay = utcDayOf(nowMs);
    const hourStart = Math.floor(nowMs / HOUR_MS) * HOUR_MS;
    const stored = this.kv.get<unknown>(QUOTA_KEY);
    const previous: QuotaRecord = isQuotaRecord(stored) ? stored : { utcDay, dayCount: 0, hourStart, hourCount: 0, capAlertSent: false };
    const record: QuotaRecord = {
      utcDay,
      dayCount: previous.utcDay === utcDay ? previous.dayCount : 0,
      hourStart,
      hourCount: previous.hourStart === hourStart ? previous.hourCount : 0,
      capAlertSent: previous.utcDay === utcDay ? previous.capAlertSent : false,
    };

    if (record.dayCount >= caps.perDay || record.hourCount >= caps.perHour) {
      const alertIsDue = !record.capAlertSent;
      this.kv.put(QUOTA_KEY, { ...record, capAlertSent: true });
      return alertIsDue ? 'capReachedAlertDue' : 'capReached';
    }
    this.kv.put(QUOTA_KEY, { ...record, dayCount: record.dayCount + 1, hourCount: record.hourCount + 1 });
    return 'admitted';
  }
}
