// KS1 sound effects (docs/ks1-design.md section 6). Tiny chimes made on the spot with WebAudio: no sound files, no downloads,
// nothing sent anywhere. Rules, all tested:
//  - nothing plays on page load, and nothing plays until the child has tapped, pressed a key or clicked (a gesture first);
//  - every effect is quiet (peak level EFFECT_PEAK, far below a spoken voice) and short (at most EFFECT_MAX_SECONDS);
//  - the Play switch also stops the page saying its answers aloud by itself (ks1-voice.mjs reads the switch);
//  - there is a Play switch next to Calm (its label uses only words on the KS1 word list: docs/ks1-word-list.md), remembered on this device (key mc-ks1-sound-v1), and when it is off nothing plays;
//  - right answer: a rising two-note chime; have another go: one soft low note (never a buzzer); a star: a little "ting";
//  - a sound is never the only cue: the words, the icon and the star on the page say the same thing (design section 9).
// Calm is about movement, so it does not change sound; the Play switch does.

export const SOUND_KEY = 'mc-ks1-sound-v1';

/** The loudest any effect gets, as a share of full volume. A recorded voice plays at full volume, so effects stay far below it. */
export const EFFECT_PEAK = 0.08;
export const EFFECT_MAX_SECONDS = 0.8;

/** Each effect is a list of notes: pitch in hertz, when it starts and how long it lasts, in seconds. */
const EFFECTS = {
  right: [{ hertz: 523.25, start: 0, seconds: 0.18 }, { hertz: 659.25, start: 0.16, seconds: 0.3 }],
  again: [{ hertz: 220, start: 0, seconds: 0.35 }],
  star: [{ hertz: 1318.5, start: 0, seconds: 0.2 }],
};

export const EFFECT_NAMES = Object.keys(EFFECTS);

/** The notes of one effect, each with its loudness; an unknown name has no notes. */
export function effectPlan(name) {
  return (EFFECTS[name] ?? []).map((note) => ({ ...note, peak: EFFECT_PEAK }));
}

/** How long an effect lasts, in seconds. */
export function effectSeconds(name) {
  return effectPlan(name).reduce((longest, note) => Math.max(longest, note.start + note.seconds), 0);
}

/** This device's storage, or one that keeps nothing when the browser refuses it (asking can itself throw). */
export function deviceStorage() {
  try { return window.localStorage; } catch { return { getItem: () => null, setItem() {} }; }
}

/** @param {{ getItem(key: string): string | null }} storage */
export function readSoundOff(storage) {
  try { return storage.getItem(SOUND_KEY) === 'off'; } catch { return false; }
}

/** @param {{ setItem(key: string, value: string): void }} storage @param {boolean} off */
export function saveSoundOff(storage, off) {
  try { storage.setItem(SOUND_KEY, off ? 'off' : 'on'); } catch { /* storage may be unavailable */ }
}

/** What Play means, in plain words (shown on hover, focus and tap; docs/ks1-design.md section 11). */
export const PLAY_HELP = 'Play makes a small sound when you get it right. It says the words to you too. Tap it to stop.';

/**
 * The words the switch shows and the screen reader hears. It says what it controls: the little sounds and the
 * page talking by itself (public/js/ks1-voice.mjs). A Listen button still reads when it is pressed. */
export function soundSwitchWords(off) {
  return off
    ? { label: 'Play: off', announcement: 'Play is off. Press Listen to hear the words.' }
    : { label: 'Play: on', announcement: 'Play is on. You will hear the words.' };
}

/**
 * The player. `AudioContextClass` is passed in so a test can stand in for the browser's.
 * The sound's context is made and woken inside the child's own tap (some tablets only allow that), never before.
 * The off choice is also held in memory, so the switch still works when the browser will not keep it.
 * @param {{ storage: Storage, AudioContextClass: (new () => any) | undefined }} env
 */
export function createSoundPlayer({ storage, AudioContextClass }) {
  let hadGesture = false;
  let context = null;
  let off = readSoundOff(storage);
  const wake = () => {
    if (!AudioContextClass || off) return null;
    try {
      context ??= new AudioContextClass();
      return context;
    } catch { return null; }
  };
  const schedule = (notes) => {
    const now = context.currentTime;
    for (const note of notes) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = note.hertz;
      gain.gain.setValueAtTime(0, now + note.start);
      gain.gain.linearRampToValueAtTime(note.peak, now + note.start + 0.02);
      gain.gain.linearRampToValueAtTime(0, now + note.start + note.seconds);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now + note.start);
      oscillator.stop(now + note.start + note.seconds + 0.05);
    }
  };
  return {
    /** Called on the child's tap, click or key press: only then may a sound be made. */
    noteGesture() {
      hadGesture = true;
      const made = wake();
      if (made && made.state === 'suspended') Promise.resolve(made.resume()).catch(() => {});
    },
    get hadGesture() { return hadGesture; },
    get isOff() { return off; },
    setOff(value, storageToWrite = storage) { off = value; saveSoundOff(storageToWrite, value); },
    /** Plays one effect if the child has acted, the Play switch is on and the browser can. Returns whether it started. */
    play(name) {
      const notes = effectPlan(name);
      if (!hadGesture || !notes.length || off || !wake()) return false;
      try {
        if (context.state === 'running') schedule(notes);
        else Promise.resolve(context.resume()).then(() => schedule(notes)).catch(() => {});
        return true;
      } catch { return false; }
    },
  };
}

/** The page event that asks for an effect (detail: its name). Other KS1 modules send it; this module is the only one that plays. */
export const EFFECT_EVENT = 'ks1-effect';

/**
 * Puts a Play switch in the page beside Calm and starts listening for the child's first gesture.
 * @param {Document} doc
 * @param {{ storage: Storage, AudioContextClass: (new () => any) | undefined }} env
 */
export function initSounds(doc, env) {
  // The page may load this file under two addresses (with and without a build token): only the first sets itself up.
  if (doc.documentElement.dataset.ks1Sounds) return null;
  doc.documentElement.dataset.ks1Sounds = 'on';
  const player = createSoundPlayer(env);
  const markGesture = () => player.noteGesture();
  for (const type of ['pointerdown', 'keydown', 'click']) doc.addEventListener(type, markGesture, { capture: true, passive: true });
  const host = doc.querySelector('[data-ks1-controls]');
  if (host) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ks1-switch ks1-sound-switch';
    const live = doc.createElement('p');
    live.className = 'ks1-visually-hidden';
    live.setAttribute('role', 'status');
    const show = (announce) => {
      const off = player.isOff;
      const words = soundSwitchWords(off);
      button.textContent = words.label;
      button.setAttribute('aria-pressed', String(!off));
      if (announce) live.textContent = words.announcement;
    };
    button.addEventListener('click', () => { player.setOff(!player.isOff); show(true); });
    button.setAttribute('data-help', PLAY_HELP); // ks1-help.mjs shows it (hover, focus, tap)
    host.append(button, live);
    show(false);
  }
  doc.addEventListener(EFFECT_EVENT, (event) => player.play(event.detail));
  return player;
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  initSounds(document, { storage: deviceStorage(), AudioContextClass: window.AudioContext ?? window.webkitAudioContext });
}
