// Single source of truth for the Beyond A-level course's sample practice papers (at /courses/beyond/papers/<id>.html).
// How to write a paper, step by step: docs/beyond-papers-authoring.md. The build is scripts/beyond-papers.mjs, called
// from scripts/build-beyond.mjs; the checks are test-unit/beyond-papers.test.mjs and test/beyond-papers.spec.ts.
//
// Owner decisions (21 Dec 2026): papers are indexed (each is in public/sitemap.xml, hand-kept) and each has a generated
// noindex answer key (key/papers/<id>.html). Two kinds:
//   guided: every question has the "Help, I'm stuck!" ladder, and its clues link back to the course page and section
//           that teaches the idea ({see:...}); the worked solutions name the habit and link back too.
//   open:   exam conditions. No ladder, no feedback until the student presses "Check my paper", an optional timer
//           (public/js/beyond-paper.mjs, on the device only). The page says plainly, near the top, that the questions are
//           made-up samples that add to the real papers, which it names in plain text (never linked).
// Titles and summaries are general: they name no test and no university (owner decision, 19 Dec 2026). The test a
// paper imitates is named only in the body, from PAPER_STYLES below.
//
// A paper's source is src/pages/courses/beyond/papers/<id>.html: only its questions (the build writes the rest of the
// page from this entry). Fields:
//   id         permanent once released (it is in the address and the saved progress); lower-case words and hyphens,
//              never a topic id
//   title      general (no test or university), shown as the page's heading and on the hub
//   kind       'guided' or 'open' (PAPER_KINDS)
//   style      'mc' (multiple choice, 5 to 8 lettered options) or 'long' (written answers marked by a mark scheme)
//   minutes    the time the paper is meant to take (the timer's length on an open paper)
//   questions  how many questions the source has (the build checks the count)
//   parts      the parts of the course it covers (PARTS in topics.mjs)
//   needs      the topic pages to finish first (ids in topics.mjs, each with a live page)
//   summary    one or two plain sentences for the hub and the page's description
//   choose     (long papers only, optional) { answer, from }: the paper has `from` long questions, each an h3 heading
//              "Question N: ... (M marks)" followed by its parts (one <div class="q"> each, so `questions` counts the
//              parts), and the student answers any `answer` of them. The build checks the headings and each mark total.
//   placeholder  true only for the two short proof papers that came with the engine (PR "Beyond: sample papers
//              engine"); the full papers replace them. A placeholder is labelled "short sample" on the hub.

export const PAPER_KINDS = {
  // name: the chip and the eyebrow; plain: the same in words, at the start of the facts line and the hub's line.
  guided: { name: 'Guided sample', plain: 'With clues', ladder: 'required', feedback: 'at once' },
  open: { name: 'Sample in exam conditions', plain: 'In exam conditions', ladder: 'forbidden', feedback: 'when you check the paper' },
};

// The body text that names the test a style imitates (never in a title or heading), and the real papers to use (named
// in plain text, never linked; what each provider publishes is in docs/step-tmua-syllabus.md, section 1).
export const PAPER_STYLES = {
  mc: {
    name: 'multiple choice',
    imitates: 'This paper is written in a multiple-choice style, like the TMUA: each question has exactly one correct option, there is no calculator, and a wrong answer loses nothing, so answer every question.',
    realPapers: 'the official TMUA specimen papers and the past papers that the test&rsquo;s organisers publish',
  },
  long: {
    name: 'long questions',
    imitates: 'This paper is written in a long-question style, like STEP: each question asks for a full written answer, there is no calculator, and a mark scheme gives marks for the method as well as the answer.',
    realPapers: 'the STEP 2 and STEP 3 past papers, mark schemes and examiner reports that OCR publishes',
  },
};

export const PAPERS = [
  {
    id: 'habits-guided-sample',
    title: 'The habits: a short guided paper',
    kind: 'guided',
    style: 'mc',
    minutes: 15,
    questions: 3,
    parts: [1],
    needs: ['habit-read-question', 'habit-small-cases', 'habit-estimate-bound'],
    summary: 'Three multiple-choice questions on the habits, with clues that send you back to the part of the course that teaches each idea. No timer: take as long as you need.',
    placeholder: true,
  },
  {
    id: 'habits-open-sample',
    title: 'The habits: a short paper in exam conditions',
    kind: 'open',
    style: 'mc',
    minutes: 12,
    questions: 3,
    parts: [1],
    needs: ['habit-work-backwards', 'habit-symmetry', 'habit-estimate-bound'],
    summary: 'Three multiple-choice questions on the habits, with no clues and an optional timer. Check the whole paper at the end to see the answers and worked solutions.',
    placeholder: true,
  },
  {
    id: 'guided-reasoning-paper',
    title: 'Habits, fluency and logic: a full guided paper',
    kind: 'guided',
    style: 'mc',
    minutes: 75,
    questions: 20,
    parts: [1, 2, 3],
    needs: ['habit-exam-craft', 'gym-inequalities', 'gym-sketching', 'logic-quantifiers', 'logic-judging-proofs', 'logic-ordering-proofs', 'tmua-multiple-choice'],
    summary: 'Twenty multiple-choice questions on the habits, the fluency gym and logic, getting harder as you go. Every question has clues that send you back to the part of the course that teaches the idea. No timer: take as long as you need.',
  },
  {
    id: 'guided-long-paper',
    title: 'Long questions: a guided paper',
    kind: 'guided',
    style: 'long',
    minutes: 90,
    questions: 16,
    choose: { answer: 3, from: 4 },
    parts: [4],
    needs: ['step-writing-answers', 'step-approach-structure', 'step-sums-telescoping', 'step-integration-tricks', 'step-polynomial-roots', 'step-inequalities-amgm', 'step-recurrences'],
    summary: 'Four long questions of 20 marks, each in parts that build: answer any three in 90 minutes. Every part has clues that link back to the course, a model answer and a mark scheme. It assumes integration by parts, the method of differences and the roots of polynomials from Further Pure.',
  },
  {
    // Six questions where a real long-question paper has twelve (three hours, best six count: docs/step-tmua-syllabus.md),
    // so reading and choosing is still practised. "Best four in two hours" is this course's suggestion, at the real pace
    // of 30 minutes a question, not a claim about any real paper. A-level content plus what this course teaches.
    id: 'open-long-paper',
    title: 'Long questions: a full paper in exam conditions',
    kind: 'open',
    style: 'long',
    minutes: 120,
    questions: 6,
    choose: { answer: 4, from: 6 },
    parts: [4],
    needs: ['step-writing-answers', 'step-approach-paper', 'step-polynomial-roots', 'step-sums-telescoping', 'step-integration-tricks', 'step-inequalities-amgm'],
    summary: 'Six long questions, each worth 20 marks: four on pure maths, one on mechanics and one on probability. A real paper of this kind lasts three hours. This course suggests you read all six, choose four, take two hours and count your best four answers, out of 80.',
  },
  {
    id: 'open-reasoning-paper',
    title: 'Knowledge and reasoning: a full paper in exam conditions',
    kind: 'open',
    style: 'mc',
    minutes: 75,
    questions: 20,
    parts: [3],
    needs: ['logic-language', 'logic-necessary-sufficient', 'logic-quantifiers', 'logic-judging-proofs', 'logic-ordering-proofs', 'tmua-multiple-choice'],
    summary: 'Twenty multiple-choice questions in 75 minutes: ten on algebra, sequences, trigonometry and calculus, and ten on logic and proof. No clues and an optional timer; check the whole paper at the end for full worked solutions.',
  },
];
