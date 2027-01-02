// Pure helpers for the KS3 teacher lesson plans (public/courses/ks3/lessons/). No file I/O here, so
// test-unit/ks3-lessons.test.mjs can exercise them directly. Plan: docs/ks3-lesson-plans-plan.md.
//
// A plan is generated from the unit's own page (key ideas, worked examples, questions, clues, wrong-answer replies) and
// one small hand-written file, src/book/ks3/units/<id>/lessons.mjs: the question that opens the lesson, something to do
// together, and three routes of questions (Build it, Use it, Stretch it). Two kinds of lesson:
//   skills: [1, 2]   teaches those numbered sections of the unit page, with the "Check" set that follows each
//   skills: 'mixed'  the unit's closing lesson: Always, sometimes or never?, Spot the mistake, Flip it, Challenge, Push it!

import { escapeAttr, plainText } from './book-lib.mjs';
import { outlineTopicPage, pickMisconceptions, rangesOf, shortStem } from './lessons-lib.mjs';
import { forTheBoard } from './lesson-deck.mjs';
import { SITE_HOST } from '../site.config.mjs';

/** Minutes of a 60-minute lesson. Half the main lesson or more is students working, not watching. */
export const KS3_MINUTES = Object.freeze({ starter: 10, main: 40, plenary: 10, routes: 15 });
/** The three routes, easiest start first. Every student may start on any of them and move on. */
export const ROUTES = Object.freeze([
  Object.freeze({ id: 'build', name: 'Build it', who: 'the first steps are done for you' }),
  Object.freeze({ id: 'use', name: 'Use it', who: 'on your own, with no clues' }),
  Object.freeze({ id: 'stretch', name: 'Stretch it', who: 'think harder, and say why' }),
]);
const MOST_SKILLS = 2;
const BOOK_HREF = '..';
const esc = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
/** "question 30", "questions 4 and 8", "questions 12-14": a set of questions as a sentence says it. */
export const questionsSaid = (numbers) => `question${numbers.length === 1 ? '' : 's'} ${rangesOf(numbers).split(',').join(', ').replace(/, ([^,]*)$/, ' and $1')}`;
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

// ---------- reading a unit page ----------

