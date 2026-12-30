// A "Listen" button at the top of each KS1 mission step. It reads the step's spoken lines (the `.say` paragraphs) one after
// another, in the recorded Scottish voice (public/audio/book/, the same clips and the same lookup as the other courses'
// Listen buttons, recorded slowly: docs/ks1-plan.md D3). A line with no recording is read by an on-device browser voice, exactly
// as the other courses do; if there is none, that line is skipped. Nothing is fetched except this site's own clips.
import { unitText, playClip, stopClip, isClipPlaying, loadManifest } from './book-audio.mjs';
import { splitSentences, toSpoken } from './book-speech.mjs';
import { bestVoice } from './book-voice.mjs';
import { readSoundOff, deviceStorage } from './ks1-sounds.mjs';
import { TOOL_SAYS_EVENT } from './ks1-tool-says.mjs';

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

// What the step's Listen button reads: the step's lines, a question's words, and the things to choose in it.
const READ_ALOUD = '.say, :scope > :is(.q, .ks1-q) > .qtext, .mc-option, .ks1-q-choices > legend, .ks1-q-choice > span';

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
      // What is on show, in the order on the screen: the step's lines, then the question (one is on show at a time) and
      // each thing to choose (docs/ks1-recommendations.md R5). Each is lit while it is said.
      const toRead = [...step.querySelectorAll(READ_ALOUD)].filter((part) => !part.closest('[hidden], .solution, .ladder, .q-help, .q-feedback'));
      for (const part of toRead) {
        if (run !== mine) break;
        const text = part.matches('.say') ? unitText(part) : spokenWords(part);
        if (!text) continue;
        const lit = part.closest('.ks1-q-choice') ?? part;
        lit.classList.add('ks1-said-now');
        await playLine(text, () => run === mine);
        lit.classList.remove('ks1-said-now');
      }
      if (run === mine) { playing = null; idle(button); }
    });
    // A new step, or the next question of a step, is read without being asked (R6), like the page's words to an answer:
    // only with Play on, and only when the child's own press brought it (a browser plays no sound before one).
    step.addEventListener('ks1-on-show', () => {
      if (isPlayOff(root, deviceStorage)) return;
      if (playing === button) stopAll();
      button.click();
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
  // The reason after "Here is why." and each clue as it opens are said too (owner, 29 Dec 2026: a child who cannot read
  // the praise cannot read the reason or the clue either). They follow the feedback in one reading: the words about the
  // answer, then a clue that has just opened, then the reason. A reason is said once for each question.
  let feedbackRun = -1; // the run that is saying feedback; any other speech moves `run` on
  let waiting = []; // the sentences still to say in that run
  const saidReasons = new WeakSet();
  const sayAll = async (texts, isAddedOn) => {
    const sentences = texts.flatMap((text) => splitSentences(toSpoken(text)).map((sentence) => sentence.text));
    if (sentences.length === 0 || isPlayOff(root, deviceStorage)) return;
    if (isAddedOn && feedbackRun === run && waiting.length > 0) { waiting.push(...sentences); return; } // said after what is being said now
    stopAll();
    const mine = run;
    feedbackRun = mine;
    waiting = sentences;
    while (waiting.length > 0) {
      if (run !== mine) return;
      const [sentence] = waiting; // left in the list while it is said, so a clue that opens meanwhile queues behind it
      await playLine(sentence, () => run === mine);
      if (run !== mine) return;
      waiting.shift();
    }
  };
  /** The reason for a question whose answer has just been marked right, if it is on show and not yet said. */
  const reasonToSay = (feedback) => {
    if (!/(^|\s)ok(\s|$)/.test(feedback.className)) return '';
    const solution = feedback.closest('.q, .ks1-q')?.querySelector(':scope > .solution');
    if (!solution || saidReasons.has(solution) || !isReasonShown(solution)) return '';
    saidReasons.add(solution);
    return spokenWords(solution);
  };
  // A tool says its new number after the child moves it (public/js/ks1-tool-says.mjs; docs/ks1-design.md section 12,
  // item 13). It gives way to everything else: while a step is being read, or the page is saying its words to an answer,
  // a clue or a reason, the tool stays quiet, and any of those starting ends what the tool is saying (they all call
  // stopAll). A new press ends the last one's words, so quick presses say the latest number only.
  let toolRun = -1; // the run in which a tool's words are being said
  root.addEventListener(TOOL_SAYS_EVENT, async (event) => {
    // Anything else speaking that is not a tool's own words: a step, the words to an answer, or another Listen button.
    const others = playing !== null || (feedbackRun === run && waiting.length > 0)
      || (toolRun !== run && isClipPlaying());
    if (others || isPlayOff(root, deviceStorage)) return;
    const sentences = toolSentences(event.detail);
    if (sentences.length === 0) return;
    stopAll();
    const mine = run;
    toolRun = mine;
    for (const sentence of sentences) {
      if (run !== mine) return;
      await playLine(sentence, () => run === mine);
    }
    if (run === mine) toolRun = -1;
  });
  // Turning Play off stops the page's own talk at once (a step being read by its Listen button carries on).
  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('.ks1-sound-switch')) return;
    if ((feedbackRun === run || toolRun === run) && isPlayOff(root, deviceStorage)) stopAll();
  });
  const main = root.querySelector('main.ks1');
  if (!main) return;
  // Moving to another step ends whatever is being said. Heard on the way down, before the stage moves: the new step is
  // then read (above), and that reading must not be the one stopped.
  main.addEventListener('click', (event) => { if (event.target instanceof Element && event.target.closest('.ks1-nav, .ks1-contents a, .ks1-plain-switch')) stopAll(); }, true);
  // What changed is gathered for a moment before it is said: a clue the page opens and the words about the answer
  // arrive as separate changes, in either order, and the reason is put on show just after its "Here is why."
  const changed = new Set();
  const clues = new Set();
  let gathering = 0;
  let waits = 0;
  const sayWhatChanged = () => {
    gathering = 0;
    // A message being changed is emptied first and filled a moment later (longer on a slow tablet): wait for its words,
    // or a clue would be said before the "Here is a clue." that brings it.
    if (waits < 10 && [...changed].some((feedback) => feedback.isConnected && feedback.textContent.trim() === '')) {
      waits += 1;
      gathering = window.setTimeout(sayWhatChanged, 60);
      return;
    }
    waits = 0;
    const texts = [];
    for (const feedback of changed) {
      const words = feedbackWords(feedback.className, feedback.textContent);
      if (words) texts.push(words);
    }
    const hasFeedback = texts.length > 0;
    for (const clue of clues) if (clue.isConnected) texts.push(spokenWords(clue));
    for (const feedback of changed) texts.push(reasonToSay(feedback));
    changed.clear();
    clues.clear();
    sayAll(texts.filter(Boolean), !hasFeedback);
  };
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') { // a KS1 question's own clue (ks1-answers.mjs) is un-hidden
        if (record.target.matches('.ks1-q > .ladder > li') && !record.target.hidden) clues.add(record.target);
        continue;
      }
      // A clue of a typed or choose-one question is added to its list (book.mjs).
      for (const node of record.addedNodes) if (node instanceof Element && node.matches('.q-help .rungs > li')) clues.add(node);
      const element = record.target instanceof Element ? record.target : record.target.parentElement;
      const feedback = element?.closest('.q-feedback');
      if (feedback) changed.add(feedback);
    }
    if ((changed.size > 0 || clues.size > 0) && !gathering) gathering = window.setTimeout(sayWhatChanged, 120);
  }).observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
}

/** A tool's words as the voice says them: each a sentence, numerals in words by the site's rule. Anything but a list of
 *  text says nothing. */
export function toolSentences(detail) {
  if (!Array.isArray(detail)) return [];
  return detail.filter((text) => typeof text === 'string').flatMap((text) => splitSentences(toSpoken(text)).map((sentence) => sentence.text));
}

/** Whether a question's worked answer is on show: book.mjs opens it with a class, ks1-answers.mjs un-hides it. */
export function isReasonShown(solution) {
  return solution.closest('.ks1-q') ? !solution.hidden : solution.classList.contains('open');
}

/**
 * The words of a clue or a worked answer for the voice: its sentences, without its pictures (a drawing's title is not
 * part of the sentence) and without labels that are only for a screen reader ("Clue A:").
 */
export function spokenWords(element) {
  const copy = element.cloneNode(true);
  copy.querySelectorAll('svg, figure, .sr-only, button').forEach((node) => node.remove());
  // The site's one reading of a piece of page (book-audio.mjs): powers, fractions and drawn formulas are said by its rules.
  return unitText(copy);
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
