// The sixty seconds of music for the Target Number game. It is a short tune made for this site (an arpeggio over four
// chords, a bass line, a ticking clock and a bell at the end), played by the browser's own Web Audio. No sound file is
// fetched and nothing is sent anywhere.

const BEATS_PER_SECOND = 2; // 120 beats a minute
const BEATS_PER_BAR = 4;
const HURRY_SECONDS = 10; // the last ten seconds get a heartbeat drum and a faster pulse
// Eight bars of chords in A minor, ending on E major, which pulls the ear back to the start: the bass, then three notes to
// play in turn (Hz).
const CHORDS = [
  { bass: 110.0, notes: [220.0, 261.63, 329.63] }, // A minor
  { bass: 87.31, notes: [174.61, 220.0, 261.63] }, // F major
  { bass: 130.81, notes: [261.63, 329.63, 392.0] }, // C major
  { bass: 98.0, notes: [196.0, 246.94, 293.66] }, // G major
  { bass: 110.0, notes: [220.0, 261.63, 329.63] }, // A minor
  { bass: 87.31, notes: [174.61, 220.0, 261.63] }, // F major
  { bass: 98.0, notes: [196.0, 246.94, 293.66] }, // G major
  { bass: 82.41, notes: [164.81, 207.65, 246.94] }, // E major
];
const ARPEGGIO_ORDER = [0, 1, 2, 1, 0, 1, 2, 1]; // eight notes to a bar
const MELODY_START_BAR = 2;
// The tune, one entry per bar of the eight: [beat in the bar, pitch in Hz, length in beats]. Written for this site.
const MELODY = [
  [[0, 659.25, 2], [2, 587.33, 1], [3, 523.25, 1]],
  [[0, 440.0, 2], [2, 523.25, 1], [3, 440.0, 1]],
  [[0, 392.0, 2], [2, 659.25, 2]],
  [[0, 587.33, 3], [3, 493.88, 1]],
  [[0, 659.25, 2], [2, 880.0, 1], [3, 783.99, 1]],
  [[0, 698.46, 2], [2, 659.25, 1], [3, 523.25, 1]],
  [[0, 587.33, 2], [2, 783.99, 1], [3, 587.33, 1]],
  [[0, 659.25, 3], [3, 415.3, 1]],
];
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
  const hurryBeat = totalBeats - HURRY_SECONDS * BEATS_PER_SECOND;
  for (let beat = 0; beat < totalBeats; beat += 1) {
    const time = beat * secondsPerBeat;
    const bar = Math.floor(beat / BEATS_PER_BAR);
    const beatInBar = beat % BEATS_PER_BAR;
    const chord = CHORDS[bar % CHORDS.length];
    // The clock: a short high tick on every beat, with a deeper tock on the first of each bar.
    notes.push({ time, duration: 0.04, frequency: beatInBar === 0 ? 900 : 1500, wave: 'square', gain: 0.05 });
    // The bass: the chord's root on beats one and three.
    if (beat % 2 === 0) notes.push({ time, duration: secondsPerBeat * 1.8, frequency: chord.bass, wave: 'triangle', gain: 0.32 });
    // The arpeggio: two notes a beat.
    for (let half = 0; half < 2; half += 1) {
      const inBar = beatInBar * 2 + half;
      notes.push({ time: time + half * secondsPerBeat / 2, duration: secondsPerBeat * 0.6, frequency: chord.notes[ARPEGGIO_ORDER[inBar]] * 2, wave: 'sine', gain: 0.2 });
    }
    // The tune on top, after a two-bar start, repeating every eight bars.
    if (bar >= MELODY_START_BAR) {
      for (const [at, frequency, beats] of MELODY[(bar - MELODY_START_BAR) % MELODY.length]) {
        if (at === beatInBar) notes.push({ time, duration: secondsPerBeat * beats * 0.95, frequency, wave: 'triangle', gain: 0.17 });
      }
    }
    // The last ten seconds: a heartbeat drum on every beat and a quick pulse between the ticks, so the pressure rises.
    if (beat >= hurryBeat) {
      notes.push({ time, duration: 0.18, frequency: 60, wave: 'sine', gain: 0.42 });
      notes.push({ time: time + secondsPerBeat / 2, duration: 0.03, frequency: 1200, wave: 'square', gain: 0.04 });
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
