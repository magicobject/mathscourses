// "Picture puzzles" (decision, 30 Dec 2026; docs/ks2-visual-challenges-plan.md): an optional section of a KS2 mission, one
// question to spot, one to build and one to puzzle out. Its questions live in the mission's own pictures.html and join the
// page here, AFTER the page's questions have been numbered. So they have ids of their own (<mission>-pic1 ...) and the
// letters A, B, C on screen, and no question a child has already ticked ever changes its number.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expandPictures } from '../src/book/ks2/pictures.mjs';

export const PICTURES_HEADING_ID = 'picture-puzzles';
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const EYE = '<svg class="ks2-challenge-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12 Q12 2 22 12 Q12 22 2 12 Z"/><circle cx="12" cy="12" r="3"/></svg>';
const NOTE = 'Look, build and puzzle it out. You win your sticker without these, so do them if you like.';

export const picturesFileOf = (mission) => join(dirname(mission.pageFile), 'pictures.html');

/** The mission's picture questions with their drawings, ids and letters, or '' when it has none. */
export function pictureQuestions(mission) {
  const file = picturesFileOf(mission);
  if (!existsSync(file)) return '';
  const html = expandPictures(readFileSync(file, 'utf8').trim(), `${mission.id}-pic`);
  let at = 0;
  return html.replace(/<div class="q"/g, () => {
    const letter = LETTERS[at];
    if (!letter) throw new Error(`ks2 ${mission.id}: at most ${LETTERS.length} picture puzzles`);
    at += 1;
    return `<div class="q" id="pic${at}" data-qid="${mission.id}-pic${at}" data-question="${letter}" data-picture`;
  });
}

/** Put the section in front of Flip it. Call it after addQuestionIds, before the headings and the roadmap are made. */
export function addPictureSection(html, mission) {
  const questions = pictureQuestions(mission);
  if (!questions) return html;
  const flip = '<section class="flip-section">';
  if (html.split(flip).length !== 2) throw new Error(`ks2 ${mission.id}: picture puzzles go in front of one Flip it section`);
  return html.replace(flip, () => `<section class="ckw ks2-pictures" data-pictures>
  <div class="wrap narrow">
    <h2 id="${PICTURES_HEADING_ID}">Picture puzzles</h2>
<p class="ks2-challenge-note"><span class="ks2-challenge-badge">${EYE}Extra</span> ${NOTE}</p>
    ${questions}
  </div>
</section>

${flip}`);
}

/** A second way in beside "Start the mission", for a child who would like to start with pictures. */
export function addPicturesLink(html) {
  if (!html.includes(`id="${PICTURES_HEADING_ID}"`)) return html;
  return html.replace(/(<p class="ks2-start-wrap">[\s\S]*?)<\/p>/, (_, start) => `${start} <a class="ks2-pictures-link" href="#${PICTURES_HEADING_ID}">Picture puzzles</a></p>`);
}
