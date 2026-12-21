// The KS1 motion rules (docs/ks1-design.md section 5): the Calm decision, the switch, and a scan of the stylesheet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isCalm, readCalmChoice, saveCalmChoice, calmSwitchWords, initCalm, CALM_KEY, CALM_CLASS, IDLE_MOTION_MAX_MS } from '../public/js/ks1-motion.mjs';

test('calm is off by default, on when the child chose it, and always on when the device asks for less movement', () => {
  assert.equal(isCalm({ storedChoice: null, deviceWantsReducedMotion: false }), false);
  assert.equal(isCalm({ storedChoice: 'off', deviceWantsReducedMotion: false }), false);
  assert.equal(isCalm({ storedChoice: 'on', deviceWantsReducedMotion: false }), true);
  assert.equal(isCalm({ storedChoice: 'off', deviceWantsReducedMotion: true }), true);
});

test('the choice is kept under the KS1 key and a broken store is survived', () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  saveCalmChoice(storage, true);
  assert.equal(store.get(CALM_KEY), 'on');
  assert.equal(readCalmChoice(storage), 'on');
  const broken = { getItem() { throw new Error('no storage'); }, setItem() { throw new Error('no storage'); } };
  assert.equal(readCalmChoice(broken), null);
  assert.doesNotThrow(() => saveCalmChoice(broken, true));
});

test('the switch says the same thing in words for the eye and the screen reader', () => {
  assert.match(calmSwitchWords(false, false).label, /off/);
  assert.match(calmSwitchWords(true, false).label, /on/);
  assert.match(calmSwitchWords(true, true).announcement, /device/);
});

// A very small stand-in for the page, enough for initCalm.
function fakePage() {
  const listeners = {};
  const element = (tag) => ({ tag, children: [], attrs: {}, textContent: '', className: '', disabled: false, classList: null,
    setAttribute(name, value) { this.attrs[name] = value; }, addEventListener(type, fn) { listeners[type] = fn; },
    append(...nodes) { this.children.push(...nodes); } });
  const classes = new Set();
  const host = element('div');
  const doc = { createElement: element, querySelector: () => host, addEventListener() {},
    documentElement: { classList: { toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)) } } };
  return { doc, classes, host, click: () => listeners.click() };
}

test('initCalm adds a switch, flips the page class and announces the change', () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  const { doc, classes, host, click } = fakePage();
  initCalm(doc, { storage, matchMedia: () => ({ matches: false }) });
  const [button, live] = host.children;
  assert.equal(button.attrs['aria-pressed'], 'false');
  assert.equal(classes.has(CALM_CLASS), false);
  click();
  assert.equal(button.attrs['aria-pressed'], 'true');
  assert.equal(classes.has(CALM_CLASS), true);
  assert.match(live.textContent, /Calm is on/);
  click();
  assert.equal(classes.has(CALM_CLASS), false);
});

test('a device that asks for less movement turns calm on and the switch cannot undo it', () => {
  const store = new Map();
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  const { doc, classes, host } = fakePage();
  initCalm(doc, { storage, matchMedia: () => ({ matches: true }) });
  assert.equal(classes.has(CALM_CLASS), true);
  assert.equal(host.children[0].disabled, true);
});

const css = readFileSync(new URL('../public/css/ks1.css', import.meta.url), 'utf8');

test('the stylesheet animates only transform and opacity', () => {
  const keyframes = [...css.matchAll(/@keyframes\s+[\w-]+\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)];
  assert.ok(keyframes.length >= 2);
  for (const [, body] of keyframes) {
    for (const [, property] of body.matchAll(/([a-z-]+)\s*:/g)) assert.ok(['transform', 'opacity'].includes(property), `keyframes animate ${property}`);
  }
  assert.doesNotMatch(css, /transition\s*:[^;]*(box-shadow|filter|width|height|margin|top|left)/);
});

test('no animation flashes more than three times a second, and an idle one stops within six seconds', () => {
  for (const [, rule] of css.matchAll(/animation:\s*([^;}]+)[;}]/g)) {
    if (/^none/.test(rule.trim())) continue;
    const seconds = Number(/(\d*\.?\d+)s/.exec(rule)[1]);
    const count = /\s(\d+)\s*$/.test(rule.replace(/!important/, '').trim()) ? Number(/\s(\d+)\s*$/.exec(rule.replace(/!important/, '').trim())[1]) : 1;
    assert.ok(count < Infinity && !/infinite/.test(rule), `"${rule}" must not loop forever`);
    assert.ok(seconds * count * 1000 <= IDLE_MOTION_MAX_MS, `"${rule}" runs longer than six seconds`);
    assert.ok(seconds > 1 / 3 || count === 1, `"${rule}" flashes too fast`);
  }
});

test('calm stops every animation, both for the switch and for the device setting', () => {
  assert.match(css, /html\.ks1-calm \.ks1 \*[^{]*\{[^}]*animation:\s*none\s*!important/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*animation:\s*none\s*!important/);
});
