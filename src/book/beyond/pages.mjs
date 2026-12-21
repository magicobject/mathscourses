// The non-topic pages of the Beyond A-level course (at /courses/beyond/). Topic pages come from the graph in
// topics.mjs, not from this list. Design: docs/step-tmua-plan.md. Titles are general and name no test or university
// (owner's decision, 19 Dec 2026); the body says which tests the course is for.
// Live and indexed since the links stage (plan section 8, E5, owner's go-ahead 20 Dec 2026): linked from the Courses page and
// the home page, and in the sitemap. The teacher answer keys stay noindex (scripts/build-topic-book.mjs).

const TITLE_TAIL = 'Beyond A-level Course | Maths Courses';

export const BEYOND_PAGES = [
  {
    slug: 'courses/beyond/index',
    searchSections: false,
    searchWords: 'home hub contents map beyond a-level habits fluency logic proof entrance admissions tests',
    book: 'hub',
    title: `Beyond A-level, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course that bridges the gap between A-level Mathematics and the hardest university admissions tests: habits of a mathematician, fluency without a calculator, logic and proof.',
    canonicalPath: 'courses/beyond/',
  },
  {
    slug: 'courses/beyond/how-to-use',
    searchWords: 'how to use route start here plan weeks hours which order tmua step both further pure prerequisite why simple examples exam hard practice papers answer keys progress help ladder',
    book: 'hub',
    title: `How to use this course | ${TITLE_TAIL}`,
    description: 'Which route to take through the course, how long each part takes, why the examples are small while the exams are hard, and how the pages work.',
  },
  {
    slug: 'courses/beyond/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Beyond A-level Glossary | ${TITLE_TAIL}`,
    description: 'Every term in the Beyond A-level course in plain English, with an example and a warning about common slips.',
  },
];

export const beyondTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const beyondTopicDescription = (topic) => `Beyond A-level, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
