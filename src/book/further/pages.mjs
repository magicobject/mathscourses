// The non-topic pages of the Further Pure course (indexed since 9 Dec 2026, at /courses/further-pure/). Topic pages come from the
// graph in topics.mjs, not from this list. Like the A-level course: indexable, with its home page in the sitemap; the teacher answer keys stay noindex and out of it.
// Linked from the home, Courses and A-level pages (owner, 6 Dec 2026). Decision (9 Dec 2026): indexed.

const TITLE_TAIL = 'Further Pure Maths Course | Maths Courses';

export const FURTHER_PAGES = [
  {
    slug: 'courses/further-pure/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map further mathematics complex numbers matrices',
    book: 'hub',
    title: `Further Pure Maths, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course for the pure content of A-level Further Mathematics: complex numbers, matrices, proof by induction, further calculus and more. All 62 topics are ready.',
    canonicalPath: 'courses/further-pure/',
  },
  {
    slug: 'courses/further-pure/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Further Pure Maths Glossary | ${TITLE_TAIL}`,
    description: 'Every term in the Further Pure Maths course in plain English, with an example, a warning about common slips and a large diagram where a picture helps.',
  },
];

export const furtherTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const furtherTopicDescription = (topic) => `Further Pure Maths, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
