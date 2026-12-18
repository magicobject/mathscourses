// The "well done" moment shared by every game and puzzle: a banner, a burst of confetti (a plain banner when the visitor has
// asked for less motion) and a short "tada" made by the browser's own Web Audio when sound is on. The tada is a rising
// fanfare written for this site; no sound file is fetched and nothing is sent anywhere.

/** @typedef {{ time: number, duration: number, frequency: number, wave: 'sine' | 'triangle' | 'square', gain: number }} Note */

// C major: a quick run up (C E G), then a held chord with the high C on top (a "tada!").
const RUN = [523.25, 659.25, 783.99];
const CHORD = [523.25, 659.25, 783.99, 1046.5];

/** Every note of the tada as plain data, so a test can check it without any sound. @returns {Note[]} */
export function tadaNotes() {
  /** @type {Note[]} */
  const notes = RUN.map((frequency, index) => ({ time: index * 0.11, duration: 0.14, frequency, wave: 'triangle', gain: 0.3 }));
  for (const frequency of CHORD) notes.push({ time: 0.4, duration: 1.1, frequency, wave: 'triangle', gain: 0.22 });
  notes.push({ time: 0.4, duration: 1.1, frequency: 261.63, wave: 'sine', gain: 0.3 });
  return notes;
}

/** Plays the tada once. Call from a click or key press. @returns {boolean} false when this browser has no Web Audio */
export function playTada() {
  const AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AudioContextClass) return false;
  const context = new AudioContextClass();
  const master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  const begin = context.currentTime + 0.02;
  for (const note of tadaNotes()) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = note.wave;
    oscillator.frequency.value = note.frequency;
    const start = begin + note.time;
    const end = start + note.duration;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(note.gain, start + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(end + 0.05);
  }
  setTimeout(() => context.close().catch(() => {}), 2500);
  return true;
}

const CONFETTI_COLOURS = ['#d4a537', '#1c3a5e', '#2f7d4f', '#b3392b', '#6a4c93', '#e07b24'];
const CONFETTI_PIECES = 48;

/**
 * Celebrates: shows the banner above `anchor`'s content, throws confetti and plays the tada if `soundOn`.
 * Calling it again replaces the earlier banner. Returns the banner so a caller can remove it when a new game starts.
 * @param {{ host: HTMLElement, message: string, soundOn: boolean }} options host: the element the banner is put at the top of
 */
export function celebrate({ host, message, soundOn }) {
  clearCelebration(host);
  const banner = document.createElement('p');
  banner.className = 'celebrate-banner';
  banner.setAttribute('data-celebrate', '');
  banner.textContent = message;
  host.prepend(banner);
  host.classList.add('celebrating');
  const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (!calm) {
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < CONFETTI_PIECES; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = CONFETTI_COLOURS[i % CONFETTI_COLOURS.length];
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      piece.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
      piece.style.setProperty('--drift', `${Math.round(Math.random() * 160 - 80)}px`);
      layer.append(piece);
    }
    document.body.append(layer);
    setTimeout(() => layer.remove(), 3600);
  }
  if (soundOn) playTada();
  return banner;
}

/** Takes away a banner. @param {HTMLElement} host */
export function clearCelebration(host) {
  host.querySelector('[data-celebrate]')?.remove();
  host.classList.remove('celebrating');
}
