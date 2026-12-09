// The non-topic pages of the A-level course (indexed since 9 Dec 2026, at /courses/a-level/). Topic pages come from the graph in
// topics.mjs, not from this list. Like the GCSE course: indexable, with the home page and glossary in the sitemap; the teacher answer keys stay noindex and out of it.

const TITLE_TAIL = 'A-level Maths Course | Maths Courses';

export const ALEVEL_PAGES = [
  {
    slug: 'courses/a-level/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map',
    book: 'hub',
    title: `A-level Pure Maths, Years 1 and 2 | ${TITLE_TAIL}`,
    description: 'An online A-level pure maths course. Years 1 and 2, topic by topic: every idea explained from both sides, every term defined, and large clear diagrams.',
    canonicalPath: 'courses/a-level/',
  },
  {
    slug: 'courses/a-level/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Maths Glossary, Years 1 and 2 | ${TITLE_TAIL}`,
    description: 'Every term in A-level pure maths, Year 1 and Year 2, in plain English, with an example, a warning about common slips and the reverse side of the idea.',
  },
  {
    slug: 'courses/a-level/how-to-use',
    searchWords: 'help guide instructions accessibility keyboard print notation arcsin',
    book: 'guide',
    title: `How to use this course | ${TITLE_TAIL}`,
    description: 'How the A-level course is laid out, how to use the hints, how your progress is saved on your own device, and how the maths is written.',
  },
  {
    slug: 'courses/a-level/proofs',
    searchWords: 'proofs index proof you should be able to write first principles sum of arithmetic series geometric series addition formulae root 2 irrational infinitely many primes arc length sector area',
    book: 'proofs',
    title: `Proofs index | ${TITLE_TAIL}`,
    description: 'Every proof an A-level student should be able to write, each with the result, the idea in one line and a link to where the course proves it.',
  },
  {
    slug: 'courses/a-level/mixed-trig-calculus',
    searchWords: 'mixed problems synoptic exam style trigonometry calculus differentiation integration parametric substitution parts R-form',
    book: 'mixed',
    questionIdPrefix: 'mixed-trig-calculus',
    title: `Mixed problems: trigonometry and calculus | ${TITLE_TAIL}`,
    description: 'Exam-style questions that mix Year 2 trigonometry and calculus, each with clues, a worked solution and links back to the topics it uses.',
  },
  {
    slug: 'courses/a-level/mixed-exp-calculus',
    searchWords: 'mixed problems synoptic exponentials logarithms calculus differentiation integration differential equation parts substitution cooling growth',
    book: 'mixed',
    questionIdPrefix: 'mixed-exp-calculus',
    title: `Mixed problems: exponentials and calculus | ${TITLE_TAIL}`,
    description: 'Exam-style questions that join exponentials and logarithms to differentiation, integration and differential equations, with clues and worked solutions.',
  },
  {
    slug: 'courses/a-level/mixed-sequences-series',
    searchWords: 'mixed problems synoptic sequences series arithmetic geometric binomial sigma recurrence logarithms',
    book: 'mixed',
    questionIdPrefix: 'mixed-sequences-series',
    title: `Mixed problems: sequences and series | ${TITLE_TAIL}`,
    description: 'Exam-style questions that join arithmetic and geometric series, the binomial expansion, recurrence relations and logarithms, with clues and worked solutions.',
  },
  {
    slug: 'courses/a-level/mixed-algebra-functions',
    searchWords: 'mixed problems synoptic algebra functions modulus partial fractions inequalities factor theorem inverse composite logarithms',
    book: 'mixed',
    questionIdPrefix: 'mixed-algebra-functions',
    title: `Mixed problems: algebra and functions | ${TITLE_TAIL}`,
    description: 'Exam-style questions that join functions, the modulus, algebraic fractions, inequalities and the factor theorem, with clues and worked solutions.',
  },
  {
    slug: 'courses/a-level/mixed-vectors-geometry',
    searchWords: 'mixed problems synoptic vectors geometry circles straight lines three dimensions triangles',
    book: 'mixed',
    questionIdPrefix: 'mixed-vectors-geometry',
    title: `Mixed problems: vectors and geometry | ${TITLE_TAIL}`,
    description: 'Exam-style questions that join vectors in two and three dimensions to circles, straight lines and triangles, with clues and worked solutions.',
  },
  {
    slug: 'courses/a-level/mixed-parametric-calculus',
    searchWords: 'mixed problems synoptic parametric equations implicit differentiation area tangent normal cartesian',
    book: 'mixed',
    questionIdPrefix: 'mixed-parametric-calculus',
    title: `Mixed problems: parametric equations and calculus | ${TITLE_TAIL}`,
    description: 'Exam-style questions that join parametric equations to differentiation, area and the Cartesian equation, with clues and worked solutions.',
  },
  {
    slug: 'courses/a-level/mixed-proof-algebra',
    searchWords: 'mixed problems synoptic proof algebra contradiction counterexample deduction inequalities polynomials',
    book: 'mixed',
    questionIdPrefix: 'mixed-proof-algebra',
    title: `Mixed problems: proof and algebra | ${TITLE_TAIL}`,
    description: 'Exam-style questions that put the methods of proof to work on algebra, inequalities and polynomials, with clues and worked solutions.',
  },
  {
    slug: 'courses/a-level/mixed-numerical-calculus',
    searchWords: 'mixed problems synoptic numerical methods iteration newton raphson trapezium rule change of sign calculus',
    book: 'mixed',
    questionIdPrefix: 'mixed-numerical-calculus',
    title: `Mixed problems: numerical methods and calculus | ${TITLE_TAIL}`,
    description: 'Exam-style questions that join iteration, the trapezium rule and locating roots to differentiation and integration, with clues and worked solutions.',
  },
];

// What each topic page gets in its title and description.
export const alevelTopicTitle = (t) => `${t.title} | ${TITLE_TAIL}`;
export const alevelTopicDescription = (t) => `A-level pure maths, Year ${t.year}: ${t.title}. Explanations, worked examples, large diagrams and check-your-knowledge questions with help when you are stuck.`;
export const alevelKeyTitle = (t) => `${t.title}: teacher answer key | ${TITLE_TAIL}`;
