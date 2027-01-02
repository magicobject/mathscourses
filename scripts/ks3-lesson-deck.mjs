// The slides for one KS3 lesson plan (public/courses/ks3/lessons/<unit>-<n>.pptx), from the plan and the unit page it was
// made from. The look and the rules are docs/slide-standards.md; what is particular to KS3 is in its "KS3 lessons" section.

import { deckQuestions, examplesOf, forTheBoard, questionBody, answerLines } from './lesson-deck.mjs';
import { KS3_MINUTES, ROUTES, ended, needsThePage, questionsSaid, withoutThePage } from './ks3-lessons-lib.mjs';
import { SITE_HOST } from '../site.config.mjs';
import { COLOURS } from './pptx-lib.mjs';

const ROUTE_COLOURS = Object.freeze({ build: COLOURS.navyMid, use: COLOURS.routeGreen, stretch: COLOURS.routePurple });
const LETTERS = 'ABCD';
// Two questions of each set for the whole class; the rest share a slide for whoever needs more.
const SHOW_ME_PER_SKILL = 2;
const MOST_PER_SLIDE = 4;
const SVG = /<svg\b[\s\S]*?<\/svg>/;
const course = (path) => `https://${SITE_HOST}/courses/${path}`;
const para = (text, extra = {}) => ({ text, ...extra });
// A short calculation stays on one line ("53 \u00d7 38", never "53 \u00d7" and then "38"); a long one may break.
const LONGEST_UNBROKEN = 18;
const CALCULATION = /\d[\d.,/]*(?: [+\u2212\u00d7\u00f7] \(?\u2212?\d[\d.,/]*\)?)+/g;
// A mixed number too: "1 3/4" is one number.
const MIXED_NUMBER = /(?<![\d/.,])(\d+) (?=\d+\/\d)/g;
export const keptTogether = (text) => text.replace(MIXED_NUMBER, '$1\u00a0').replace(CALCULATION, (sum) => (sum.length > LONGEST_UNBROKEN ? sum : sum.replaceAll(' ', '\u00a0')));
const asked = (numbers) => questionsSaid(numbers).replace(/^q/, 'Q');
const bullets = (lines) => lines.map((text) => para(text, { bullet: true }));

/** The questions of a unit page, by number, worded for a board. */
export const ks3DeckQuestions = (source) => new Map([...deckQuestions(source)].map(([n, q]) => [n, { ...q, text: withoutThePage(q.text) }]));

/**
 * @param {object} plan an entry of planUnit
 * @param {{ read: object, questions: Map<number, any>, render: (svg: string) => object }} context
 * @returns {{ title: string, slides: object[] }}
 */
