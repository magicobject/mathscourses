// KS1 motion rules (docs/ks1-design.md section 5). One place decides whether the page is "calm": the child's Calm
// switch, or the device's reduced-motion setting. When calm, every decorative animation stops and each teaching
// animation becomes stepped pictures with a Next button (the stage, built in a later stage, reads isCalm()).
// Privacy: the choice is kept in this browser's localStorage only. Nothing is sent anywhere.

export const CALM_KEY = 'mc-ks1-calm-v1';
export const CALM_CLASS = 'ks1-calm';

/** What Calm means, in plain words (shown on hover, focus and tap; docs/ks1-design.md section 11). */
export const CALM_HELP = 'Calm keeps the pictures still. Nothing moves.';

/** Longest an idle blink or bob may run before it stops, in milliseconds (design section 5, rule 3). */
export const IDLE_MOTION_MAX_MS = 6000;

/**
 * Whether motion should be calm. A device that asks for reduced motion always wins; otherwise the child's saved
 * choice counts (the switch is visible but off by default, plan decision D6).
 * @param {{ storedChoice: string | null, deviceWantsReducedMotion: boolean }} sources
 */
export function isCalm({ storedChoice, deviceWantsReducedMotion }) {
  return deviceWantsReducedMotion || storedChoice === 'on';
}

/** @param {{ getItem(key: string): string | null }} storage */
export function readCalmChoice(storage) {
  try { return storage.getItem(CALM_KEY); } catch { return null; }
}

/** @param {{ setItem(key: string, value: string): void }} storage @param {boolean} on */
export function saveCalmChoice(storage, on) {
  try { storage.setItem(CALM_KEY, on ? 'on' : 'off'); } catch { /* storage may be unavailable */ }
}

/** The words the switch shows and the screen reader hears; the same for both, so nothing is colour or sound alone. */
export function calmSwitchWords(calm, deviceWantsReducedMotion) {
  if (deviceWantsReducedMotion) return { label: 'Calm: on (set by your device)', announcement: 'Calm is on. Your device asks for less movement.' };
  return calm
    ? { label: 'Calm: on', announcement: 'Calm is on. Pictures stay still.' }
    : { label: 'Calm: off', announcement: 'Calm is off. Pictures can move.' };
}

/**
 * Puts a Calm switch in the page and keeps the page's class in step with it.
 * @param {Document} doc
 * @param {{ storage: Storage, matchMedia: (query: string) => { matches: boolean, addEventListener?: Function } }} env
 */
export function initCalm(doc, env) {
  const host = doc.querySelector('[data-ks1-controls]');
  const reduced = env.matchMedia('(prefers-reduced-motion: reduce)');
  const root = doc.documentElement;
  let button = null;
  let live = null;

  const apply = (announce) => {
    const calm = isCalm({ storedChoice: readCalmChoice(env.storage), deviceWantsReducedMotion: reduced.matches });
    root.classList.toggle(CALM_CLASS, calm);
    if (!button) return;
    const words = calmSwitchWords(calm, reduced.matches);
    button.textContent = words.label;
    button.setAttribute('aria-pressed', String(calm));
    button.disabled = reduced.matches;
    if (announce && live) live.textContent = words.announcement;
  };

  if (host) {
    button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ks1-switch';
    live = doc.createElement('p');
    live.className = 'ks1-visually-hidden';
    live.setAttribute('role', 'status');
    button.addEventListener('click', () => {
      saveCalmChoice(env.storage, readCalmChoice(env.storage) !== 'on');
      apply(true);
    });
    button.setAttribute('data-help', CALM_HELP); // ks1-help.mjs shows it (hover, focus, tap)
    host.append(button, live);
  }
  if (reduced.addEventListener) reduced.addEventListener('change', () => apply(false));
  apply(false);
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  initCalm(document, { storage: window.localStorage, matchMedia: (query) => window.matchMedia(query) });
}