/** Page source with its layout shorthand written out as plain reading: no-break spans opened, glossary words named, and "7" before 5/6 kept apart. */
export const ks3Source = (html, glossaryById = new Map()) => html
  .replace(/\{term:([a-z0-9-]+)\}/g, (_, id) => `{term:${id}|${glossaryById.get(id)?.term ?? id.replaceAll('-', ' ')}}`)
  .replace(/(\d)(?=\{frac:)/g, '$1 ')
  .replace(/\{nb:([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, '$1');

/** A question as it reads on a board, where "the number line above" is not above and the page's little tags are only words. */
export const withoutThePage = (text) => text
  .replace(/^(?:Problem|Challenge)\s+(?=[A-Z])/, '')
  .replace(/^(Non-calculator|Calculator)\s+(?=[A-Z])/, '$1: ')
  .replace(/\bUse the number line above\./g, 'Picture a number line.')
  .replace(/\bOn the number line above, the marker\b/g, 'On a number line, a marker')
  .replace(/\bOn the plotter above, trace\b/g, 'On a graph, trace')
  .replace(/\bThe tiles above show (?=[^.]*\d)/g, 'Tiles show ');

/** Still about something only the page shows, so it is no use on a slide. */
export const needsThePage = (text) => /\b(?:tiles|plotter|number line|picture|diagram|table|graph) above\b/.test(withoutThePage(text));

/** The clue ladder of each question, by number. */
export function cluesOf(source) {
  const questions = source.split(/(?=<div class="q")/).filter((part) => part.startsWith('<div class="q"'));
  return new Map(questions.map((part, i) => {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(part)?.[1] ?? '';
    return [i + 1, [...ladder.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plainText(m[1]))];
  }));
}

/** What a teaching section says first: every line of its key box, else its opening paragraph. */
export function keyLinesOf(section) {
  const box = /<div class="key"[^>]*>([\s\S]*?)<\/div>/.exec(section.html)?.[1];
  const lines = [...(box ?? '').matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => plainText(m[2])).filter(Boolean);
  if (lines.length) return lines;
  return [plainText(/<p(?![^>]*class="(?:muted|intro)")[^>]*>([\s\S]*?)<\/p>/.exec(section.html)?.[1] ?? '')].filter(Boolean);
}

/** The earlier lessons a section sends a student back to ("Not sure? Go back to ..."), with addresses from the lessons folder. */
export const backLinksOf = (section) => [...(/<p class="muted">Not sure\?([\s\S]*?)<\/p>/.exec(section.html)?.[1] ?? '').matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)]
  .map((m) => ({ href: `${BOOK_HREF}/${m[1]}`, title: plainText(m[2]) }));

const numbersIn = (section) => section.questions.map((q) => q.n);

/** A unit page as its skills (a teaching section with the check set after it) and its closing sections. */
export function outlineUnit(unit, raw, glossaryById) {
  const source = ks3Source(raw, glossaryById);
  const ican = /<ul class="ican"[^>]*>([\s\S]*?)<\/ul>/.exec(source)?.[1] ?? '';
  // "By the end, students can ...": the page's "I can" list, no longer said by the student.
  const checklist = [...ican.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plainText(m[1]).replace(/\bI\b/g, 'you').replace(/\bmy\b/g, 'your'));
  const outline = { ...outlineTopicPage(source), checklist };
  const where = `ks3 lessons: ${unit.id}`;
  const skills = [];
  outline.sections.forEach((section, i) => {
    const number = Number(/^(\d+)\./.exec(section.title)?.[1]);
    if (!number) return;
    const check = outline.sections[i + 1];
    if (number !== skills.length + 1 || !/^check/i.test(check?.title ?? '')) throw new Error(`${where}: section "${section.title}" has no check set straight after it`);
    skills.push({ number, title: section.title.replace(/^\d+\.\s*/, ''), section, check, hasTool: /data-manip="/.test(section.html) });
  });
  const closing = (pattern) => outline.sections.find((s) => pattern.test(s.title)) ?? null;
  return {
    source,
    outline,
    skills,
    clues: cluesOf(source),
    warmUp: closing(/^warm-up/i),
    vote: closing(/^always, sometimes or never/i),
    spot: closing(/^spot the mistake/i),
    flip: closing(/^flip it/i),
    more: closing(/more practice/i),
    challenge: closing(/^challenge/i),
    push: closing(/^push it/i),
  };
}

/** The glossary words a piece of the page links, in the order it uses them. */
export const termsIn = (html) => [...new Set([...html.matchAll(/\{term:([a-z0-9-]+)/g)].map((m) => m[1]))];

// ---------- checking the hand-written file ----------

const isText = (value) => typeof value === 'string' && value.trim().length > 0;

/** Check one hand-written lesson; throw on the first fault, naming the unit, the lesson and the field. */
export function checkKs3Lesson(unitId, number, lesson, read) {
  const fail = (why) => { throw new Error(`ks3 lessons: ${unitId} lesson ${number} ${why}`); };
  for (const field of ['title', 'notes']) if (!isText(lesson[field])) fail(`needs ${field}`);
  const { hook, can } = lesson;
  if (!isText(hook?.ask) || !isText(hook?.payoff)) fail('needs a hook with something to ask and a payoff');
  if (!Array.isArray(hook.options) || hook.options.length < 2 || hook.options.length > 4 || !hook.options.every(isText)) fail('needs 2 to 4 options to choose from in its hook');
  if (!Array.isArray(can) || !can.length || can.some((i) => !read.outline.checklist[i - 1])) fail(`needs "can": some of the ${read.outline.checklist.length} "I can" statements on the page`);
  // A question for everyone that follows on from one of the page's: only after one the whole class has just answered.
  const askedOfAll = lesson.skills === 'mixed' ? read.vote?.questions.map((q) => q.n) ?? [] : (lesson.skills ?? []).flatMap((s) => read.skills[s - 1]?.check.questions.map((q) => q.n) ?? []);
  for (const aside of lesson.asides ?? []) {
    if (!isText(aside.title) || !isText(aside.q) || !isText(aside.a)) fail('has an aside without a title, a question or an answer');
    if (!askedOfAll.includes(aside.after)) fail(`has an aside after question ${aside.after}, which the whole class is not asked in that lesson`);
  }
  if (lesson.skills === 'mixed') {
    if (!isText(lesson.deeper?.q) || !isText(lesson.deeper?.a)) fail('needs something deeper, with what to look for');
    return;
  }
  if (!Array.isArray(lesson.skills) || !lesson.skills.length || lesson.skills.length > MOST_SKILLS) fail(`teaches 1 to ${MOST_SKILLS} skills`);
  for (const skill of lesson.skills) if (!read.skills[skill - 1]) fail(`teaches skill ${skill}, which the page does not have`);
  if (!isText(lesson.activity?.title) || !isText(lesson.activity?.listen) || !(lesson.activity?.steps?.length >= 2)) fail('needs an activity with a title, two or more steps and what to listen for');
  for (const route of ROUTES) {
    const tasks = lesson.routes?.[route.id];
    if (!Array.isArray(tasks) || tasks.length < 2 || !tasks.every((t) => isText(t.q) && isText(t.a))) fail(`needs two or more tasks, each with an answer, in "${route.name}"`);
  }
}

/** Every skill once and in order, then one mixed lesson; every "I can" somewhere. Anything left out stops the build. */
export function checkKs3Coverage(unitId, lessons, read) {
  const fail = (why) => { throw new Error(`ks3 lessons: ${unitId} ${why}`); };
  const taught = lessons.flatMap((l) => (l.skills === 'mixed' ? [] : l.skills));
  if (taught.join() !== read.skills.map((s) => s.number).join()) fail(`must teach its ${read.skills.length} skills once each, in order`);
  if (lessons.findIndex((l) => l.skills === 'mixed') !== lessons.length - 1) fail('must end with its one mixed lesson');
  const can = new Set(lessons.flatMap((l) => l.can));
  const missed = read.outline.checklist.findIndex((_, i) => !can.has(i + 1));
  if (missed >= 0) fail(`has no lesson for "I can" statement ${missed + 1}`);
}

// ---------- building a plan ----------

/** The one question that decides who starts where: the last skill's, multiple choice if there is one, never an exit question. */
function pickRoutingQuestion(skills, held) {
  const open = (skill) => skill.check.questions.filter((q) => !held.has(q.n) && q.responses.length >= 2);
  const fromLast = [...skills].reverse().map(open).find((list) => list.length) ?? [];
  const q = fromLast.at(-1);
  return q ? { n: q.n, stem: withoutThePage(shortStem(forTheBoard(q.stem))), responses: q.responses.slice(0, 3) } : null;
}

/** An exit question must stand on its own: not one that leans on the page's number line. */
const standsAlone = (q) => !/\babove\b/.test(q.stem);

/**
 * The plans of one unit, or [] when it has no lessons.mjs yet.
 * @param {object} unit as loadUnits gives it, with `lessons`
 * @param {{ read: object, graph: Map<string, any>, glossaryById: Map<string, any>, gcseTitles: Map<string, string> }} context
 */
export function planUnit(unit, { read, graph, glossaryById, gcseTitles }) {
  const lessons = unit.lessons ?? [];
  if (!lessons.length) return [];
  lessons.forEach((lesson, i) => checkKs3Lesson(unit.id, i + 1, lesson, read));
  checkKs3Coverage(unit.id, lessons, read);
  const node = graph.get(unit.id);
  const pageHref = `${BOOK_HREF}/${unit.id}.html`;
  const set = (numbers) => `${pageHref}?q=${rangesOf(numbers)}`;
  const at = (section) => `${pageHref}#${section.id}`;
  const key = `${BOOK_HREF}/key/y${unit.year}.html#${unit.id}`;
  const slug = (n) => `${unit.id}-${n}`;
  const exitOf = (skill) => [...skill.check.questions].reverse().find(standsAlone).n;
  const later = (n) => (lessons[n] ? { title: lessons[n].title, href: `${slug(n + 1)}.html`, can: lessons[n].can.map((i) => read.outline.checklist[i - 1]), skills: lessons[n].skills === 'mixed' ? [] : lessons[n].skills.map((s) => read.skills[s - 1]) } : null);
  // Where the unit leads: the KS3 units that stand on it, and the GCSE topics its "I want to know more" panel names.
  const onward = [
    ...node.unlocks.filter((id) => graph.get(id)?.status === 'live').slice(0, 4).map((id) => ({ title: graph.get(id).title, href: `${BOOK_HREF}/${id}.html`, path: `ks3/${id}.html`, why: plainText(ks3Source(unit.more?.next?.[id] ?? '', glossaryById)) })),
    ...(unit.more?.gcse ?? []).filter((g) => gcseTitles.has(g.id)).slice(0, 2).map((g) => ({ title: `${gcseTitles.get(g.id)} (GCSE)`, href: `../../gcse/${g.id}.html`, path: `gcse/${g.id}.html`, why: plainText(ks3Source(g.why ?? '', glossaryById)) })),
  ];

  return lessons.map((lesson, i) => {
    const number = i + 1;
    const isMixed = lesson.skills === 'mixed';
    const skills = isMixed ? [] : lesson.skills.map((s) => read.skills[s - 1]);
    const exit = skills.map(exitOf);
    const held = new Set(exit);
    const sections = isMixed ? [read.vote, read.spot, read.flip, read.more, read.challenge, read.push].filter(Boolean) : skills.flatMap((s) => [s.section, s.check]);
    const questions = sections.flatMap(numbersIn).sort((a, b) => a - b);
    // On whiteboards: the check set without the exit question and the one that decides who starts where.
    const hinge = isMixed ? null : pickRoutingQuestion(skills, held);
    const inClassOf = (skill) => {
      const inClass = numbersIn(skill.check).filter((n) => !held.has(n) && n !== hinge?.n);
      return { inClass, inClassHref: set(inClass) };
    };
    const before = lessons[i - 1];
    // Last lesson from memory: the first question of each skill it taught.
    const recall = before ? before.skills.map((s) => read.skills[s - 1].check.questions.find((q) => !needsThePage(q.stem)).n) : [];
    const skillMinutes = skills.length === 1 ? 15 : 10;
    const words = termsIn(isMixed ? '' : skills.map((s) => s.section.html).join('')).map((id) => glossaryById.get(id)).filter(Boolean).slice(0, 4);
    return {
      unitId: unit.id,
      unitTitle: unit.title,
      year: unit.year,
      strandName: unit.strandName,
      number,
      count: lessons.length,
      slug: slug(number),
      title: lesson.title,
      isMixed,
      hook: lesson.hook,
      activity: lesson.activity ?? null,
      routes: lesson.routes ?? null,
      asides: lesson.asides ?? [],
      deeper: lesson.deeper ?? null,
      notes: lesson.notes,
      can: lesson.can.map((c) => read.outline.checklist[c - 1]),
      words: words.map((g) => ({ id: g.id, term: plainText(g.term), def: plainText(ks3Source(g.def, glossaryById)) })),
      skills: skills.map((s) => ({ ...s, minutes: skillMinutes, keyLines: keyLinesOf(s.section), back: backLinksOf(s.section), href: at(s.section), exit: exitOf(s), questions: numbersIn(s.check), ...inClassOf(s) })),
      activityMinutes: KS3_MINUTES.main - KS3_MINUTES.routes - skillMinutes * skills.length,
      hinge,
      exit,
      exitStems: exit.map((n) => ({ n, stem: withoutThePage(shortStem(forTheBoard(read.outline.sections.flatMap((s) => s.questions).find((q) => q.n === n).stem))) })),
      questions,
      questionSpec: rangesOf(questions),
      questionsHref: set(questions),
      // The replies to a vote are hints, not slips.
      misconceptions: pickMisconceptions(sections.filter((s) => s !== read.vote), questions).slice(0, 4).map((m) => ({ ...m, stem: withoutThePage(forTheBoard(m.stem)), href: set([m.n]), keyHref: `${BOOK_HREF}/key/y${unit.year}.html#${unit.id}-q${m.n}` })),
      warmUp: number === 1 && read.warmUp ? { numbers: numbersIn(read.warmUp), href: set(numbersIn(read.warmUp)) } : null,
      previous: before ? { title: before.title, href: `${slug(number - 1)}.html`, recall, recallHref: set(recall) } : null,
      next: later(number),
      needs: node.needs.map((id) => graph.get(id)).filter((n) => n?.status === 'live').map((n) => ({ title: n.title, href: n.href ? `${BOOK_HREF}/${n.href}` : `${BOOK_HREF}/${n.id}.html`, isKs2: Boolean(n.href) })),
      onward,
      mixed: isMixed ? Object.fromEntries(['vote', 'spot', 'flip', 'more', 'challenge', 'push'].filter((k) => read[k]).map((k) => [k, { title: read[k].title, numbers: numbersIn(read[k]), href: at(read[k]) }])) : null,
      explain: read.outline.explain && { prompt: read.outline.explain.prompt, points: read.outline.explain.points.filter((p) => isMixed || skills.some((s) => s.section.id === p.back)).map((p) => p.text) },
      pageHref,
      pagePath: `ks3/${unit.id}.html`,
      pushHref: read.push ? at(read.push) : null,
      keyHref: key,
      checklistHref: at(read.outline.sections.find((s) => /^i can/i.test(s.title))),
    };
  });
}

// ---------- the pages ----------

const list = (items, className = '') => `<ul${className ? ` class="${className}"` : ''}>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
/** A title as the end of a sentence: no full stop after "?" or "!". */
export const ended = (title) => (/[?!.]$/.test(title) ? title : `${title}.`);
/** The full stop to put after a linked title, if it needs one. */
const stopAfter = (title) => ended(title).slice(title.length);
const link = (href, text) => `<a href="${escapeAttr(href)}">${esc(text)}</a>`;
const clock = (from, to) => [from, to].map((m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`).join(' to ');
/** "8^2" as a raised 2, in the hand-written text and in text read from the page. */
export const raised = (text) => esc(text).replace(/\^(\([^()]*\)|[\u2212-]?\w+)/g, (_, power) => `<sup>${power.replace(/^\((.*)\)$/, '$1')}</sup>`);

const routeCards = (plan) => `<div class="lesson-facts ks3-routes">${ROUTES.map((route) => `<div class="lesson-fact"><h4>${route.name}</h4><p class="ks3-route-who">${route.who}</p><ol>${plan.routes[route.id].map((t) => `<li>${raised(t.q)} <b class="ks3-route-answer">${raised(t.a)}</b></li>`).join('')}</ol></div>`).join('')}</div>`;

const asidesAfter = (plan, numbers) => plan.asides.filter((a) => numbers.includes(a.after)).map((a) => `<p class="ks3-aside"><b>After question ${a.after}, ask everyone:</b> ${raised(a.q)} ${raised(a.a)}</p>`).join('');

function renderSkillsMain(plan) {
  const sequence = plan.skills.map((s) => `<li>${link(s.href, s.title)}, <span class="lesson-minutes">${s.minutes} min</span>. Teach it, work the example, let the class finish the next one, then whiteboards: ${link(s.inClassHref, questionsSaid(s.inClass))}.${s.hasTool ? ' There is a hands-on tool on the page for this part: put it on the board.' : ''}${s.back.length ? ` <span class="ks3-back">Shaky? Go back to ${s.back.map((b) => link(b.href, b.title)).join(' or ')}.</span>` : ''}<p class="lesson-key"><b>Key idea:</b> ${raised(s.keyLines[0])}</p>${asidesAfter(plan, s.questions)}</li>`);
  const hinge = plan.hinge ? `<h3>Who starts where</h3>
    <p>Everyone answers ${link(`${plan.pageHref}?q=${plan.hinge.n}`, `question ${plan.hinge.n}`)} on a whiteboard: ${raised(plan.hinge.stem)} Right first time: start at Use it or Stretch it. A slip: start at Build it.</p>
    ${list(plan.hinge.responses.map((r) => `<b>${raised(r.answer.replace(/\.$/, ''))}:</b> ${raised(r.reply)}`), 'lesson-hinge')}` : '';
  return `<h3>Teaching sequence</h3>
    <ol class="lesson-sequence">${sequence.join('')}</ol>
    <h3>Do it together: ${raised(plan.activity.title)} (${plan.activityMinutes} min)</h3>
    <ol class="ks3-activity">${plan.activity.steps.map((s) => `<li>${raised(s)}</li>`).join('')}</ol>
    <p><b>Listen for:</b> ${raised(plan.activity.listen)}${plan.activityMinutes < 10 ? ' If it is going well, take five minutes from the routes.' : ''}</p>
    ${hinge}
    <h3>Three routes (${KS3_MINUTES.routes} min)</h3>
    <p>All three are on one slide, so nobody waits. Students choose a start, mark their own work from the next slide, then move on a route. Answers are in bold.</p>
    ${routeCards(plan)}`;
}

function renderMixedMain(plan) {
  const { vote, spot, flip, more, challenge, push } = plan.mixed;
  const part = (section) => `${link(section.href, section.title)} (${link(`${plan.pageHref}?q=${rangesOf(section.numbers)}`, questionsSaid(section.numbers))})`;
  return `<h3>Vote with your feet (10 min)</h3>
    <p>Name three corners of the room Always, Sometimes and Never. Read each statement of ${part(vote)}. Students walk to a corner, then each corner argues its case with an example. Anyone may change corner.</p>
    ${asidesAfter(plan, vote.numbers)}
    <h3>Three routes (30 min)</h3>
    <p>Students choose a start and move on when they are ready. Pairs work well: one explains, the other writes.</p>
    <ul>
      <li><b>Build it.</b> ${part(spot)}. The working is there already: find where it goes wrong and say how to put it right.</li>
      <li><b>Use it.</b> ${part(flip)}. The answer is given: find the question.${more ? ` Then ${link(more.href, 'More practice')}, ${questionsSaid(more.numbers)}.` : ''}</li>
      <li><b>Stretch it.</b> ${part(challenge)}${push ? `, then ${part(push)}` : ''}.</li>
    </ul>
    <h3>Deeper still</h3>
    <p>For anyone who finishes Stretch it: ${raised(plan.deeper.q)}</p>
    <p><b>Look for:</b> ${raised(plan.deeper.a)}</p>`;
}

/** The printable plan of one lesson. */
export function renderKs3LessonPage(plan) {
  const { starter, main, plenary } = KS3_MINUTES;
  const resources = [
    `${link(plan.pageHref, 'The unit page')} on the board or on students' own devices`,
    `${link(plan.questionsHref, `Questions ${plan.questionSpec}`)} as a worksheet: open it, then use &ldquo;Print worksheet (questions only)&rdquo;`,
    link(plan.keyHref, 'The answer key'),
    'Mini whiteboards and pens',
    ...(plan.activity?.kit ? [raised(plan.activity.kit)] : []),
  ];
  const look = plan.previous
    ? `<p><b>Last lesson:</b> ${link(plan.previous.href, plan.previous.title)}${stopAfter(plan.previous.title)} Without notes, students try ${link(plan.previous.recallHref, questionsSaid(plan.previous.recall))} again.</p>`
    : plan.warmUp ? `<p><b>Warm-up:</b> students try ${link(plan.warmUp.href, questionsSaid(plan.warmUp.numbers))} before any teaching. They check the earlier work this unit stands on.</p>` : '';
  const exit = plan.isMixed
    ? `<p>Students tick the <a href="${plan.checklistHref}">&ldquo;I can&rdquo; list</a> and show you one example of each.</p>${list(plan.can.map(raised), 'lesson-checks')}`
    : `<p>On paper, alone, handed in at the door:</p>${list(plan.exitStems.map((e) => `${link(`${plan.pageHref}?q=${e.n}`, `Question ${e.n}`)}: ${raised(e.stem)}`), 'lesson-checks')}`;
  const explain = plan.explain?.points.length
    ? `<p><b>Explain it to your partner:</b> ${raised(plan.explain.prompt)} Listen for: ${plan.explain.points.map((p) => raised(p.replace(/\.$/, ''))).join('; ')}.</p>` : '';
  const nextLesson = plan.next ? `<p><b>Next lesson:</b> ${link(plan.next.href, plan.next.title)}${stopAfter(plan.next.title)}</p>` : '<p>This is the last lesson of the unit.</p>';
  const ahead = [
    ...(plan.next?.skills ?? []).map((s) => `${link(`${plan.pageHref}#${s.section.id}`, s.title)}: the next lesson's work, to read and try now`),
    ...(!plan.isMixed && plan.pushHref ? [`${link(plan.pushHref, 'Push it!')}: the hardest questions of the unit`] : []),
    ...plan.onward.map((o) => `${link(o.href, o.title)}${o.why ? `: ${raised(o.why)}` : ''}`),
  ];
  const pagerLinks = [
    plan.previous ? `<a href="${plan.previous.href}"><span aria-hidden="true">&larr;</span> Previous lesson: ${esc(plan.previous.title)}</a>` : '',
    plan.next ? `<a href="${plan.next.href}">Next lesson: ${esc(plan.next.title)} <span aria-hidden="true">&rarr;</span></a>` : '',
  ].filter(Boolean);
  const links = new Map([
    [plan.pageHref, `${plan.unitTitle}: the unit page`],
    ...plan.skills.map((s) => [s.href, s.title]),
    ...Object.values(plan.mixed ?? {}).map((s) => [s.href, s.title]),
    [plan.questionsHref, `Questions ${plan.questionSpec} only (a worksheet to print or set)`],
    [plan.keyHref, `Year ${plan.year} answer key: ${plan.unitTitle}`],
    ...plan.words.map((w) => [`${BOOK_HREF}/glossary.html#${w.id}`, `Glossary: ${w.term}`]),
    ...plan.needs.map((n) => [n.href, `Earlier: ${n.title}${n.isKs2 ? ' (KS2)' : ''}`]),
    ...plan.onward.map((o) => [o.href, `Later: ${o.title}`]),
    [`${BOOK_HREF}/scheme.html`, 'Scheme of work'],
    ['index.html', 'All the KS3 lesson plans'],
  ]);
  return `<main class="book ks3 ks3-y${plan.year} ks3-adult-page lesson-plan" data-book-page="lesson" data-audio="off">
<section class="lesson-head">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">KS3 Maths</a> <span aria-hidden="true">/</span> <a href="../teachers.html">For teachers</a> <span aria-hidden="true">/</span> <a href="index.html">Lesson plans</a> <span aria-hidden="true">/</span> <span>${esc(plan.unitTitle)}, lesson ${plan.number}</span></nav>
    <span class="eyebrow">Teacher lesson plan &middot; Year ${plan.year} &middot; ${esc(plan.strandName)}</span>
    <h1>${esc(plan.unitTitle)}: ${esc(plan.title)}</h1>
    <p class="lead">Lesson ${plan.number} of ${plan.count}. About ${starter + main + plenary} minutes: ${starter} to start, ${main} for the main lesson, ${plenary} to finish.</p>
    <p class="lesson-address">Unit page: ${SITE_HOST}/courses/${plan.pagePath} &middot; Answer key: ${SITE_HOST}/courses/ks3/key/y${plan.year}.html</p>
    ${pagerLinks.length ? `<nav class="lesson-pager" aria-label="Other lessons on this unit">${pagerLinks.join(' ')}</nav>` : ''}
    <p class="hero-actions"><a class="btn btn-navy" href="${plan.pageHref}">Open the unit page</a> <a class="btn btn-ghost" href="${plan.slug}.pptx" download>Slides (PowerPoint)</a> <a class="btn btn-ghost" href="index.html">All lesson plans</a></p>
  </div>
</section>

<section class="lesson-summary" aria-labelledby="lesson-glance">
  <div class="wrap">
    <h2 id="lesson-glance">At a glance</h2>
    <div class="lesson-facts">
      <div class="lesson-fact"><h3>Objectives</h3><p>By the end, students can:</p>${list(plan.can.map(raised))}</div>
      <div class="lesson-fact"><h3>Prior knowledge</h3>${plan.needs.length ? list(plan.needs.map((n) => `${link(n.href, n.title)}${n.isKs2 ? ' (KS2)' : ''}`)) : '<p>Nothing beyond primary school maths.</p>'}</div>
      <div class="lesson-fact"><h3>Resources</h3>${list(resources)}</div>
      ${plan.words.length ? `<div class="lesson-fact lesson-fact-wide"><h3>Key words</h3>${list(plan.words.map((w) => `<b>${link(`${BOOK_HREF}/glossary.html#${w.id}`, w.term)}</b>: ${raised(w.def)}`))}</div>` : ''}
    </div>
  </div>
</section>

<section class="lesson-part lesson-starter" aria-labelledby="lesson-starter">
  <div class="wrap">
    <h2 id="lesson-starter">Starter: make your call (${clock(0, starter)})</h2>
    <h3>The question</h3>
    <p class="lesson-hook">${raised(plan.hook.ask)} <b>${plan.hook.options.map(raised).join(' / ')}</b></p>
    <p>Everyone commits to an answer before anything is explained. Do not settle it yet: that comes at the end of the lesson.</p>
    ${look}
  </div>
</section>

<section class="lesson-part lesson-main" aria-labelledby="lesson-main">
  <div class="wrap">
    <h2 id="lesson-main">Main lesson (${clock(starter, starter + main)})</h2>
    ${plan.isMixed ? renderMixedMain(plan) : renderSkillsMain(plan)}
    <h3>Teacher notes</h3>
    <div class="key"><p>${raised(plan.notes)}</p></div>
    <h3>Watch for these slips</h3>
    ${list(plan.misconceptions.map((m) => `<b><a href="${m.href}">Question ${m.n}</a>:</b> <span class="lesson-stem">${raised(m.stem)}</span> <b>Slip:</b> ${raised(m.text)} <a href="${m.keyHref}" aria-label="Question ${m.n} answer">(answer)</a>`), 'lesson-slips')}
  </div>
</section>

<section class="lesson-part lesson-plenary" aria-labelledby="lesson-plenary">
  <div class="wrap">
    <h2 id="lesson-plenary">Plenary: settle it (${clock(starter + main, starter + main + plenary)})</h2>
    <h3>Exit ticket</h3>
    ${exit}
    <h3>Settle it</h3>
    <p><b>Show the question again:</b> ${raised(plan.hook.ask)}</p>
    <p>${raised(plan.hook.payoff)}${plan.hook.see ? ` A Big Ideas page to go with it: ${link(`../../../${plan.hook.see.path}`, plan.hook.see.title)}${stopAfter(plan.hook.see.title)}` : ''}</p>
    ${explain}
    <h3>Going on ahead</h3>
    ${nextLesson}
    <p>For students who are ready now:</p>
    ${list(ahead, 'ks3-ahead')}
  </div>
</section>

<section class="lesson-links" aria-labelledby="lesson-links">
  <div class="wrap">
    <h2 id="lesson-links">Links into the course</h2>
    ${list([...links].map(([href, text]) => link(href, text)))}
  </div>
</section>
</main>`;
}

/** The index: every unit that has plans, by year. */
export function renderKs3LessonIndex(plans, { unitCount }) {
  const units = new Map();
  for (const plan of plans) units.set(plan.unitId, [...(units.get(plan.unitId) ?? []), plan]);
  const years = [...new Set(plans.map((p) => p.year))].sort();
  const groups = years.map((year) => `<h2 id="year-${year}">Year ${year}</h2>
    ${[...units.values()].filter(([p]) => p.year === year).map((unitPlans) => `<h3 id="${unitPlans[0].unitId}">${esc(unitPlans[0].unitTitle)}</h3>
    <p>${link(unitPlans[0].pageHref, 'The unit page')} &middot; ${link(unitPlans[0].keyHref, 'Answer key')}</p>
    <ol class="lesson-list">${unitPlans.map((p) => `<li><a href="${p.slug}.html">${esc(p.title)}</a> <span class="muted">(questions ${p.questionSpec})</span> &middot; <a href="${p.slug}.pptx" download aria-label="Slides for ${esc(p.title)}">Slides</a></li>`).join('')}</ol>`).join('\n    ')}`);
  return `<main class="book ks3 ks3-adult-page lesson-plan" data-book-page="lesson" data-audio="off">
<section class="lesson-head">
  <div class="wrap narrow">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">KS3 Maths</a> <span aria-hidden="true">/</span> <a href="../teachers.html">For teachers</a> <span aria-hidden="true">/</span> <span>Lesson plans</span></nav>
    <span class="eyebrow">For teachers</span>
    <h1>KS3 lesson plans</h1>
    <p class="lead">A ready-to-teach plan and a set of PowerPoint slides for each lesson. Every lesson opens with a question to argue about, has something to do together, and sets three routes of questions, so students who need support get the first steps and students who are ready go further.</p>
    <p>There are ${count(plans.length, 'lesson')} so far, for ${units.size} of the ${unitCount} units. More are added as they are written and checked. Each plan prints on two sides of A4.</p>
  </div>
</section>
<section>
  <div class="wrap narrow">
    ${groups.join('\n    ')}
  </div>
</section>
</main>`;
}