export function ks3LessonDeck(plan, { read, questions, render }) {
  const slides = [];
  let stage = '';
  const add = (title, body, extra = {}) => slides.push({ title, body: body.map((p) => (p.link ? p : { ...p, text: keptTogether(p.text) })), stage, room: 'big', ...extra });
  const picture = (svg) => (svg ? { image: render(svg) } : {});
  const clueNotes = (n) => read.clues.get(n).map((clue, i) => `If stuck, clue ${i + 1}: ${clue}`);
  const isPlain = (q) => !q.svg && !q.table && !q.options.length && !q.context.before.length && !q.context.after.length;
  const ask = (title, n, { lead = '', notes = [] } = {}) => {
    const q = questions.get(n);
    add(title, [...(lead ? [para(lead)] : []), ...questionBody(q)], { ...picture(q.svg), table: q.table, ...(isPlain(q) && !lead ? { room: 'statement' } : {}), notes: [...answerLines(q), ...clueNotes(n), ...notes] });
  };
  // A question for everyone that follows on from question n.
  const asideAfter = (n) => plan.asides.filter((a) => a.after === n).forEach((a) => add(a.title, [para(a.q)], { room: 'statement', notes: ['Ask everyone. Give them a minute in pairs, then take answers.', a.a] }));
  // Short questions share a slide; one with a picture, a table or choices has its own.
  const askTogether = (title, numbers, { lead = '' } = {}) => {
    const plain = numbers.filter((n) => isPlain(questions.get(n)));
    for (let i = 0; i < plain.length; i += MOST_PER_SLIDE) {
      const some = plain.slice(i, i + MOST_PER_SLIDE);
      add(title, [...(lead ? [para(lead)] : []), ...some.map((n) => para(forTheBoard(questions.get(n).text), { label: `${n}.` }))], { notes: some.flatMap((n) => [...answerLines(questions.get(n)), ...clueNotes(n)]) });
    }
    // Beside a table there is no room to spare: the lead goes in the notes, so the choices stay on one slide.
    for (const n of numbers.filter((m) => !plain.includes(m))) ask(`${title} (question ${n})`, n, questions.get(n).table && lead ? { notes: [lead] } : { lead });
  };

  add(`${plan.unitTitle}: ${plan.title}`, [para(`KS3 Maths, Year ${plan.year}, ${plan.strandName}. Lesson ${plan.number} of ${plan.count}.`), para(`${SITE_HOST}/courses/${plan.pagePath}`)], {
    layout: 'title',
    notes: [`Timings: starter ${KS3_MINUTES.starter} minutes, main lesson ${KS3_MINUTES.main}, plenary ${KS3_MINUTES.plenary}.`, `Plan: ${SITE_HOST}/courses/ks3/lessons/${plan.slug}.html`, plan.notes],
  });

  // ---------- starter ----------
  stage = `Starter: ${KS3_MINUTES.starter} minutes`;
  add('Make your call', [para(plan.hook.ask)], {
    cards: plan.hook.options.map((text, i) => ({ heading: LETTERS[i], colour: COLOURS.navyMid, lines: [para(text)], isBig: true })),
    notes: ['Everyone commits to a letter on a whiteboard before anything is explained. Ask two people who disagree to say why.', 'Do not settle it yet. The answer comes at the end of the lesson:', plan.hook.payoff],
  });
  if (plan.previous) askTogether('Last lesson, without notes', plan.previous.recall);
  else if (plan.warmUp) askTogether('Warm-up: have a go', plan.warmUp.numbers, { lead: 'A guess is fine.' });
  add('By the end you can', bullets(plan.can), { notes: ['Come back to this slide at the end.'] });
  if (plan.words.length) add('Words you need', plan.words.map((w) => para(w.def, { label: `${w.term}:` })), { notes: ['Say each word together, then ask for an example of it.'] });

  // ---------- main lesson ----------
  for (const skill of plan.skills) {
    stage = `Main lesson: ${skill.title}, ${skill.minutes} minutes`;
    const figure = SVG.exec(/<figure[\s\S]*?<\/figure>/.exec(skill.section.html.split('<div class="worked')[0])?.[0] ?? '')?.[0];
    add(skill.title, [...skill.keyLines.map((line) => para(line)), para('Open it on the website', { link: course(`${plan.pagePath}#${skill.section.id}`) })], {
      ...picture(figure),
      notes: [`About ${skill.minutes} minutes for this part, with its questions.`, ...(skill.hasTool ? ['The website page has a hands-on tool for this part. The lesson works without it.'] : [])],
    });
    for (const example of examplesOf(skill.section.html)) {
      add(example.faded ? 'Your turn: finish it' : 'Worked example', [...example.question.map((t) => para(t)), ...example.steps.map((t, i) => para(t, { label: `${i + 1}.` }))], {
        ...picture(example.svg), table: example.table,
        notes: example.faded ? [`Answer: ${example.answer}`, 'In pairs: one says the next step, the other writes it. Swap.'] : ['Think aloud: say why each step is taken before you write it.'],
      });
    }
    const open = skill.inClass.filter((n) => !needsThePage(questions.get(n).text));
    for (const n of open.slice(0, SHOW_ME_PER_SKILL)) {
      ask('Show me: whiteboards', n);
      asideAfter(n);
    }
    const more = open.slice(SHOW_ME_PER_SKILL);
    if (more.length) askTogether('One more, if you need it', more);
  }
  if (plan.activity) {
    stage = `Main lesson: together, ${plan.activityMinutes} minutes`;
    add(`Together: ${plan.activity.title}`, plan.activity.steps.map((t, i) => para(t, { label: `${i + 1}.` })), { notes: ['Listen for:', plan.activity.listen, ...(plan.activity.kit ? [`You need: ${plan.activity.kit}`] : [])] });
  }
  if (plan.hinge) {
    stage = 'Main lesson: everyone answers';
    ask('Show me: everyone answers', plan.hinge.n, { notes: ['This one decides who starts where. Right first time: start at Use it or Stretch it. A slip: start at Build it.'] });
  }
  if (plan.routes) {
    stage = `Main lesson: three routes, ${KS3_MINUTES.routes} minutes`;
    const cards = (field) => ROUTES.map((r) => ({ heading: r.name, colour: ROUTE_COLOURS[r.id], lines: plan.routes[r.id].map((t, i) => para(t[field], { label: `${i + 1}.` })) }));
    add('Choose your start', [para('Finished? Mark it, then move one card to the right.')], { cards: cards('q'), notes: [...ROUTES.flatMap((r) => [`${r.name}: ${r.who}.`, ...plan.routes[r.id].map((t, i) => `${i + 1}. ${t.a}`)]), 'Nobody has to begin at Build it, and nobody has to stop at Use it.'] });
    add('Mark it, then move on', [], { cards: cards('a'), notes: ['Show this when most of the class has finished a card. Students mark their own work and choose what to do next.'] });
  }
  if (plan.mixed) {
    const { vote, spot, flip, more, challenge, push } = plan.mixed;
    stage = 'Main lesson: vote with your feet, 10 minutes';
    for (const n of vote.numbers) {
      ask('Vote with your feet', n, { notes: ['Three corners: Always, Sometimes, Never. Each corner argues its case with an example. Anyone may change corner.'] });
      asideAfter(n);
    }
    stage = 'Main lesson: three routes, 30 minutes';
    add('Choose your start', [para('Finished? Move one card to the right.')], {
      cards: [
        { heading: 'Build it', colour: ROUTE_COLOURS.build, lines: [para('Spot the mistake. Find where the working goes wrong, then put it right.'), para(asked(spot.numbers), { bold: true })] },
        { heading: 'Use it', colour: ROUTE_COLOURS.use, lines: [para('Flip it. Here is the answer: what was the question?'), para(asked(flip.numbers), { bold: true }), ...(more ? [para('More practice.'), para(asked(more.numbers), { bold: true })] : [])] },
        { heading: 'Stretch it', colour: ROUTE_COLOURS.stretch, lines: [para('Problems with no method given. Try something, then check it.'), para(asked([...challenge.numbers, ...(push?.numbers ?? [])]), { bold: true })] },
      ],
      notes: ['The questions are on the next slides, and on the worksheet the plan links to. Print it, or put each route on a table.'],
    });
    for (const n of spot.numbers) ask(`Build it: question ${n}, spot the mistake`, n);
    askTogether('Use it: flip it', flip.numbers);
    if (more) askTogether('Use it: more practice', more.numbers);
    for (const n of [...challenge.numbers, ...(push?.numbers ?? [])]) ask(`Stretch it: question ${n}`, n);
    add('Deeper still', [para(plan.deeper.q)], { notes: ['Look for:', plan.deeper.a] });
  }

  // ---------- plenary ----------
  stage = `Plenary: ${KS3_MINUTES.plenary} minutes`;
  if (plan.exit.length) askTogether('Exit ticket', plan.exit, { lead: 'On your own, on paper.' });
  add('Settle it', [para(plan.hook.ask, { label: 'The question:' }), para(plan.hook.payoff, { label: 'The answer:' })], { notes: ['Read the question out again and take a new vote before you show this slide. Ask who would answer differently now, and why.'] });
  if (plan.explain?.points.length) add('Explain it to your partner', [para(plan.explain.prompt)], { notes: ['Listen for:', ...plan.explain.points] });
  if (plan.isMixed) add('Can you do it now?', bullets(plan.can), { notes: ['Students tick what they can do, then show you one example of each.'] });
  add('Where to review this lesson', [
    para(`Questions ${plan.questionSpec} on the unit page have clues if you get stuck.`),
    para(`${SITE_HOST}/courses/${plan.pagePath}`, { link: course(plan.pagePath) }),
    ...plan.skills.map((s) => para(s.title, { bullet: true, link: course(`${plan.pagePath}#${s.section.id}`) })),
  ], { notes: ['Nothing here is needed during the lesson: every question is on the slides.'] });
  const nextSkills = plan.next?.skills ?? [];
  const idea = plan.hook.see ? [para(`Big Ideas: ${plan.hook.see.title}`, { bullet: true, link: `https://${SITE_HOST}/${plan.hook.see.path}` })] : [];
  const pushLink = read.push && !plan.isMixed ? [para('Push it! The hardest questions of the unit', { bullet: true, link: course(`${plan.pagePath}#${read.push.id}`) })] : [];
  add('Read ahead', plan.next
    ? [para(`Ready for more? Next lesson: ${ended(plan.next.title)}`), ...nextSkills.map((s) => para(s.title, { bullet: true, link: course(`${plan.pagePath}#${s.section.id}`) })), ...pushLink, ...idea]
    : [para(`That was the last lesson on ${plan.unitTitle}. Where it leads:`), ...(plan.onward.length ? plan.onward.map((o) => para(o.title, { bullet: true, link: course(o.path) })) : [para('All the KS3 units', { bullet: true, link: course('ks3/index.html') })])],
  { notes: ['For anyone who wants to go on ahead. Not part of this lesson.'] });
  return { title: `${plan.unitTitle}, lesson ${plan.number}: ${plan.title}`, slides };
}
