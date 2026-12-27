// KS1 sound effects (docs/ks1-design.md section 6): quiet, short, never a buzzer, only after a gesture, mutable, synthesised.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { effectPlan, effectSeconds, EFFECT_NAMES, EFFECT_PEAK, EFFECT_MAX_SECONDS, SOUND_KEY, readSoundOff, saveSoundOff, soundSwitchWords, createSoundPlayer, initSounds, EFFECT_EVENT } from '../public/js/ks1-sounds.mjs';

const memoryStorage = () => { const store = new Map(); return { store, getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }; };

class FakeContext {
  static made = 0;
  constructor() { FakeContext.made += 1; this.currentTime = 10; this.state = 'running'; this.destination = {}; this.oscillators = []; }
  createOscillator() { const o = { frequency: {}, connect() {}, start(t) { o.startedAt = t; }, stop() {} }; this.oscillators.push(o); return o; }
  createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} }; }
  resume() { this.resumed = true; }
}

test('there are three effects, each quiet and short', () => {
  assert.deepEqual([...EFFECT_NAMES].sort(), ['again', 'right', 'star']);
  for (const name of EFFECT_NAMES) {
    assert.ok(effectSeconds(name) <= EFFECT_MAX_SECONDS, `${name} is too long`);
    for (const note of effectPlan(name)) assert.ok(note.peak <= EFFECT_PEAK && EFFECT_PEAK <= 0.1, `${name} is too loud`);
  }
  assert.deepEqual(effectPlan('nonsense'), []);
});

test('a right answer rises, "have another go" is one soft low note, and the star is a high ting', () => {
  const right = effectPlan('right');
  assert.equal(right.length, 2);
  assert.ok(right[1].hertz > right[0].hertz);
  const again = effectPlan('again');
  assert.equal(again.length, 1);
  assert.ok(again[0].hertz < 300);
  assert.ok(effectPlan('star')[0].hertz > 1000);
});

test('nothing plays before the child has acted, and the sound is woken inside the first tap', () => {
  FakeContext.made = 0;
  const player = createSoundPlayer({ storage: memoryStorage(), AudioContextClass: FakeContext });
  assert.equal(player.play('right'), false);
  assert.equal(FakeContext.made, 0, 'no audio context may be made before a gesture');
  player.noteGesture();
  assert.equal(FakeContext.made, 1);
  assert.equal(player.play('right'), true);
  assert.equal(FakeContext.made, 1);
});

test('the Play switch mutes everything and is remembered under the KS1 key', () => {
  const storage = memoryStorage();
  FakeContext.made = 0;
  const player = createSoundPlayer({ storage, AudioContextClass: FakeContext });
  player.setOff(true);
  player.noteGesture();
  assert.equal(storage.store.get(SOUND_KEY), 'off');
  for (const name of EFFECT_NAMES) assert.equal(player.play(name), false);
  assert.equal(FakeContext.made, 0);
  player.setOff(false);
  assert.equal(player.play('star'), true);
});

test('the switch still works when the browser will not keep the choice', () => {
  const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  const player = createSoundPlayer({ storage: broken, AudioContextClass: FakeContext });
  player.noteGesture();
  player.setOff(true);
  assert.equal(player.isOff, true);
  assert.equal(player.play('right'), false);
  player.setOff(false);
  assert.equal(player.play('right'), true);
});

test('a browser with no audio, or broken storage, is survived', () => {
  const quiet = createSoundPlayer({ storage: memoryStorage(), AudioContextClass: undefined });
  quiet.noteGesture();
  assert.equal(quiet.play('right'), false);
  const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  assert.equal(readSoundOff(broken), false);
  assert.doesNotThrow(() => saveSoundOff(broken, true));
  class Throwing { constructor() { throw new Error('no audio'); } }
  const p = createSoundPlayer({ storage: memoryStorage(), AudioContextClass: Throwing });
  p.noteGesture();
  assert.equal(p.play('right'), false);
});

test('the switch says the same in words for the eye and the screen reader', () => {
  assert.match(soundSwitchWords(false).label, /on/);
  assert.match(soundSwitchWords(true).label, /Play: off/);
  assert.equal(soundSwitchWords(true).announcement, 'Play is off. Press Listen to hear the words.');
  assert.equal(soundSwitchWords(false).announcement, 'Play is on. You will hear the words.');
});

function fakePage() {
  const listeners = {};
  const element = (tag) => ({ tag, children: [], attrs: {}, textContent: '', className: '',
    setAttribute(n, v) { this.attrs[n] = v; }, addEventListener(t, f) { listeners[t] = f; }, append(...n) { this.children.push(...n); } });
  const host = element('div');
  const docListeners = [];
  const root = { dataset: {} };
  const doc = { createElement: element, querySelector: () => host, documentElement: root, addEventListener: (type, fn) => { docListeners.push(type); listeners[type] = fn; } };
  return { doc, host, click: () => listeners.click(), docListeners, docEvent: (type, detail) => listeners[type]({ detail }) };
}

test('initSounds adds a switch, plays nothing on load and listens for the first gesture', () => {
  FakeContext.made = 0;
  const storage = memoryStorage();
  const { doc, host, click, docListeners, docEvent } = fakePage();
  const player = initSounds(doc, { storage, AudioContextClass: FakeContext });
  assert.equal(FakeContext.made, 0);
  assert.deepEqual([...docListeners].sort(), ['click', 'keydown', 'ks1-effect', 'pointerdown']);
  assert.equal(initSounds(doc, { storage, AudioContextClass: FakeContext }), null, 'a second copy of the module sets nothing up');
  const [button, live] = host.children;
  assert.equal(button.attrs['aria-pressed'], 'true');
  click();
  assert.equal(storage.store.get(SOUND_KEY), 'off');
  assert.equal(button.attrs['aria-pressed'], 'false');
  assert.match(live.textContent, /Play is off/);
  click();
  assert.match(live.textContent, /Play is on/);
  assert.equal(FakeContext.made, 0);
  player.noteGesture();
  docEvent('ks1-effect', 'right');
  assert.equal(FakeContext.made, 1, 'a requested effect plays once the child has acted');
});

const source = readFileSync(new URL('../public/js/ks1-sounds.mjs', import.meta.url), 'utf8');
test('the sounds are made on the spot: no files, no requests, no autoplay element', () => {
  assert.doesNotMatch(source.replace(/\/\/.*$/gm, ''), /fetch\(|XMLHttpRequest|new Audio\(|\.mp3|\.ogg|\.wav|<audio|autoplay|import\s/);
});
