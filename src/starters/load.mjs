// Loads and checks every lesson starter (docs/starters.md).
// Each file in src/starters/content/ exports `STARTERS`, an array of starters. src/starters/calendar.mjs puts them in
// order: a starter's number (and its page, /starters/<number>.html) is its place in that list, so numbers never move
// when new starters are written. The build fails on anything this file rejects.

import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { MATHS_TOPICS, THEMES, LEVELS, INTERACTIVES } from './taxonomy.mjs';
import { CALENDAR } from './calendar.mjs';

/**
 * @typedef {object} StarterTask
 * @property {string} prompt   What the class is asked to do.
 * @property {string[]} [parts] Optional follow-on parts, each a sentence.
 * @property {string} answer   The answer, with enough working for a teacher to explain it.
 *
 * @typedef {object} StarterPush
 * @property {string} prompt   One more question with a twist, for anyone who finishes.
 * @property {string} answer   Its answer, with the reason.
 *
 * @typedef {object} Starter
 * @property {string} slug       Lower-case words joined by hyphens, unique across all starters.
 * @property {string} title      Short, for the card and the page heading.
 * @property {string} hook       One question or claim to put on the board first.
 * @property {keyof typeof THEMES} theme
 * @property {(keyof typeof MATHS_TOPICS)[]} topics  One to three.
 * @property {keyof typeof LEVELS} level
 * @property {string[]} story    Two to four short paragraphs.
 * @property {StarterTask} task
 * @property {StarterPush} [push] The optional "Push it!" question, shown apart from the task so the task still fits.
 * @property {string} discuss    One question to talk about, with no single right answer.
 * @property {StarterFigure} [figure] A diagram (inline SVG) or a photo, shown with the task. See docs/starters.md.
 * @property {StarterPortrait[]} [portraits] One or two pictures of people in the story, shown beside it, each named in
 *                          its caption. Kept apart from `figure`, so a starter can have a diagram and a portrait.
 * @property {string} [interactive] A box from INTERACTIVES in taxonomy.mjs, shown after the task.
 * @property {string} [notes]    For the teacher: background, myths, how to run it.
 * @property {string[]} sources  Where the facts were checked (titles, not links: the site has no outside links).
 *
 * @typedef {{ kind: 'svg', viewBox: string, body: string, title: string, desc: string, caption?: string }
 *   | { kind: 'photo', src: string, width: number, height: number, alt: string, caption?: string, credit: string, licence: 'CC0' | 'public domain' | 'CC BY' | 'CC BY-SA' }} StarterFigure
 *
 * @typedef {{ src: string, width: number, height: number, alt: string, caption: string, credit: string, licence: 'CC0' | 'public domain' | 'CC BY' | 'CC BY-SA' }} StarterPortrait
 *
 * @typedef {Starter & { number: number }} NumberedStarter
 */

const here = dirname(fileURLToPath(import.meta.url));
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Plain text with a few inline tags. No links (the site has no outside links) and no scripts.
const ALLOWED_TAGS = new Set(['em', 'strong', 'sup', 'sub', 'br']);
const MAX_STORY_WORDS = 240;
// What a starter diagram may contain: drawing elements only. No scripts, links, images, styles or foreign objects.
const SVG_ELEMENTS = new Set(['g', 'line', 'rect', 'circle', 'ellipse', 'path', 'polygon', 'polyline', 'text', 'tspan', 'defs', 'marker', 'use', 'clippath']);
const SVG_ATTRIBUTES = new Set(['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'd', 'points', 'fill', 'stroke',
  'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'fill-opacity', 'stroke-opacity', 'opacity', 'transform', 'class',
  'text-anchor', 'dominant-baseline', 'font-size', 'font-style', 'font-weight', 'id', 'marker-end', 'marker-start', 'markerwidth', 'markerheight',
  'refx', 'refy', 'orient', 'viewbox', 'markerunits', 'clip-path', 'fill-rule', 'baseline-shift', 'dx', 'dy', 'href']);
