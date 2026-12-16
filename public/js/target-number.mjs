// The Target Number game page (starters/games/target-number.html): deal six numbers and a target, run a thirty-second clock with
// music, check the player's working and show a best answer. All of it runs in the browser; nothing is stored or sent.
import { dealNumbers, dealTarget, evaluateWorking, scoreFor, bestAnswer } from './target-number-logic.mjs';
import { startMusic } from './target-number-music.mjs';

export const ROUND_SECONDS = 30;
const WARNING_SECONDS = 10;
const TICK_MS = 200;

/** @template {Element} T @param {ParentNode} root @param {string} selector @returns {T} */
function need(root, selector) {
  const found = /** @type {T | null} */ (root.querySelector(selector));
  if (!found) throw new Error(`target-number: missing ${selector}`);
  return found;
}

function setUp() {
  const game = document.querySelector('[data-target-number]');
  if (!game) return;
  const startButton = need(game, '.cd-start');
  const soundButton = need(game, '.cd-sound');
  const board = need(game, '.cd-board');
  const targetBox = need(game, '.cd-target');
  const tiles = need(game, '.cd-tiles');
  const secondsBox = need(game, '.cd-seconds');
  const fill = /** @type {HTMLElement} */ (need(game, '.cd-fill'));
  const working = /** @type {HTMLInputElement} */ (need(game, '.cd-working'));
  const checkButton = need(game, '.cd-check');
  const liveCheck = need(game, '.cd-check-result');
  const finalBox = need(game, '.cd-final');
  const revealButton = /** @type {HTMLButtonElement} */ (need(game, '.cd-reveal'));
  const bestBox = need(game, '.cd-best');
  const announce = need(game, '.cd-announce');
  const musicNote = need(game, '.cd-music-note');
  game.removeAttribute('hidden');

  /** @type {number[]} */ let numbers = [];
  let target = 0;
  let running = false;
  let soundOn = true;
  /** @type {ReturnType<typeof startMusic>} */ let music = null;
  /** @type {ReturnType<typeof setInterval> | undefined} */ let timer;
  let warned = false;

  const insert = (/** @type {string} */ text) => {
    if (working.readOnly) return;
    const start = working.selectionStart ?? working.value.length;
    const end = working.selectionEnd ?? working.value.length;
    working.setRangeText(text, start, end, 'end');
    working.focus();
  };

  const describe = () => {
    const result = evaluateWorking(working.value, numbers);
    if (!result.ok) return { text: result.reason, value: null };
    const score = scoreFor(result.value, target);
    const away = Math.abs(result.value - target);
    const how = away === 0 ? 'exactly the target' : `${away} away from the target`;
    return { text: `Your working makes ${result.value}, ${how}. That scores ${score}.`, value: result.value };
  };

  const finish = () => {
    running = false;
    clearInterval(timer);
    music?.stop();
    music = null;
    secondsBox.textContent = '0';
    fill.style.width = '0%';
    working.readOnly = true;
    checkButton.setAttribute('disabled', '');
    const { text } = describe();
    finalBox.textContent = `Time is up! ${text}`;
    announce.textContent = 'Time is up.';
    revealButton.hidden = false;
    startButton.textContent = 'Start again';
  };

  const showBest = () => {
    const best = bestAnswer(numbers, target);
    bestBox.textContent = best.difference === 0
      ? `A way to make ${target} exactly: ${best.working} = ${target}.`
      : `${target} cannot be made exactly with these numbers. The nearest is ${best.value}, ${best.difference} away: ${best.working} = ${best.value}.`;
    revealButton.hidden = true;
  };

  const start = () => {
    clearInterval(timer);
    music?.stop();
    const largeChoice = /** @type {HTMLInputElement | null} */ (game.querySelector('input[name="large"]:checked'));
    numbers = dealNumbers(Number(largeChoice?.value ?? 2));
    target = dealTarget();
    targetBox.textContent = String(target);
    tiles.replaceChildren(...numbers.map((value) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cd-tile';
      button.textContent = String(value);
      button.addEventListener('click', () => insert(` ${value} `));
      item.append(button);
      return item;
    }));
    working.value = '';
    working.readOnly = false;
    checkButton.removeAttribute('disabled');
    liveCheck.textContent = '';
    finalBox.textContent = '';
    bestBox.textContent = '';
    revealButton.hidden = true;
    board.hidden = false;
    warned = false;
    running = true;
    startButton.textContent = 'Restart';
    announce.textContent = `New game. The target is ${target}. Your numbers are ${numbers.join(', ')}. You have ${ROUND_SECONDS} seconds.`;
    music = startMusic(ROUND_SECONDS);
    musicNote.hidden = music !== null;
    music?.setMuted(!soundOn);
    const startedAt = Date.now();
    const tick = () => {
      const left = Math.max(0, ROUND_SECONDS - (Date.now() - startedAt) / 1000);
      secondsBox.textContent = String(Math.ceil(left));
      fill.style.width = `${(left / ROUND_SECONDS) * 100}%`;
      if (!warned && left <= WARNING_SECONDS) { warned = true; announce.textContent = `${WARNING_SECONDS} seconds left.`; game.classList.add('cd-hurry'); }
      if (left <= 0) finish();
    };
    game.classList.remove('cd-hurry');
    secondsBox.textContent = String(ROUND_SECONDS);
    fill.style.width = '100%';
    timer = setInterval(tick, TICK_MS);
    working.focus();
  };

  startButton.addEventListener('click', start);
  soundButton.addEventListener('click', () => {
    soundOn = !soundOn;
    soundButton.setAttribute('aria-pressed', String(!soundOn));
    soundButton.textContent = soundOn ? 'Sound on' : 'Sound off';
    music?.setMuted(!soundOn);
  });
  checkButton.addEventListener('click', () => { if (running) liveCheck.textContent = describe().text; });
  working.addEventListener('keydown', (event) => { if (event.key === 'Enter' && running) { event.preventDefault(); liveCheck.textContent = describe().text; } });
  revealButton.addEventListener('click', showBest);
  for (const key of game.querySelectorAll('[data-insert]')) {
    key.addEventListener('click', () => insert(` ${key.getAttribute('data-insert')} `));
  }
  need(game, '.cd-backspace').addEventListener('click', () => {
    if (working.readOnly) return;
    working.value = working.value.trimEnd().slice(0, -1);
    working.focus();
  });
  need(game, '.cd-clear').addEventListener('click', () => { if (!working.readOnly) { working.value = ''; working.focus(); } });
}

if (typeof document !== 'undefined') setUp();
