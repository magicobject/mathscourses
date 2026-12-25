// A "Listen" button at the top of each KS1 mission step. It reads the step's spoken lines (the `.say` paragraphs) one after
// another, in the recorded Scottish voice (public/audio/book/, the same clips and the same lookup as the other courses'
// Listen buttons, recorded slowly: docs/ks1-plan.md D3). A line with no recording is read by an on-device browser voice, exactly
// as the other courses do; if there is none, that line is skipped. Nothing is fetched except this site's own clips.
import { unitText, playClip, stopClip, loadManifest } from './book-audio.mjs';
import { splitSentences, toSpoken } from './book-speech.mjs';
import { bestVoice } from './book-voice.mjs';
import { readSoundOff, deviceStorage } from './ks1-sounds.mjs';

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

/**
 * Plays one line: its recording, else the on-device voice. Resolves when the line has ended or was stopped.
 * `isStillWanted` is asked once the list of recordings has arrived (that can take a moment on a slow network) and again
 * if the recording did not play: a line stopped in the meantime is not started late, in either voice.
 */
function playLine(text, isStillWanted = () => true) {
  return new Promise((done) => {
    loadManifest().then(() => {
      if (!isStillWanted()) { done(); return; }
      playClip(text, 0.92, done).then((played) => {
        if (played) return;
        if (isStillWanted()) speakOnDevice(text).then(done); else done();
      });
    });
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

  // What the page says to an answer ("Yes! You did it first go.", "Have another go.") is said aloud too, from the start,
  // because many of these children cannot read it yet (owner decision, 25 Dec 2026). The Play switch is how a classroom
  // keeps the page quiet: with Play off the page never speaks by itself, and a Listen button still reads its step when
  // pressed. Each sentence is looked up on its own, so the page's own praise (public/js/book-praise.mjs, recorded a
  // sentence at a time) plays in the recorded voice, and so does a mission's own message for a slip (the build lists those
  // for recording: src/book/ks1/slip-messages.mjs). A sentence with no recording is read by the on-device voice.
  let feedbackRun = -1; // the run that is saying feedback; any other speech moves `run` on
  const sayFeedback = async (feedback) => {
    const text = feedbackWords(feedback.className, feedback.textContent);
    if (!text || isPlayOff(root, deviceStorage)) return;
    stopAll();
    const mine = run;
    feedbackRun = mine;
    for (const sentence of splitSentences(toSpoken(text))) {
      if (run !== mine) return;
      await playLine(sentence.text, () => run === mine);
    }
  };
  // Turning Play off stops the page's own talk at once (a step being read by its Listen button carries on).
  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('.ks1-sound-switch')) return;
    if (feedbackRun === run && isPlayOff(root, deviceStorage)) stopAll();
  });
  const main = root.querySelector('main.ks1');
  if (!main) return;
  // Moving to another step ends whatever is being said.
  main.addEventListener('click', (event) => { if (event.target instanceof Element && event.target.closest('.ks1-nav, .ks1-contents a')) stopAll(); });
  new MutationObserver((records) => {
    const changed = new Set();
    for (const record of records) {
      const element = record.target instanceof Element ? record.target : record.target.parentElement;
      const feedback = element?.closest('.q-feedback');
      if (feedback) changed.add(feedback);
    }
    changed.forEach(sayFeedback);
  }).observe(main, { subtree: true, childList: true, characterData: true });
}

/**
 * Whether the Play switch is off. The switch on the page is asked first (it keeps the choice even when the browser will
 * not store it); a page with no switch falls back to what this device remembers.
 * @param {ParentNode} root @param {() => { getItem(key: string): string | null }} getStorage asked for only when needed
 */
export function isPlayOff(root, getStorage) {
  const playSwitch = root.querySelector('.ks1-sound-switch');
  return playSwitch ? playSwitch.getAttribute('aria-pressed') === 'false' : readSoundOff(getStorage());
}

/** The words of a feedback message worth saying: one that marks an answer (right, another go, nearly), not an empty box. */
export function feedbackWords(className, text) {
  const words = String(text ?? '').trim();
  return /(^|\s)(ok|oops|nearly)(\s|$)/.test(String(className ?? '')) ? words : '';
}

addStepListenButtons();
