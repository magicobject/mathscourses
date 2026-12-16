// Fills the {{TEACHING_TERMS}} and {{TEACHING_REFERENCES}} tokens in the two "how children learn" pages from
// src/site/teaching-research.mjs, so a term or a source is written once and the pages and the lesson plans share it.

import { referencesFor, termsFor } from '../src/site/teaching-research.mjs';

/** Page slug to the audience whose terms and sources it prints. */
export const TEACHING_RESEARCH_PAGES = {
  'parents-how-children-learn': 'parents',
  'teachers-improving-teaching': 'teachers',
};

export function renderTermList(audience) {
  const items = termsFor(audience)
    .map((entry) => `      <dt id="term-${entry.id}">${entry.term}</dt>\n      <dd>${entry.meaning}</dd>`)
    .join('\n');
  return `<dl class="research-terms">\n${items}\n    </dl>`;
}

export function renderReferenceList(audience) {
  const items = referencesFor(audience)
    .map((entry) => `      <li id="ref-${entry.id}">${entry.citation}</li>`)
    .join('\n');
  return `<ul class="research-sources">\n${items}\n    </ul>`;
}

export function fillTeachingResearchPage(html, audience) {
  const filled = html
    .replaceAll('{{TEACHING_TERMS}}', () => renderTermList(audience))
    .replaceAll('{{TEACHING_REFERENCES}}', () => renderReferenceList(audience));
  if (/\{\{TEACHING_/.test(filled)) throw new Error('teaching research page: an unfilled {{TEACHING_...}} token is left in the page source');
  return filled;
}
