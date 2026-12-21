// A "Listen" button at the top of each KS1 mission step. It reads the step's spoken lines (the `.say` paragraphs) one after
// another, in the recorded Scottish voice (public/audio/book/, the same clips and the same lookup as the other courses'
// Listen buttons, recorded slowly: docs/ks1-plan.md D3). A line with no recording is read by an on-device browser voice, exactly
// as the other courses do; if there is none, that line is skipped. Nothing is fetched except this site's own clips.
import { unitText, playClip, stopClip } from './book-audio.mjs';
import { splitSentences } from './book-speech.mjs';
import { bestVoice } from './book-voice.mjs';

const READ_KEY = 'mc-ks1-read';

/** The student's saved voice choice (the Reading options of the other courses write the same record). */
function savedVoiceName() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(READ_KEY) ?? '{}');
    return typeof saved.voice === 'string' ? saved.voice : '';
  } catch { return ''; }
}

/** Reads one line with an on-device voice. Resolves when it has finished (or at once when there is no such voice). */
function speakOnDevice(text) {
  return new Promise((done) => {
    const synth = window.speechSynthesis;
    const voice = bestVoice(synth.getVoices(), savedVoiceName());
    const sentences = splitSentences(text);
    if (!voice || sentences.length === 0) { done(); return; }
    sentences.forEach(({ text: sentence, question }, index) => {
      const utterance = new window.SpeechSynthesisUtterance(sentence);
      utterance.lang = voice.lang ?? 'en-GB';
      utterance.voice = voice;
      utterance.rate = 0.8; // KS1 is read slowly, like its recordings
      utterance.pitch = question ? 1.1 : 1;
      if (index === sentences.length - 1) { utterance.onend = done; utterance.onerror = done; }
      synth.speak(utterance);
    });
  });
}

/** Plays one line: its recording, else the on-device voice. Resolves when the line has ended or was stopped. */
function playLine(text) {
  return new Promise((done) => {
    playClip(text, 0.92, done).then((played) => { if (!played) speakOnDevice(text).then(done); });
  });
}

/** Adds the Listen button to every step that has spoken lines. */
export function addStepListenButtons(root = document) {
  if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return;
  let run = 0; // the number of the reading in progress; a button press or another Listen button ends it by moving this on
  let playing = null; // { button, label }
  const idle = (button) => {
    button.classList.remove('is-playing');
    button.setAttribute('aria-pressed', 'false');
    button.textContent = 'Listen';
    button.setAttribute('aria-label', 'Listen to this step');
  };
  const stopAll = () => {
    run += 1;
    stopClip();
    if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
    if (playing) idle(playing);
    playing = null;
  };
  // Any other course-style Listen button (a question's) ends the step reading first.
  root.addEventListener('click', (event) => {
    const other = event.target instanceof Element ? event.target.closest('.listen:not(.ks1-listen)') : null;
    if (other) stopAll();
  }, true);
  for (const step of root.querySelectorAll('.ks1-step')) {
    const lines = [...step.querySelectorAll('.say')];
    if (lines.length === 0 || step.querySelector('.ks1-listen')) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'listen ks1-listen';
    idle(button);
    button.addEventListener('click', async () => {
      if (playing === button) { stopAll(); return; }
      stopAll();
      const mine = run;
      playing = button;
      button.classList.add('is-playing');
      button.setAttribute('aria-pressed', 'true');
      button.textContent = 'Stop';
      button.setAttribute('aria-label', 'Stop listening to this step');
      for (const line of lines) {
        if (run !== mine) return;
        const text = unitText(line);
        if (text) await playLine(text);
      }
      if (run === mine) { playing = null; idle(button); }
    });
    // Moving on to another step ends the reading.
    new MutationObserver(() => { if (step.hidden && playing === button) stopAll(); }).observe(step, { attributes: true, attributeFilter: ['hidden'] });
    (step.querySelector(':scope > h2') ?? step.firstElementChild)?.after(button);
  }
}

addStepListenButtons();
