import test from 'node:test';
import assert from 'node:assert/strict';
import { checkDoors, renderDoors } from '../scripts/build-big-ideas-doors.mjs';
import { DOORS } from '../src/pages/big-ideas/doors.mjs';
import { loadStarters } from '../src/starters/load.mjs';

const startersBySlug = new Map((await loadStarters()).map((starter) => [starter.slug, starter]));

test('the list of doors passes its own checks', () => {
  checkDoors(DOORS, startersBySlug);
  assert.ok(DOORS.length >= 8);
});

test('a door with too few hooks, a tag or a missing story fails the build', () => {
  const [door] = DOORS;
  assert.throws(() => checkDoors([{ ...door, hooks: door.hooks.slice(0, 2) }], startersBySlug), /at least three/);
  assert.throws(() => checkDoors([{ ...door, hooks: [{ ...door.hooks[0], answer: '<a>x</a>' }, ...door.hooks.slice(1)] }], startersBySlug), /plain text/);
  assert.throws(() => checkDoors([{ ...door, hooks: [{ ...door.hooks[0], story: 'no-such-story' }, ...door.hooks.slice(1)] }], startersBySlug), /no lesson starter/);
  assert.throws(() => checkDoors([door, door], startersBySlug), /twice/);
});

test('every hook is rendered with its answer folded and a link to its topic', () => {
  const html = renderDoors(DOORS, startersBySlug, (topic) => topic);
  const hooks = DOORS.flatMap((door) => door.hooks);
  assert.equal(html.split('<li class="bi-hook">').length - 1, hooks.length);
  assert.ok(!html.includes('<details open'));
  for (const hook of hooks) assert.ok(html.includes(`href="../courses/${hook.topic}.html"`), hook.topic);
});
