import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS } from '../src/book/skills.mjs';
import {
  parseStore, serialize, emptyStore, startRun, recordAnswer, parseDraft, addDraftAnswer, clearAll,
  allowedFromSkills, assessKey, draftKey, MAX_RAW_BYTES, MAX_OUTCOMES_PER_SKILL, MAX_RUNS,
  MAX_DRAFT_ANSWER_LENGTH,
} from '../public/js/book-assess-store.mjs';
import { skillState } from '../public/js/book-assess-score.mjs';

const allowed = allowedFromSkills(SKILLS);
const key = `fractions#${SKILLS.fractions[0].id}`;
const other = `ratio#${SKILLS.ratio[0].id}`;
const good = () => ({
  v: 1,
  skills: { [key]: [{ r: 0, d: '2026-12-17', k: 'topic', o: 'right' }] },
  runs: [{ d: '2026-12-17', k: 'topic', t: 'fractions' }],
});
const parse = (value) => parseStore(typeof value === 'string' ? value : JSON.stringify(value), allowed);
const isEmpty = (store) => store.runs.length === 0 && Object.keys(store.skills).length === 0;

test('AC21: a well-formed store round-trips', () => {
  const store = parse(good());
  assert.deepEqual(store, good());
  assert.deepEqual(parseStore(serialize(store), allowed), store);
});

test('AC21: malformed, oversized, wrong-type and empty input all give an empty store', () => {
  assert.ok(isEmpty(parseStore(null, allowed)));
  assert.ok(isEmpty(parseStore('', allowed)));
  assert.ok(isEmpty(parseStore('{not json', allowed)));
  assert.ok(isEmpty(parseStore('[]', allowed)));
  assert.ok(isEmpty(parseStore('null', allowed)));
  assert.ok(isEmpty(parseStore('x'.repeat(MAX_RAW_BYTES + 1), allowed)));
  const padded = JSON.stringify({ ...good(), pad: 'x'.repeat(MAX_RAW_BYTES) });
  assert.ok(isEmpty(parseStore(padded, allowed)));
});

test('AC21: __proto__ and unknown ids are refused, and nothing leaks onto Object.prototype', () => {
  assert.ok(isEmpty(parseStore('{"v":1,"runs":[],"skills":{"__proto__":[]}}', allowed)));
  assert.ok(isEmpty(parseStore('{"v":1,"runs":[],"skills":{"constructor#x":[]}}', allowed)));
  const bad = good();
  bad.skills['fractions#not-a-skill'] = bad.skills[key];
  assert.ok(isEmpty(parse(bad)));
  const badTopic = good();
  badTopic.runs[0].t = 'not-a-topic';
  assert.ok(isEmpty(parse(badTopic)));
  assert.equal({}.polluted, undefined);
});

test('AC21: a run index that points at no run ignores the whole key', () => {
  const bad = good();
  bad.skills[key][0].r = 1;
  assert.ok(isEmpty(parse(bad)));
  bad.skills[key][0].r = -1;
  assert.ok(isEmpty(parse(bad)));
  bad.skills[key][0].r = 0.5;
  assert.ok(isEmpty(parse(bad)));
  bad.skills[key][0].r = '0';
  assert.ok(isEmpty(parse(bad)));
});

test('AC21: non-string or impossible dates, unknown outcome codes, old versions and over-long lists are refused', () => {
  const dates = [20261217, '2026-12-1', '2026-13-01', '2026-02-30', '<script>', null];
  for (const d of dates) {
    const bad = good();
    bad.skills[key][0].d = d;
    assert.ok(isEmpty(parse(bad)), `date ${d}`);
    const badRun = good();
    badRun.runs[0].d = d;
    assert.ok(isEmpty(parse(badRun)), `run date ${d}`);
  }
  const badCode = good();
  badCode.skills[key][0].o = 'javascript:alert(1)';
  assert.ok(isEmpty(parse(badCode)));
  for (const v of [0, 2, '1', undefined]) assert.ok(isEmpty(parse({ ...good(), v })), `version ${v}`);
  const long = good();
  long.skills[key] = Array.from({ length: MAX_OUTCOMES_PER_SKILL + 1 }, () => long.skills[key][0]);
  assert.ok(isEmpty(parse(long)));
  const manyRuns = good();
  manyRuns.runs = Array.from({ length: MAX_RUNS + 1 }, () => manyRuns.runs[0]);
  assert.ok(isEmpty(parse(manyRuns)));
});

test('unknown extra fields are dropped, not kept', () => {
  const extra = good();
  extra.skills[key][0].html = '<img onerror=alert(1)>';
  extra.runs[0].note = 'x';
  const store = parse(extra);
  assert.deepEqual(store, good());
});

