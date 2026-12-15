// The non-topic pages of the Further Statistics course (at /courses/further-statistics/). Topic pages come from the
// graph in topics.mjs, not from this list. Design: docs/further-statistics-plan.md, sections 3 and 4.
// Linked from the home page, the Courses page and the A-level Statistics home page, and in the sitemap (plan section 10,
// batch 12). Like the other books, the pages are indexable; the teacher answer keys are noindex.

const TITLE_TAIL = 'Further Statistics Course | Maths Courses';

export const FSTATS_PAGES = [
  {
    slug: 'courses/further-statistics/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map further statistics poisson geometric chi-squared correlation regression continuous random variables confidence intervals t-test',
    book: 'hub',
    title: `Further Statistics, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course for the statistics options of A-level Further Mathematics: discrete and continuous random variables, chi-squared tests, correlation and regression, estimation and tests on means.',
    canonicalPath: 'courses/further-statistics/',
  },
  {
    slug: 'courses/further-statistics/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Further Statistics Glossary | ${TITLE_TAIL}`,
    description: 'Every term in the Further Statistics course in plain English, with an example and a warning about common slips.',
  },
  {
    slug: 'courses/further-statistics/tables',
    searchWords: 'statistical tables critical values percentage points chi-squared t F normal correlation spearman wilcoxon',
    book: 'hub',
    title: `Statistical tables for this course | ${TITLE_TAIL}`,
    description: 'The critical values the Further Statistics course uses: normal percentage points, chi-squared, t, F, product moment and Spearman correlation, and the Wilcoxon tests.',
  },
  {
    slug: 'courses/further-statistics/boards',
    searchWords: 'exam boards which topics does my board need AQA Edexcel OCR MEI specification coverage checklist',
    book: 'hub',
    title: `Which topics does my board need? | ${TITLE_TAIL}`,
    description: 'For each exam board, the Further Statistics topics it needs, in teaching order, with a link to each topic.',
  },
];

export const fstatsTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const fstatsTopicDescription = (topic) => `Further Statistics, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
