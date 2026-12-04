// Turns an untrusted JSON body into a typed value, once, at the edge. Anything unexpected is refused: unknown or
// missing fields, wrong types, values outside their lists, over-long text. Nothing here ever returns the bad input.
import { MAX_BOX_CODE_POINTS, RATINGS, ROLES } from './limits.mjs';
import { cleanText, countCodePoints } from './text.ts';
import type { JsonValue } from './strict-json.ts';
import type { Rating, Role } from './types.ts';

export type Parsed<T> = { readonly ok: true; readonly value: T } | { readonly ok: false };

export interface FeedbackBody {
  readonly ticket: string;
  readonly pagePath: string;
  readonly role: Role;
  readonly liked: string;
  readonly problem: string;
  readonly improve: string;
  /** The hidden spam-trap field: a person never fills it in. */
  readonly trap: string;
  readonly rating: Rating | undefined;
}

export interface RatingBody {
  readonly pagePath: string;
  readonly rating: Rating;
}

const FEEDBACK_KEYS = ['ticket', 'pagePath', 'role', 'liked', 'problem', 'improve', 'reference'] as const;
const MAX_TICKET_LENGTH = 200;
const MAX_PATH_LENGTH = 300;

const refused = { ok: false } as const;

function asPlainObject(value: JsonValue): { readonly [key: string]: JsonValue } | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as { readonly [key: string]: JsonValue }) : undefined;
}

function hasOnlyKeys(object: { readonly [key: string]: JsonValue }, allowed: readonly string[]): boolean {
  return Object.keys(object).every((key) => allowed.includes(key));
}

function pickFrom<T extends string>(list: readonly T[], value: JsonValue | undefined): T | undefined {
  return typeof value === 'string' ? list.find((item) => item === value) : undefined;
}

function isShortString(value: JsonValue | undefined, maxLength: number): value is string {
  return typeof value === 'string' && value.length <= maxLength;
}

export function parseRatingBody(json: JsonValue): Parsed<RatingBody> {
  const object = asPlainObject(json);
  if (!object || !hasOnlyKeys(object, ['pagePath', 'rating']) || Object.keys(object).length !== 2) return refused;
  const pagePath = object['pagePath'];
  const rating = pickFrom(RATINGS, object['rating']);
  if (!isShortString(pagePath, MAX_PATH_LENGTH) || rating === undefined) return refused;
  return { ok: true, value: { pagePath, rating } };
}

export function parseFeedbackBody(json: JsonValue): Parsed<FeedbackBody> {
  const object = asPlainObject(json);
  if (!object || !hasOnlyKeys(object, [...FEEDBACK_KEYS, 'rating'])) return refused;
  if (!FEEDBACK_KEYS.every((key) => Object.hasOwn(object, key))) return refused;

  const ticket = object['ticket'];
  const pagePath = object['pagePath'];
  const role = pickFrom(ROLES, object['role']);
  const boxes = [object['liked'], object['problem'], object['improve']];
  const trap = object['reference'];
  if (!isShortString(ticket, MAX_TICKET_LENGTH) || !isShortString(pagePath, MAX_PATH_LENGTH) || role === undefined) return refused;
  if (typeof trap !== 'string' || trap.length > MAX_PATH_LENGTH) return refused;

  const [liked, problem, improve] = boxes;
  if (typeof liked !== 'string' || typeof problem !== 'string' || typeof improve !== 'string') return refused;
  if ([liked, problem, improve].some((text) => countCodePoints(text) > MAX_BOX_CODE_POINTS)) return refused;

  let rating: Rating | undefined;
  if (Object.hasOwn(object, 'rating')) {
    rating = pickFrom(RATINGS, object['rating']);
    if (rating === undefined) return refused; // null, an empty string, another word, or text with a line break
  }
  return {
    ok: true,
    value: { ticket, pagePath, role, liked: cleanText(liked), problem: cleanText(problem), improve: cleanText(improve), trap, rating },
  };
}

/** True when at least one box holds something other than blank space. */
export function hasSomeText(body: FeedbackBody): boolean {
  return [body.liked, body.problem, body.improve].some((text) => text.trim() !== '');
}
