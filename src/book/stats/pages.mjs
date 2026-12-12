// The non-topic pages of the A-level Statistics course (at /courses/a-level-statistics/). Topic pages come from the
// graph in topics.mjs, not from this list. Design: docs/alevel-statistics-engine-design.md, section 6.
// Not linked from any other page yet, and not in the sitemap: the links and the sitemap entry are added last, when
// the topics are written (decision, 12 Dec 2026). Like the other books, the pages are indexable; the teacher answer
// keys are noindex.

const TITLE_TAIL = 'A-level Statistics Course | Maths Courses';

export const STATS_PAGES = [
  {
    slug: 'courses/a-level-statistics/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map statistics probability sampling data distributions binomial normal hypothesis testing',
    book: 'hub',
    title: `A-level Statistics, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course for the statistics in A-level Mathematics: sampling, data, probability, the binomial and normal distributions and hypothesis testing. The topics are being written.',
    canonicalPath: 'courses/a-level-statistics/',
  },
];

export const statsTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const statsTopicDescription = (topic) => `A-level Statistics, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
