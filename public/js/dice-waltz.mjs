// "Roll and play" for the dice-waltz starter: roll two dice sixteen times, look each total up in the game's table, and
// play the chosen bars with the browser's own sound (Web Audio), so no audio file is fetched and nothing is sent anywhere.
// The music and the table are in ./dice-waltz-data.mjs, with where they came from and their licence.
import { WALTZ } from './dice-waltz-data.mjs';

export const BAR_COUNT = 16;
const LOWEST_TOTAL = 2;
const HIGHEST_TOTAL = 12;
// The printed tempo is a quaver = 111 beats a minute.
const SECONDS_PER_BEAT = 60 / 111;

/** One roll of two fair dice. @param {() => number} random a number in [0, 1) */
export function rollTwoDice(random = Math.random) {
  const die = () => Math.floor(random() * 6) + 1;
  return [die(), die()];
}

/** Sixteen rolls, each a pair of dice. */
export function rollWaltz(random = Math.random) {
  return Array.from({ length: BAR_COUNT }, () => rollTwoDice(random));
}

/**
 * The bar number for each position, from the dice totals. table[total - 2][position] is the bar.
 * @param {readonly (readonly number[])[]} table @param {readonly number[]} totals
 */
export function barsFor(table, totals) {
  return totals.map((total, position) => table[total - LOWEST_TOTAL][position]);
}

/**
 * The order the bars are played in, as the printed repeats ask: the first half twice (with its first-time bass ending,
 * then its second-time ending), then the second half twice. Each step is a position (0 to 15) and which bass to use.
 * @returns {{ position: number, bass: 'bass' | 'bassSecondEnding' }[]}
 */
export function playingOrder() {
  const half = (from, bassAtEight) => Array.from({ length: 8 }, (_, step) => ({ position: from + step, bass: step === 7 ? bassAtEight : 'bass' }));
  return [...half(0, 'bass'), ...half(0, 'bassSecondEnding'), ...half(8, 'bass'), ...half(8, 'bass')];
}

/** "7,3,11,…" from sixteen totals, for the address bar. @param {readonly number[]} totals */
export function formatTotals(totals) {
  return totals.join(',');
}

/** Sixteen totals from "7,3,11,…", or null if the text is not exactly sixteen whole numbers from 2 to 12. */
export function parseTotals(text) {
  if (typeof text !== 'string' || !/^\d{1,2}(,\d{1,2}){15}$/.test(text.trim())) return null;
  const totals = text.trim().split(',').map(Number);
  return totals.every((total) => total >= LOWEST_TOTAL && total <= HIGHEST_TOTAL) ? totals : null;
}

const frequencyOf = (midiNote) => 440 * 2 ** ((midiNote - 69) / 12);

/** Schedules one note: a soft triangle tone that fades, like a plucked keyboard. */
function scheduleNote(context, destination, midiNote, startSeconds, lengthSeconds) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequencyOf(midiNote);
  const peak = 0.18;
  envelope.gain.setValueAtTime(0, startSeconds);
  envelope.gain.linearRampToValueAtTime(peak, startSeconds + 0.01);
  envelope.gain.exponentialRampToValueAtTime(peak * 0.35, startSeconds + Math.max(0.05, lengthSeconds * 0.6));
  envelope.gain.exponentialRampToValueAtTime(0.0001, startSeconds + lengthSeconds + 0.08);
  oscillator.connect(envelope).connect(destination);
  oscillator.start(startSeconds);
  oscillator.stop(startSeconds + lengthSeconds + 0.1);
  return oscillator;
}

function setUp() {
  const box = document.querySelector('[data-dice-waltz]');
  if (!(box instanceof HTMLElement)) return;
  const rollButton = box.querySelector('.dw-roll');
  const playButton = box.querySelector('.dw-play');
  const list = box.querySelector('.dw-bars');
  const status = box.querySelector('.dw-status');
  const shareLink = box.querySelector('.dw-link');
  if (!(rollButton instanceof HTMLButtonElement) || !(playButton instanceof HTMLButtonElement) || !(list instanceof HTMLOListElement) || !(status instanceof HTMLElement) || !(shareLink instanceof HTMLAnchorElement)) return;
  box.hidden = false;

  /** @type {number[] | null} */ let totals = parseTotals(new URLSearchParams(location.search).get('waltz'));
  /** @type {AudioContext | null} */ let context = null;
  /** @type {OscillatorNode[]} */ let playing = [];
  /** @type {number[]} */ let timers = [];

  const stop = () => {
    for (const oscillator of playing) { try { oscillator.stop(); } catch { /* already stopped */ } }
    for (const timer of timers) clearTimeout(timer);
    playing = []; timers = [];
    for (const item of list.children) item.classList.remove('dw-now');
    playButton.textContent = 'Play the waltz';
    playButton.setAttribute('aria-pressed', 'false');
  };

  const show = () => {
    list.replaceChildren();
    if (!totals) { playButton.disabled = true; shareLink.parentElement.hidden = true; return; }
    const bars = barsFor(WALTZ.table, totals);
    totals.forEach((total, position) => {
      const item = document.createElement('li');
      item.textContent = `Total ${total}: bar ${bars[position]}`;
      list.append(item);
    });
    playButton.disabled = false;
    shareLink.href = `${location.pathname.split('/').pop()}?waltz=${formatTotals(totals)}`;
    shareLink.parentElement.hidden = false;
  };

  rollButton.addEventListener('click', () => {
    stop();
    totals = rollWaltz().map(([first, second]) => first + second);
    show();
    status.textContent = `Rolled sixteen times. The totals were ${totals.join(', ')}.`;
  });

  playButton.addEventListener('click', () => {
    if (playing.length) { stop(); status.textContent = 'Stopped.'; return; }
    if (!totals) return;
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
    const bars = barsFor(WALTZ.table, totals);
    const barSeconds = WALTZ.beatsPerBar * SECONDS_PER_BEAT;
    const start = context.currentTime + 0.1;
    const order = playingOrder();
    order.forEach(({ position, bass }, step) => {
      const bar = WALTZ.bars[bars[position]];
      const barStart = start + step * barSeconds;
      for (const notes of [bar.treble, bar[bass] ?? bar.bass]) {
        for (const [midiNote, beat, length] of notes) {
          playing.push(scheduleNote(context, context.destination, midiNote, barStart + beat * SECONDS_PER_BEAT, length * SECONDS_PER_BEAT));
        }
      }
      timers.push(window.setTimeout(() => {
        for (const item of list.children) item.classList.remove('dw-now');
        list.children[position]?.classList.add('dw-now');
      }, (barStart - context.currentTime) * 1000));
    });
    timers.push(window.setTimeout(() => { stop(); status.textContent = 'Finished.'; }, (start - context.currentTime + order.length * barSeconds + 0.3) * 1000));
    playButton.textContent = 'Stop';
    playButton.setAttribute('aria-pressed', 'true');
    status.textContent = 'Playing.';
  });

  show();
}

if (typeof document !== 'undefined') setUp();