const PHOTO_LICENCES = new Set(['CC0', 'public domain', 'CC BY', 'CC BY-SA']);

/** A diagram's SVG body: only drawing elements and plain attributes; links may only point inside the diagram. */
function checkSvgBody(where, body) {
  if (typeof body !== 'string' || !body.trim()) throw new Error(`${where}: missing SVG body`);
  for (const [, tag, attributes] of body.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g)) {
    if (!SVG_ELEMENTS.has(tag.toLowerCase())) throw new Error(`${where}: <${tag}> is not allowed in a starter diagram`);
    for (const [, name, value] of attributes.matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)) {
      if (!SVG_ATTRIBUTES.has(name.toLowerCase())) throw new Error(`${where}: attribute ${name} is not allowed in a starter diagram`);
      if (name.toLowerCase() === 'href' && !/^#[a-z0-9-]+$/i.test(value)) throw new Error(`${where}: href may only point inside the diagram`);
      if (/url\((?!#)/i.test(value) || /javascript:/i.test(value)) throw new Error(`${where}: ${name} may not point outside the diagram`);
    }
  }
  if (/https?:|www\./i.test(body)) throw new Error(`${where}: no web addresses`);
}

/** @param {string} where @param {StarterFigure} figure */
function checkFigure(where, figure) {
  if (figure.caption !== undefined) checkText(`${where}.caption`, figure.caption);
  switch (figure.kind) {
    case 'svg':
      if (!/^0 0 \d+(\.\d+)? \d+(\.\d+)?$/.test(figure.viewBox ?? '')) throw new Error(`${where}: viewBox must be "0 0 width height"`);
      checkText(`${where}.title`, figure.title);
      checkText(`${where}.desc`, figure.desc);
      checkSvgBody(`${where}.body`, figure.body);
      return;
    case 'photo':
      if (!/^[a-z0-9-]+\.(jpg|png|webp)$/.test(figure.src ?? '')) throw new Error(`${where}: src must be a file name in public/images/starters/`);
      if (!existsSync(join(here, '../../public/images/starters', figure.src))) throw new Error(`${where}: public/images/starters/${figure.src} is missing`);
      if (!Number.isInteger(figure.width) || !Number.isInteger(figure.height)) throw new Error(`${where}: give the photo's width and height`);
      checkText(`${where}.alt`, figure.alt);
      checkText(`${where}.credit`, figure.credit);
      if (!PHOTO_LICENCES.has(figure.licence)) throw new Error(`${where}: licence must be one of ${[...PHOTO_LICENCES].join(', ')}`);
      if (!figure.credit.toLowerCase().includes(figure.licence.toLowerCase())) throw new Error(`${where}: the credit must name the licence (${figure.licence}), as it is shown under the photo`);
      return;
    default:
      throw new Error(`${where}: figure kind must be svg or photo`);
  }
}

/** @param {string} where @param {string} text */
function checkText(where, text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error(`${where}: missing text`);
  for (const [, tag] of text.matchAll(/<\/?([a-z0-9]+)[^>]*>/gi)) {
    if (!ALLOWED_TAGS.has(tag.toLowerCase())) throw new Error(`${where}: <${tag}> is not allowed (only ${[...ALLOWED_TAGS].join(', ')})`);
  }
  if (/https?:|www\./i.test(text)) throw new Error(`${where}: no web addresses (the site has no outside links)`);
  if (/&(?![a-z]+;|#\d+;)/i.test(text)) throw new Error(`${where}: write & as &amp;`);
}

/** @param {unknown} raw @param {string} file @returns {Starter} */
export function checkStarter(raw, file) {
  const s = /** @type {Starter} */ (raw);
  const where = `${file}: ${s?.slug ?? '(no slug)'}`;
  if (!s || typeof s.slug !== 'string' || !SLUG.test(s.slug)) throw new Error(`${where}: bad slug`);
  for (const key of ['title', 'hook', 'discuss']) checkText(`${where}.${key}`, /** @type {any} */ (s)[key]);
  if (s.notes !== undefined) checkText(`${where}.notes`, s.notes);
  if (s.figure !== undefined) checkFigure(`${where}.figure`, s.figure);
  if (s.portraits !== undefined) {
    if (!Array.isArray(s.portraits) || s.portraits.length < 1 || s.portraits.length > 2) throw new Error(`${where}: give one or two portraits`);
    s.portraits.forEach((portrait, i) => {
      checkText(`${where}.portraits[${i}].caption`, portrait.caption); // the person's name
      checkFigure(`${where}.portraits[${i}]`, { ...portrait, kind: 'photo' });
    });
  }
  if (s.interactive !== undefined && !(s.interactive in INTERACTIVES)) throw new Error(`${where}: unknown interactive "${s.interactive}"`);
  if (!(s.theme in THEMES)) throw new Error(`${where}: unknown theme "${s.theme}"`);
  if (!(s.level in LEVELS)) throw new Error(`${where}: unknown level "${s.level}"`);
  if (!Array.isArray(s.topics) || s.topics.length < 1 || s.topics.length > 3) throw new Error(`${where}: give one to three topics`);
  for (const topic of s.topics) if (!(topic in MATHS_TOPICS)) throw new Error(`${where}: unknown topic "${topic}"`);
  if (!Array.isArray(s.story) || s.story.length < 2 || s.story.length > 4) throw new Error(`${where}: the story needs two to four paragraphs`);
  s.story.forEach((paragraph, i) => checkText(`${where}.story[${i}]`, paragraph));
  const words = s.story.join(' ').split(/\s+/).length;
  if (words > MAX_STORY_WORDS) throw new Error(`${where}: the story is ${words} words; keep it to ${MAX_STORY_WORDS} so it fits a starter`);
  if (!s.task) throw new Error(`${where}: no task`);
  checkText(`${where}.task.prompt`, s.task.prompt);
  checkText(`${where}.task.answer`, s.task.answer);
  (s.task.parts ?? []).forEach((part, i) => checkText(`${where}.task.parts[${i}]`, part));
  if (s.push !== undefined) {
    checkText(`${where}.push.prompt`, s.push.prompt);
    checkText(`${where}.push.answer`, s.push.answer);
  }
  if (!Array.isArray(s.sources) || s.sources.length < 1) throw new Error(`${where}: name at least one source`);
  s.sources.forEach((source, i) => checkText(`${where}.sources[${i}]`, source));
  return s;
}

/** Every starter, numbered by its place in the calendar. @returns {Promise<NumberedStarter[]>} */
export async function loadStarters() {
  const contentDir = join(here, 'content');
  /** @type {Map<string, Starter>} */
  const bySlug = new Map();
  for (const file of readdirSync(contentDir).filter((name) => name.endsWith('.mjs')).sort()) {
    const module = await import(pathToFileURL(join(contentDir, file)).href);
    if (!Array.isArray(module.STARTERS)) throw new Error(`src/starters/content/${file}: export STARTERS, an array`);
    for (const raw of module.STARTERS) {
      const starter = checkStarter(raw, `src/starters/content/${file}`);
      if (bySlug.has(starter.slug)) throw new Error(`starters: "${starter.slug}" is written twice`);
      bySlug.set(starter.slug, starter);
    }
  }
  const seen = new Set();
  const numbered = CALENDAR.map((slug, i) => {
    const starter = bySlug.get(slug);
    if (!starter) throw new Error(`src/starters/calendar.mjs: no starter called "${slug}"`);
    if (seen.has(slug)) throw new Error(`src/starters/calendar.mjs: "${slug}" is listed twice`);
    seen.add(slug);
    return { ...starter, number: i + 1 };
  });
  const missing = [...bySlug.keys()].filter((slug) => !seen.has(slug));
  if (missing.length) throw new Error(`src/starters/calendar.mjs: add these starters to the calendar: ${missing.join(', ')}`);
  return numbered;
}