test('startRun and recordAnswer build a store that parses back', () => {
  let { store, runIndex } = startRun(emptyStore(), { d: '2026-12-17', k: 'topic', t: 'fractions' });
  assert.equal(runIndex, 0);
  store = recordAnswer(store, runIndex, { skillKey: key, outcome: 'method', today: '2026-12-17' });
  store = recordAnswer(store, runIndex, { skillKey: key, outcome: 'right', today: '2026-12-17' });
  assert.deepEqual(parseStore(serialize(store), allowed), store);
  assert.equal(skillState(store.skills[key]), 'secure');
  assert.throws(() => recordAnswer(store, 5, { skillKey: key, outcome: 'right', today: '2026-12-17' }));
});

test('an earlier outcome is recorded on the asked skill and on the earlier skill (spec 3.6)', () => {
  let { store, runIndex } = startRun(emptyStore(), { d: '2026-12-17', k: 'topic', t: 'fractions' });
  store = recordAnswer(store, runIndex, { skillKey: key, outcome: 'earlier', earlierKey: other, today: '2026-12-17' });
  store = recordAnswer(store, runIndex, { skillKey: key, outcome: 'earlier', earlierKey: other, today: '2026-12-17' });
  assert.equal(skillState(store.skills[other]), 'lookAgain');
  assert.equal(skillState(store.skills[key]), 'lookAgain');
});

test('only the last six outcomes of a skill are kept, and a place run has no topic', () => {
  let { store, runIndex } = startRun(emptyStore(), { d: '2026-12-17', k: 'place' });
  assert.equal(store.runs[0].t, null);
  for (let i = 0; i < 10; i += 1) store = recordAnswer(store, runIndex, { skillKey: key, outcome: 'right', today: '2026-12-17' });
  assert.equal(store.skills[key].length, MAX_OUTCOMES_PER_SKILL);
  assert.deepEqual(parseStore(serialize(store), allowed), store);
});

test('past the run cap the oldest run is dropped and run indexes stay valid', () => {
  let store = emptyStore();
  for (let i = 0; i <= MAX_RUNS; i += 1) {
    const started = startRun(store, { d: '2026-12-17', k: 'topic', t: 'fractions' });
    store = recordAnswer(started.store, started.runIndex, { skillKey: i === 0 ? other : key, outcome: 'right', today: '2026-12-17' });
  }
  assert.equal(store.runs.length, MAX_RUNS);
  assert.equal(store.skills[other], undefined);
  assert.deepEqual(parseStore(serialize(store), allowed), store);
});

test('the draft keeps strings only, cut to 60 characters, and a bad draft is empty', () => {
  assert.deepEqual(parseDraft('["1/4","x"]'), ['1/4', 'x']);
  assert.deepEqual(parseDraft('{"a":1}'), []);
  assert.deepEqual(parseDraft('nope'), []);
  assert.deepEqual(parseDraft(null), []);
  assert.deepEqual(parseDraft('[5,"a"]'), ['', 'a']);
  assert.equal(parseDraft(JSON.stringify(['y'.repeat(500)]))[0].length, MAX_DRAFT_ANSWER_LENGTH);
  assert.equal(addDraftAnswer([], 'z'.repeat(500))[0].length, MAX_DRAFT_ANSWER_LENGTH);
  assert.deepEqual(parseDraft(JSON.stringify(Array.from({ length: 500 }, () => 'a'))), []);
});

test('AC23: Clear my results removes the store, the draft and anything derived', () => {
  const makeArea = (initial) => {
    const data = new Map(Object.entries(initial));
    return { data, removeItem: (name) => data.delete(name), getItem: (name) => data.get(name) ?? null };
  };
  const local = makeArea({ [assessKey('gcse')]: 'x', 'mc-gcse-v1': 'progress', 'mc-gcse-assess-notes': 'n' });
  const session = makeArea({ [draftKey('gcse')]: '["1"]' });
  clearAll('gcse', { local, session }, ['mc-gcse-assess-notes']);
  assert.equal(local.getItem(assessKey('gcse')), null);
  assert.equal(local.getItem('mc-gcse-assess-notes'), null);
  assert.equal(session.getItem(draftKey('gcse')), null);
  assert.equal(local.getItem('mc-gcse-v1'), 'progress'); // lesson progress is not assessment data
});

test('the storage key carries the book id', () => {
  assert.equal(assessKey('gcse'), 'mc-gcse-assess-v1');
  assert.equal(assessKey('ks2'), 'mc-ks2-assess-v1');
});
