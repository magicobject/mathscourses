// The non-topic pages of the Further Pure book (hidden preview at /courses/further-pure/). Topic pages come from the
// graph in topics.mjs, not from this list. Like the A-level preview: noindex, not in the nav, the footer, the sitemap
// or robots.txt, and linked only from the Courses page and the A-level home page (owner, 6 Dec 2026). Whether to index it is the owner's decision, still open (design doc, question 1).

const TITLE_TAIL = 'Further Pure Maths Book (preview) | Maths Courses';

export const FURTHER_PAGES = [
  {
    slug: 'courses/further-pure/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map further mathematics complex numbers matrices',
    book: 'hub',
    title: `Further Pure Maths, topic by topic | ${TITLE_TAIL}`,
    description: 'An online book for the pure content of A-level Further Mathematics: complex numbers, matrices, proof by induction, further calculus and more. An early preview: the first topics are ready.',
    canonicalPath: 'courses/further-pure/',
  },
];

export const furtherTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const furtherTopicDescription = (topic) => `Further Pure Maths, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
