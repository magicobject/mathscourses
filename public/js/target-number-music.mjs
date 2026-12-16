// The thirty seconds of music for the Target Number game. It is a short tune made for this site (an arpeggio over four
// chords, a bass line, a ticking clock and a bell at the end), played by the browser's own Web Audio. No sound file is
// fetched and nothing is sent anywhere.

const BEATS_PER_SECOND = 2; // 120 beats a minute
const BEATS_PER_BAR = 4;
// Chords in A minor: the bass, then three notes to play in turn (Hz).
const CHORDS = [
  { bass: 110.0, notes: [220.0, 261.63, 329.63] }, // A minor
  { bass: 87.31, notes: [174.61, 220.0, 261.63] }, // F major
  { bass: 130.81, notes: [261.63, 329.63, 392.0] }, // C major
  { bass: 98.0, notes: [196.0, 246.94, 293.66] }, // G major
];
const ARPEGGIO_ORDER = [0, 1, 2, 1, 0, 1, 2, 1]; // eight notes to a bar
const MELODY_START_BAR = 4;
const MELODY_FREQUENCIES = [659.25, 587.33, 523.25, 587.33]; // E5, D5, C5, D5 over each four-bar round
const BELL_FREQUENCIES = [880, 1318.5, 1760];

/** @typedef {{ time: number, duration: number, frequency: number, wave: 'sine' | 'triangle' | 'square', gain: number }} Note */

/**
 * Every note of the tune, as plain data (so a test can check it without any sound): when it starts and how long it lasts in
 * seconds, its pitch, its wave and its loudness. Nothing starts at or after `totalSeconds` except the closing bell.
 * @param {number} totalSeconds
 * @returns {Note[]}
 */
export function tuneNotes(totalSeconds) {
  /** @type {Note[]} */
  const notes = [];
  const secondsPerBeat = 1 / BEATS_PER_SECOND;
  const totalBeats = Math.floor(totalSeconds * BEATS_PER_SECOND);
  for (let beat = 0; beat < totalBeats; beat += 1) {
    const time = beat * secondsPerBeat;
    const bar = Math.floor(beat / BEATS_PER_BAR);
    const chord = CHORDS[bar % CHORDS.length];
    // The clock: a short high tick on every beat, with a deeper tock on the first of each bar.
    notes.push({ time, duration: 0.04, frequency: beat % BEATS_PER_BAR === 0 ? 900 : 1500, wave: 'square', gain: 0.05 });
    // The bass: the chord's root on beats one and three.
    if (beat % 2 === 0) notes.push({ time, duration: secondsPerBeat * 1.8, frequency: chord.bass, wave: 'triangle', gain: 0.32 });
    // The arpeggio: two notes a beat.
    for (let half = 0; half < 2; half += 1) {
      const inBar = (beat % BEATS_PER_BAR) * 2 + half;
      notes.push({ time: time + half * secondsPerBeat / 2, duration: secondsPerBeat * 0.6, frequency: chord.notes[ARPEGGIO_ORDER[inBar]] * 2, wave: 'sine', gain: 0.2 });
    }
    // The tune on top, from the fifth bar: one long note at the start of each bar.
    if (bar >= MELODY_START_BAR && beat % BEATS_PER_BAR === 0) {
      notes.push({ time, duration: secondsPerBeat * 3.6, frequency: MELODY_FREQUENCIES[bar % MELODY_FREQUENCIES.length], wave: 'triangle', gain: 0.16 });
    }
  }
  for (const frequency of BELL_FREQUENCIES) notes.push({ time: totalSeconds, duration: 2.2, frequency, wave: 'sine', gain: 0.22 });
  return notes;
}

/**
 * Starts the music. Call it from a click or key press, which is when a browser lets sound begin.
 * @param {number} totalSeconds
 * @returns {{ stop: () => void, setMuted: (muted: boolean) => void } | null} null when this browser has no Web Audio
 */
export function startMusic(totalSeconds) {
  const AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AudioContextClass) return null;
  const context = new AudioContextClass();
  const master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  const begin = context.currentTime + 0.1;
  for (const note of tuneNotes(totalSeconds)) {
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
  return {
    stop() {
      master.gain.value = 0;
      context.close().catch(() => {});
    },
    setMuted(muted) {
      master.gain.value = muted ? 0 : 0.5;
    },
  };
}
