// A quick check of the KS3 lesson plans being written, one unit at a time, without building the site:
//   node scripts/check-ks3-lessons.mjs y7-formulae y7-sequences
// It makes each plan and its slides in memory, so the build's own checks run (an overfull slide, a missed "I can"), then lists
// things to look at: route numbers already used on the unit page, words the site does not use, and plans likely to need a third side.
// A warning is a prompt to look, not proof of a fault. Nothing is written. Rules: docs/ks3-lesson-plans-plan.md.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOPICS as GCSE_TOPICS } from '../src/book/topics.mjs';
import { buildUnitGraph, loadGlossary, loadUnits } from '../src/book/ks3/load.mjs';
import { expandMethodPictures, withoutMethodPictures } from '../src/book/ks3/method-pictures.mjs';
import { figureRenderer } from './deck-figures.mjs';
import { ks3DeckQuestions, ks3LessonDeck } from './ks3-lesson-deck.mjs';
import { outlineUnit, planUnit } from './ks3-lessons-lib.mjs';
import { forSlides } from './lesson-deck.mjs';
import { writePptx } from './pptx-lib.mjs';

const root = join(import.meta.dirname, '..');
const loaded = await loadUnits();
const units = Array.isArray(loaded) ? loaded : loaded.units;
const graph = await buildUnitGraph(units);
const glossaryById = new Map((await loadGlossary()).map((t) => [t.id, t]));
const gcseTitles = new Map(GCSE_TOPICS.map((t) => [t.id, t.title]));
const render = figureRenderer(root);
// About the most hand-written text a plan has held on two sides of A4 (test/ks3-lessons.spec.ts is the real check).
const LONG_PLAN = 2000;

const numbersIn = (text) => (text.replace(/&minus;|−/g, '-').match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replaceAll(',', '')).sort().join(' ');
const plain = (html) => html.replace(/\{frac:(\d+)\/(\d+)\}/g, '$1/$2').replace(/<[^>]*>/g, ' ').replace(/&#?\w+;/g, ' ');
const textsOf = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsOf) : []);

let failed = false;
for (const id of process.argv.slice(2)) {
  const unit = units.find((u) => u.id === id);
  const warn = (i, message) => console.log(`  look: ${id}-${i + 1}: ${message}`);
  try {
    if (!unit?.lessons) throw new Error('no unit with a lessons.mjs by this name');
    const page = readFileSync(unit.pageFile, 'utf8');
    const plans = planUnit(unit, { read: outlineUnit(unit, withoutMethodPictures(page), glossaryById), graph, glossaryById, gcseTitles });
    const read = outlineUnit(unit, forSlides(expandMethodPictures(page, id)), glossaryById);
    const questions = ks3DeckQuestions(read.source);
    for (const plan of plans) writePptx(ks3LessonDeck({ ...plan, skills: plan.skills.map((s) => ({ ...s, section: read.skills[s.number - 1].section })) }, { read, questions, render }));
    const used = new Map();
    for (const [, tag, body] of page.matchAll(/<(p|li|strong|td)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
      const numbers = numbersIn(plain(body));
      if (tag && numbers.includes(' ')) used.set(numbers, plain(body).replace(/\s+/g, ' ').trim().slice(0, 90));
    }
    unit.lessons.forEach((lesson, i) => {
      for (const [route, items] of Object.entries(lesson.routes ?? {})) {
        for (const { q } of items) if (used.has(numbersIn(q))) warn(i, `${route} "${q.slice(0, 60)}" has the numbers of "${used.get(numbersIn(q))}"`);
      }
      const text = textsOf(lesson).join(' ');
      for (const word of text.match(/\b(bets?|tops?|bottoms?|gambl\w*|math|center|color|meters?|liters?|trapezoid)\b/gi) ?? []) warn(i, `says "${word}"`);
      if (text.length > LONG_PLAN) warn(i, `is long (${text.length} characters): check that it prints on two sides`);
    });
    console.log(`ok: ${id}, ${plans.length} lessons`);
  } catch (error) {
    failed = true;
    console.log(`STOPPED: ${id}: ${error.message}`);
  }
}
process.exitCode = failed ? 1 : 0;
