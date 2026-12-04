// The logic of the anonymous rating counter (RatingCounts), kept apart from the Durable Object class so it can be
// tested without Cloudflare. Two kinds of record and nothing else (spec AC63): one count record per page per day, and
// one cap record per day. No address, hash, ticket, finer time, user agent or identifier is ever stored.
import type { SyncKv } from './quota-logic.ts';
import type { Rating, RatingRow, RecordRatingOutcome } from './types.ts';

type RecordResult = Exclude<RecordRatingOutcome, 'unavailable'>;

/** Stored under the key "count:<utcDay>:<pagePath>". */
interface CountRecord {
  utcDay: string;
  pagePath: string;
  happyCount: number;
  notSureCount: number;
  unhappyCount: number;
}
/** Stored under the key "cap:<utcDay>". */
interface CapRecord {
  utcDay: string;
  dayTotal: number;
  capAlertSent: boolean;
}

const COUNT_PREFIX = 'count:';
const CAP_PREFIX = 'cap:';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function isCountRecord(value: unknown): value is CountRecord {
  return isRecord(value) && typeof value['utcDay'] === 'string' && typeof value['pagePath'] === 'string'
    && typeof value['happyCount'] === 'number' && typeof value['notSureCount'] === 'number' && typeof value['unhappyCount'] === 'number';
}

function isCapRecord(value: unknown): value is CapRecord {
  return isRecord(value) && typeof value['utcDay'] === 'string' && typeof value['dayTotal'] === 'number' && typeof value['capAlertSent'] === 'boolean';
}

/** The starting numbers must be present and positive whole numbers, or counting fails closed (spec AC89). */
export function parsePositiveWholeNumber(value: string | number | undefined): number | undefined {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value > 0 ? value : undefined;
  if (typeof value === 'string' && /^[1-9]\d{0,9}$/.test(value.trim())) return Number(value.trim());
  return undefined;
}

export class RatingCountsLogic {
  private readonly kv: SyncKv;
  private readonly dailyCap: number;

  /** Throws if the daily cap is missing or not a positive whole number, so nothing is counted. */
  constructor(kv: SyncKv, dailyCap: string | number | undefined) {
    const cap = parsePositiveWholeNumber(dailyCap);
    if (cap === undefined) throw new Error('rating cap not set');
    this.dailyCap = cap;
    this.kv = kv;
  }

  /**
   * Checks the daily cap and adds one in the same call, so two calls at once cannot go past the cap.
   * `utcDay` comes from the Worker's clock, never from the request.
   */
  recordRating(pagePath: string, rating: Rating, utcDay: string): RecordResult {
    const storedCap = this.kv.get<unknown>(`${CAP_PREFIX}${utcDay}`);
    const cap: CapRecord = isCapRecord(storedCap) ? storedCap : { utcDay, dayTotal: 0, capAlertSent: false };

    if (cap.dayTotal >= this.dailyCap) {
      if (cap.capAlertSent) return 'capReached';
      this.kv.put(`${CAP_PREFIX}${utcDay}`, { ...cap, capAlertSent: true });
      return 'capReachedAlertDue';
    }
    const countKey = `${COUNT_PREFIX}${utcDay}:${pagePath}`;
    const storedCount = this.kv.get<unknown>(countKey);
    const count: CountRecord = isCountRecord(storedCount)
      ? storedCount
      : { utcDay, pagePath, happyCount: 0, notSureCount: 0, unhappyCount: 0 };
    this.kv.put(countKey, withOneMore(count, rating));
    this.kv.put(`${CAP_PREFIX}${utcDay}`, { ...cap, dayTotal: cap.dayTotal + 1 });
    return 'counted';
  }

  /** Every count row from `fromDay` to `toDay`, both included. */
  readPeriod(fromDay: string, toDay: string): RatingRow[] {
    const rows: RatingRow[] = [];
    // Day keys sort as text, so "count:<toDay>;" (the character after ":") is the end of the range.
    for (const [, value] of this.kv.list<unknown>({ start: `${COUNT_PREFIX}${fromDay}:`, end: `${COUNT_PREFIX}${toDay};` })) {
      if (isCountRecord(value)) rows.push({ ...value });
    }
    return rows;
  }

  /** Deletes every record dated before `cutoffDay`. Today's records are newer, so they stay. */
  purgeBefore(cutoffDay: string): void {
    for (const prefix of [COUNT_PREFIX, CAP_PREFIX]) {
      for (const [key] of [...this.kv.list<unknown>({ prefix, end: `${prefix}${cutoffDay}` })]) this.kv.delete(key);
    }
  }
}

function withOneMore(count: CountRecord, rating: Rating): CountRecord {
  switch (rating) {
    case 'happy': return { ...count, happyCount: count.happyCount + 1 };
    case 'not-sure': return { ...count, notSureCount: count.notSureCount + 1 };
    case 'unhappy': return { ...count, unhappyCount: count.unhappyCount + 1 };
    default: return rating satisfies never;
  }
}
