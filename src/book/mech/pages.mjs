// The non-topic pages of the A-level Mechanics course (at /courses/a-level-mechanics/). Topic pages come from the graph
// in topics.mjs, not from this list. Design: docs/alevel-mechanics-plan.md.
// Like the other books, the pages are indexable; the teacher answer keys are noindex.

const TITLE_TAIL = 'A-level Mechanics Course | Maths Courses';

export const MECH_PAGES = [
  {
    slug: 'courses/a-level-mechanics/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map mechanics kinematics forces newton friction projectiles moments statics suvat',
    book: 'hub',
    title: `A-level Mechanics, topic by topic | ${TITLE_TAIL}`,
    description: 'An online course for the mechanics in A-level Mathematics: motion, forces and Newton’s laws, friction, projectiles and moments, for Years 1 and 2.',
    canonicalPath: 'courses/a-level-mechanics/',
  },
  {
    slug: 'courses/a-level-mechanics/glossary',
    searchWords: 'dictionary words definitions terms vocabulary notation',
    book: 'glossary',
    title: `Mechanics Glossary, Years 1 and 2 | ${TITLE_TAIL}`,
    description: 'Every term in A-level Mechanics, Year 1 and Year 2, in plain English, with an example and a warning about common slips.',
  },
];

export const mechTopicTitle = (topic) => `${topic.title} | ${TITLE_TAIL}`;
export const mechTopicDescription = (topic) => `A-level Mechanics, part ${topic.part}: ${topic.title}. Explanations, worked examples and check-your-knowledge questions with help when you are stuck.`;
