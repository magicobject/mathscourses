// What a KS1 mission says to a wrong answer it expected: the messages its author wrote for the common slips. They are
// said aloud (public/js/ks1-voice.mjs), a sentence at a time, so each sentence needs a recording. The build lists them
// on /courses/ks1/feedback-preview.html, which is where the recordings job finds them (scripts/build-ks1.mjs).
//
// A mission's page.html writes them in two places:
//  - <ul class="wrong"><li data-if="8">That is how many counters there are. Count the empty ones.</li>...</ul>
//  - <li data-why="9 add 2 makes 11. That is more than 10.">...</li> on a wrong choice of a choose-one question.
import { splitSentences, toSpoken } from '../../../public/js/book-speech.mjs';

/** The few HTML entities the missions use in these messages. An unknown one stops the build: it would be recorded wrongly. */
const ENTITY_TEXT = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&nbsp;': ' ',
  '&rsquo;': '\u2019', '&lsquo;': '\u2018', '&ldquo;': '\u201c', '&rdquo;': '\u201d', '&minus;': '\u2212', '&times;': '\u00d7', '&divide;': '\u00f7', '&pound;': '\u00a3',
};

/** The words of a piece of page HTML as the browser shows them: tags gone, entities turned into their characters. */
export function plainText(html) {
  const text = html.replace(/<[^>]+>/g, '').replace(/&[a-zA-Z0-9#]+;/g, (entity) => {
    if (!(entity in ENTITY_TEXT)) throw new Error(`slip-messages: unknown entity ${entity} in "${html}"; add it to ENTITY_TEXT`);
    return ENTITY_TEXT[entity];
  });
  if (/\{[a-z-]+:/.test(text)) throw new Error(`slip-messages: a build token is left in "${html}"; expand the page first`);
  return text.replace(/\s+/g, ' ').trim();
}

/** Every wrong-answer message on a mission page, in page order, as plain text. */
export function slipMessages(pageHtml) {
  const found = [];
  const pattern = /<ul class="wrong"[^>]*>([\s\S]*?)<\/ul>|\sdata-why="([^"]*)"/g;
  for (const match of pageHtml.matchAll(pattern)) {
    if (match[2] !== undefined) found.push(plainText(match[2]));
    else for (const item of match[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) found.push(plainText(item[1]));
  }
  return found.filter(Boolean);
}

/** The sentences those messages are said in, each once, split exactly as the page splits what it says aloud. */
export function slipSentences(pageHtml) {
  const sentences = slipMessages(pageHtml).flatMap((message) => splitSentences(toSpoken(message)).map((sentence) => sentence.text));
  return [...new Set(sentences)];
}

/** A piece of page HTML without its drawings: a picture's title and description are not words the voice says here. */
/** Markup the page's voice says by a rule (a power, a fraction, a drawn formula): this reader takes only the words, so the
 *  recording would not match what the page says. A clue or a reason is written in plain words. */
const SAID_BY_RULE = /<(sup|sub|math)\b|class="[^"]*\bfrac\b/;
const withoutPictures = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<figcaption[\s\S]*?<\/figcaption>/g, ' ');

/**
 * Every clue and every worked answer ("Here is why.") on a mission page, in page order, as plain text. The voice says
 * each clue as it opens and the reason after a right answer (public/js/ks1-voice.mjs), so each needs a recording too.
 */
export function helpMessages(pageHtml) {
  const found = [];
  const pattern = /<ol class="ladder"[^>]*>([\s\S]*?)<\/ol>|<div class="solution"[^>]*>([\s\S]*?)<\/div>/g;
  for (const match of pageHtml.matchAll(pattern)) {
    if (SAID_BY_RULE.test(match[0])) throw new Error(`slip-messages: a clue or a reason has a power, a fraction or a formula in "${match[0].slice(0, 80)}"; write it in words`);
    if (match[1] !== undefined) for (const item of match[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) found.push(plainText(withoutPictures(item[1])));
    else for (const part of withoutPictures(match[2]).split(/<\/p>/)) found.push(plainText(part));
  }
  return found.filter(Boolean);
}

/** The sentences the clues and worked answers are said in, each once. */
export function helpSentences(pageHtml) {
  const sentences = helpMessages(pageHtml).flatMap((message) => splitSentences(toSpoken(message)).map((sentence) => sentence.text));
  return [...new Set(sentences)];
}

/**
 * Every thing to choose on a mission page, as the HTML between its tags, each once: the choices of a choose-one question
 * and the examples of an "Is it true?" question. The voice reads them after the question (docs/ks1-recommendations.md R5),
 * so each needs a recording. A fraction stays as its token or markup: the voice says it by the site's rule.
 */
export function choiceLines(pageHtml) {
  const found = [];
  for (const list of pageHtml.matchAll(/<ul class="(?:options|ks1-examples)"[^>]*>([\s\S]*?)<\/ul>/g)) {
    for (const item of list[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) found.push(withoutPictures(item[1]).trim());
  }
  return [...new Set(found.filter(Boolean))];
}
