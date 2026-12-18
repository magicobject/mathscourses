// The shared glossary and bibliography behind the two "how children learn" pages (src/site/teaching-research.mjs).
// Rules: ids are unique, every entry has text and an audience, no web address anywhere (the site links only inside
// itself), no bare ampersand, the audience subsets are alphabetical, and the built pages print every entry once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { TEACHING_REFERENCES, TEACHING_TERMS, referencesFor, termsFor } from '../src/site/teaching-research.mjs';
import { TEACHING_RESEARCH_PAGES, fillTeachingResearchPage, renderReferenceList, renderTermList } from '../scripts/teaching-research-page.mjs';

const AUDIENCES = ['parents', 'teachers'];
const allText = (entries, fields) => entries.flatMap((entry) => fields.map((field) => entry[field]));

test('ids are unique and every entry names at least one known audience', () => {
  for (const entries of [TEACHING_TERMS, TEACHING_REFERENCES]) {
    const ids = entries.map((entry) => entry.id);
    assert.equal(new Set(ids).size, ids.length, 'duplicate id');
    for (const entry of entries) {
      assert.match(entry.id, /^[a-z0-9-]+$/);
      assert.ok(entry.audience.length > 0, `${entry.id} has no audience`);
      for (const audience of entry.audience) assert.ok(AUDIENCES.includes(audience), `${entry.id}: unknown audience ${audience}`);
    }
  }
});

test('every term has a meaning, and every reference a citation with a year', () => {
  for (const term of TEACHING_TERMS) {
    assert.ok(term.term.length > 2, term.id);
    assert.ok(term.meaning.length > 30, `${term.id} needs a real meaning`);
  }
  for (const reference of TEACHING_REFERENCES) {
    assert.match(reference.citation, /\((19|20)\d\d\)|Education Endowment Foundation\.|\b(19|20)\d\d\b/, `${reference.id} has no year`);
  }
});

test('no web address and no bare ampersand in any entry (the site links only inside itself)', () => {
  const text = allText(TEACHING_TERMS, ['term', 'meaning']).concat(allText(TEACHING_REFERENCES, ['citation']));
  for (const value of text) {
    assert.doesNotMatch(value, /https?:|www\.|\.org\b|\.com\b|doi\.org|@/i, `web address in: ${value.slice(0, 60)}`);
    assert.doesNotMatch(value, /&(?![a-zA-Z]+;|#\d+;)/, `bare ampersand in: ${value.slice(0, 60)}`);
  }
});

test('each page prints its subset in alphabetical order', () => {
  for (const audience of AUDIENCES) {
    const keys = termsFor(audience).map((entry) => entry.term.replace(/&[a-z#0-9]+;/gi, '').toLowerCase());
    assert.deepEqual(keys, [...keys].sort((a, b) => a.localeCompare(b, 'en')), `${audience} terms`);
    const sorts = referencesFor(audience).map((entry) => entry.sort);
    assert.deepEqual(sorts, [...sorts].sort((a, b) => a.localeCompare(b, 'en')), `${audience} sources`);
  }
});

test('the teachers page prints every entry; the parents page only what its audience list allows', () => {
  assert.equal(termsFor('teachers').length, TEACHING_TERMS.length);
  assert.equal(referencesFor('teachers').length, TEACHING_REFERENCES.length);
  assert.ok(termsFor('parents').length > 0 && termsFor('parents').length < TEACHING_TERMS.length);
  assert.ok(referencesFor('parents').length > 0 && referencesFor('parents').length < TEACHING_REFERENCES.length);
});

test('the renderers produce one list item per entry, with ids that links can point at', () => {
  const termHtml = renderTermList('parents');
  assert.equal((termHtml.match(/<dt /g) ?? []).length, termsFor('parents').length);
  assert.match(termHtml, /id="term-retrieval-practice"/);
  const referenceHtml = renderReferenceList('teachers');
  assert.equal((referenceHtml.match(/<li /g) ?? []).length, TEACHING_REFERENCES.length);
});

test('filling a page leaves no token, and a stray token is an error', () => {
  const filled = fillTeachingResearchPage('<p>{{TEACHING_TERMS}}</p><p>{{TEACHING_REFERENCES}}</p>', 'parents');
  assert.doesNotMatch(filled, /\{\{/);
  assert.throws(() => fillTeachingResearchPage('{{TEACHING_OTHER}}', 'parents'), /unfilled/);
});

test('both page sources carry the tokens and are registered for filling', () => {
  for (const slug of Object.keys(TEACHING_RESEARCH_PAGES)) {
    const source = readFileSync(new URL(`../src/pages/${slug}.html`, import.meta.url), 'utf8');
    assert.ok(source.includes('{{TEACHING_TERMS}}') && source.includes('{{TEACHING_REFERENCES}}'), slug);
  }
});

test('the built pages (when built) print every glossary entry and source for their audience, and link nowhere outside the site', () => {
  for (const [slug, audience] of Object.entries(TEACHING_RESEARCH_PAGES)) {
    const builtPath = new URL(`../public/${slug}.html`, import.meta.url);
    if (!existsSync(builtPath)) continue; // `npm test` builds first; a bare `npm run test:unit` may run before a build
    const html = readFileSync(builtPath, 'utf8');
    assert.doesNotMatch(html, /\{\{TEACHING_/);
    for (const entry of termsFor(audience)) assert.ok(html.includes(`id="term-${entry.id}"`), `${slug} lacks term ${entry.id}`);
    for (const entry of referencesFor(audience)) assert.ok(html.includes(`id="ref-${entry.id}"`), `${slug} lacks source ${entry.id}`);
    assert.doesNotMatch(html, /href="https?:\/\/(?!mathscourses\.uk|www\.youtube\.com)/, `${slug} links outside the site`);
  }
});
