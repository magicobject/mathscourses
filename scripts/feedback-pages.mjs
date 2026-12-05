// The "Tell us about this page" form and quick rating, added to every course page by the shared page shell
// (scripts/page-shell.mjs) so no page source holds any of it. This file decides which pages get it, renders the
// markup from templates/feedback.html, and writes the list of those pages that the Worker checks every note and rating
// against: worker/generated/page-list.json. That file is bundled into the Worker and is not a public asset.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { MAX_BOX_CODE_POINTS, RATING_STORAGE_KEY, TICKET_CLIENT_WAIT_MS } from '../worker/limits.mjs';

const COURSE_NAMES = { gcse: 'GCSE', 'a-level': 'A-level', ks3: 'KS3', ks2: 'KS2' };

/**
 * The form is on every page of the four courses, except the teacher answer keys and the recordings review page.
 * Those are not pages a learner or parent reads (spec Q6, not yet decided: the safe answer is "leave them off").
 * @returns {{ course: string } | null}
 */
export function feedbackCourseFor(slug) {
  const match = /^courses\/(gcse|a-level|ks3|ks2)\/(.+)$/.exec(slug);
  if (!match) return null;
  const [, courseId, rest] = match;
  if (rest.startsWith('key/') || rest === 'audio-review') return null;
  return { course: COURSE_NAMES[courseId] };
}

const escapeAttribute = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** The page's short title: the part of the <title> before the first " | ", as plain single-line text. */
export function feedbackTitleFor(fullTitle) {
  return fullTitle
    .split(' | ')[0]
    .replace(/<[^>]*>/g, '')
    .replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'")
    .replace(/[\u0000-\u001F\u007F-\u009F؜‎‏‪-‮⁦-⁩]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const registry = new Map();

/** Renders the section for a page and remembers the page for the Worker's list. Returns '' for pages without it. */
export function renderFeedback({ template, slug, fullTitle, base, buildId }) {
  const found = feedbackCourseFor(slug);
  if (!found) return '';
  const path = `/${slug}.html`;
  const title = feedbackTitleFor(fullTitle);
  if (registry.has(path)) throw new Error(`feedback: "${path}" is built twice`);
  registry.set(path, { path, title, course: found.course });
  return template
    .replaceAll('{{FEEDBACK_PATH}}', () => escapeAttribute(path))
    .replaceAll('{{FEEDBACK_TITLE}}', () => escapeAttribute(title))
    .replaceAll('{{MAX_CODE_POINTS}}', () => String(MAX_BOX_CODE_POINTS))
    .replaceAll('{{WAIT_MS}}', () => String(TICKET_CLIENT_WAIT_MS))
    .replaceAll('{{STORAGE_KEY}}', () => RATING_STORAGE_KEY)
    .replaceAll('{{SCREEN_SRC}}', () => `${base}js/personal-details.mjs?v=${buildId}`)
    .replaceAll('{{BASE}}', () => base)
    .replaceAll('{{BUILD_ID}}', () => buildId);
}

/** The pages that got the form in this build, sorted by path. */
export function builtFeedbackPages() {
  return [...registry.values()].sort((a, b) => a.path.localeCompare(b.path));
}

/** Writes the list the Worker checks paths against (and takes titles from). It is bundled into the Worker, never served. */
export function writeFeedbackPageList(root) {
  const pages = builtFeedbackPages();
  if (pages.length === 0) throw new Error('feedback: no page got the form, so there is nothing to write to the page list');
  const file = join(root, 'worker/generated/page-list.json');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ pages }, null, 1)}\n`);
  console.log(`built worker/generated/page-list.json (${pages.length} pages)`);
}

/**
 * The contact page shares the Worker's strict reply-address check the same way: a copy at public/js/reply-address.mjs.
 */
export function copyReplyAddressCheck(root) {
  copyFileSync(join(root, 'worker/reply-address.mjs'), join(root, 'public/js/reply-address.mjs'));
  console.log('built public/js/reply-address.mjs (a copy of worker/reply-address.mjs)');
}

/**
 * The page uses the very same personal-details screen as the Worker: the build copies worker/personal-details.mjs to
 * public/js/personal-details.mjs (not in git), so the two can never drift apart.
 */
export function copyPersonalDetailsScreen(root) {
  copyFileSync(join(root, 'worker/personal-details.mjs'), join(root, 'public/js/personal-details.mjs'));
  console.log('built public/js/personal-details.mjs (a copy of worker/personal-details.mjs)');
}
