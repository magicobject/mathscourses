// The non-topic pages of the A-level Statistics course (at /courses/a-level-statistics/). Topic pages come from the
// graph in topics.mjs, not from this list. Design: docs/alevel-statistics-engine-design.md, section 6.
// The hub is linked from the home, Courses and A-level Pure pages, and all of these are in public/sitemap.xml. Like the
// other books, the pages are indexable; the teacher answer keys are noindex.

const TITLE_TAIL = 'A-level Statistics Course | Maths Courses';

export const STATS_PAGES = [
  {
    slug: 'courses/a-level-statistics/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map statistics probability sampling data distributions binomial normal hypothesis testing',
    book: 'hub',
    title: `A-level Statistics, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course for the statistics in A-level Mathematics: sampling, data, probability, the binomial and normal distributions and hypothesis testing, for Years 1 and 2.',
    canonicalPath: 'courses/a-level-statistics/',
  },
  {
    slug: 'courses/a-level-statistics/data-set',
    searchSections: false,
    searchWords: 'large data set practice data download csv spreadsheet weather met office rainfall sunshine temperature',
    book: 'hub',
    title: `The practice data set: weather at three UK stations | ${TITLE_TAIL}`,
    description: 'Monthly weather at Lerwick, Tiree and Oxford, 1991 to 2020, from the Met Office: a practice data set to download and explore, with its columns, known issues and licence.',
  },
  {
    slug: 'courses/a-level-statistics/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Statistics Glossary, Years 1 and 2 | ${TITLE_TAIL}`,
    description: 'Every term in A-level Statistics, Year 1 and Year 2, in plain English, with an example and a warning about common slips.',
  },
];

export const statsTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const statsTopicDescription = (topic) => `A-level Statistics, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
