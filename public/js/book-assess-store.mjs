// Storage for the diagnostic assessment (spec section 3.9). Pure functions over plain values:
// the page passes in the raw string it read and writes back what serialize() returns, so
// test-unit/book-assess-store.test.mjs can check every rule without a browser.
//
// store = { v: 1, skills: { 'topicId#skillId': [{ r, d, k, o }, ...] }, runs: [{ d, k, t }, ...] }
// Anything that fails validation means the WHOLE key is ignored (an empty store is used).
// Stored values are never put in a link, selector, attribute or innerHTML by the pages: they are
// only ever used as keys into the build-time skill table.

import { OUTCOME_CODES } from './book-assess-score.mjs';

export const STORE_VERSION = 1;
export const MAX_RAW_BYTES = 32 * 1024;
export const MAX_OUTCOMES_PER_SKILL = 6;
export const MAX_RUNS = 40;
export const MAX_DRAFT_ANSWERS = 30;
export const MAX_DRAFT_ANSWER_LENGTH = 60;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const OUTCOME_SET = new Set(OUTCOME_CODES);
const KINDS = new Set(['place', 'topic']);

export const assessKey = (bookId) => `mc-${bookId}-assess-v1`;
export const draftKey = (bookId) => `mc-${bookId}-assess-draft`;

export function emptyStore() {
  return { v: STORE_VERSION, skills: {}, runs: [] };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isRealDate(text) {
  if (typeof text !== 'string' || !ISO_DATE.test(text)) return false;
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/**
 * Read the stored string. `allowed` = { skillKeys: Set of 'topicId#skillId', topicIds: Set }
 * built from the build's skill table. Returns a valid store, or an empty one.
 */
export function parseStore(raw, allowed) {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_RAW_BYTES) return emptyStore();
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyStore();
  }
  if (!isPlainObject(parsed) || parsed.v !== STORE_VERSION) return emptyStore();
  if (!isPlainObject(parsed.skills) || !Array.isArray(parsed.runs)) return emptyStore();
  if (parsed.runs.length > MAX_RUNS) return emptyStore();

  const runs = [];
  for (const run of parsed.runs) {
    if (!isPlainObject(run) || !isRealDate(run.d) || !KINDS.has(run.k)) return emptyStore();
    if (run.k === 'place' ? run.t !== undefined && run.t !== null : typeof run.t !== 'string' || !allowed.topicIds.has(run.t)) return emptyStore();
    runs.push(run.k === 'place' ? { d: run.d, k: 'place', t: null } : { d: run.d, k: 'topic', t: run.t });
  }

  const skills = {};
  for (const key of Object.keys(parsed.skills)) {
    if (!allowed.skillKeys.has(key)) return emptyStore();
    const list = parsed.skills[key];
    if (!Array.isArray(list) || list.length > MAX_OUTCOMES_PER_SKILL) return emptyStore();
    const clean = [];
    for (const entry of list) {
      if (!isPlainObject(entry)) return emptyStore();
      if (!Number.isInteger(entry.r) || entry.r < 0 || entry.r >= runs.length) return emptyStore();
      if (!isRealDate(entry.d) || !KINDS.has(entry.k) || !OUTCOME_SET.has(entry.o)) return emptyStore();
      clean.push({ r: entry.r, d: entry.d, k: entry.k, o: entry.o });
    }
    skills[key] = clean;
  }
  return { v: STORE_VERSION, skills, runs };
}

export function serialize(store) {
  return JSON.stringify({ v: STORE_VERSION, skills: store.skills, runs: store.runs });
}

/** Begin a run. Returns { store, runIndex }. The oldest run is dropped past MAX_RUNS. */
export function startRun(store, { d, k, t = null }) {
  let runs = [...store.runs, { d, k, t: k === 'place' ? null : t }];
  let skills = store.skills;
  if (runs.length > MAX_RUNS) {
    runs = runs.slice(1);
    skills = {};
    for (const key of Object.keys(store.skills)) {
      const kept = store.skills[key].filter((entry) => entry.r > 0).map((entry) => ({ ...entry, r: entry.r - 1 }));
      if (kept.length) skills[key] = kept;
    }
  }
  return { store: { v: STORE_VERSION, skills, runs }, runIndex: runs.length - 1 };
}

function addOutcome(skills, key, entry) {
  const list = [...(skills[key] || []), entry];
  return { ...skills, [key]: list.slice(-MAX_OUTCOMES_PER_SKILL) };
}

/**
 * Record one answer. `skillKey` is the skill asked; `outcome` one of OUTCOME_CODES.
 * For an `earlier` outcome, `earlierKey` names the earlier skill, which is recorded as well
 * (spec 3.6), so two earlier answers flag it. Returns a new store.
 */
export function recordAnswer(store, runIndex, { skillKey, outcome, earlierKey = null, today }) {
  const run = store.runs[runIndex];
  if (!run) throw new Error('no such run');
  const entry = { r: runIndex, d: today, k: run.k, o: outcome };
  let skills = addOutcome(store.skills, skillKey, entry);
  if (outcome === 'earlier' && earlierKey) skills = addOutcome(skills, earlierKey, entry);
  return { ...store, skills };
}

/** The unfinished run's typed answers, kept in sessionStorage only. */
export function parseDraft(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_RAW_BYTES) return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed) || parsed.length > MAX_DRAFT_ANSWERS) return [];
  return parsed.map((answer) => (typeof answer === 'string' ? answer.slice(0, MAX_DRAFT_ANSWER_LENGTH) : ''));
}

/** Add an answer to the draft, cut to the allowed length. Returns a new array. */
export function addDraftAnswer(draft, text) {
  return [...draft, String(text).slice(0, MAX_DRAFT_ANSWER_LENGTH)].slice(-MAX_DRAFT_ANSWERS);
}

/** "Clear my results": remove the assessment, the draft and anything else derived. */
export function clearAll(bookId, { local, session }, extraKeys = []) {
  local.removeItem(assessKey(bookId));
  session.removeItem(draftKey(bookId));
  for (const key of extraKeys) {
    local.removeItem(key);
    session.removeItem(key);
  }
}

/** The allowlist the build's skill table gives: { skillKeys, topicIds, tierOfKey }. */
export function allowedFromSkills(skillTable) {
  const skillKeys = new Set();
  const topicIds = new Set(Object.keys(skillTable));
  const tierOfKey = {};
  for (const [topicId, list] of Object.entries(skillTable)) {
    for (const skill of list) {
      skillKeys.add(`${topicId}#${skill.id}`);
      tierOfKey[`${topicId}#${skill.id}`] = skill.tier;
    }
  }
  return { skillKeys, topicIds, tierOfKey };
}
