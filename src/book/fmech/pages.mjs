// The non-topic pages of the Further Mechanics course (at /courses/further-mechanics/). Topic pages come from the
// graph in topics.mjs, not from this list. Design: docs/further-mechanics-plan.md, sections 3, 4 and 10.
// Until the links stage (plan batch 10) the course is a skeleton: no page links to it, it is not in the sitemap, and
// every page carries noindex (SKELETON_ROBOTS below; scripts/build-fmech.mjs passes it on to topic pages as topicRobots).
// The boards page ("Which topics does my board need?") is added in batch 10.

const TITLE_TAIL = 'Further Mechanics Course | Maths Courses';

/** True until plan batch 10 links the course and puts it in the sitemap; then set false in that one PR. */
export const NOINDEX_UNTIL_LINKED = true;

/** The robots line every page of the course carries while it is a skeleton (undefined, so none, once it is linked). */
export const SKELETON_ROBOTS = NOINDEX_UNTIL_LINKED ? 'noindex, nofollow' : undefined;

export const FMECH_PAGES = [
  {
    slug: 'courses/further-mechanics/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map further mechanics momentum impulse collisions restitution work energy power circular motion elastic strings springs centre of mass',
    book: 'hub',
    title: `Further Mechanics, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course for the mechanics options of A-level Further Mathematics: momentum and collisions, work, energy and power, circular motion, elastic strings, variable forces and centres of mass.',
    canonicalPath: 'courses/further-mechanics/',
    robots: SKELETON_ROBOTS,
  },
  {
    slug: 'courses/further-mechanics/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Further Mechanics Glossary | ${TITLE_TAIL}`,
    description: 'Every term in the Further Mechanics course in plain English, with an example and a warning about common slips.',
    robots: SKELETON_ROBOTS,
  },
];

export const fmechTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const fmechTopicDescription = (topic) => `Further Mechanics, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
