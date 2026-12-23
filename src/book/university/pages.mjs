// The pages of the University Maths section (/university/) that are not subject pages. Subject pages come from
// subjects.mjs. Plan: docs/university-maths-plan.md, section 3.
// Live and indexed since the links stage: the generated public/sitemap-pages.xml lists every page (test/university.spec.ts).

const TITLE_TAIL = 'University Maths | Maths Courses';

export const UNIVERSITY_PAGES = [
  {
    slug: 'university/index',
    canonicalPath: 'university/',
    book: 'hub',
    searchSections: false,
    searchWords: 'home start here degree undergraduate sixth form offer holder',
    title: `Maths at university: what is it really like? | ${TITLE_TAIL}`,
    description: 'The questions a maths degree lets you answer, what you would study, how it differs from school, and how to tell whether it is for you.',
  },
  {
    slug: 'university/why-study-maths',
    book: 'hub',
    searchWords: 'why choose a maths degree should i study is it for me reasons enjoy suit',
    title: `Why study maths? | ${TITLE_TAIL}`,
    description: 'Good reasons to study maths at university, some surprising results to try, and an honest way to tell whether it would suit you.',
  },
  {
    slug: 'university/what-changes',
    book: 'hub',
    searchWords: 'difference between school and university a-level proof definition limit pace lectures',
    title: `What changes from school to university | ${TITLE_TAIL}`,
    description: 'School maths and university maths side by side, with one question answered both ways.',
  },
  {
    slug: 'university/map',
    book: 'hub',
    searchWords: 'subjects modules courses list year first second third fourth options what is taught',
    title: `The map of a maths degree | ${TITLE_TAIL}`,
    description: 'The main subjects of a maths degree, year by year, with the question each one answers, what it needs and what it leads to.',
  },
  {
    slug: 'university/coping',
    book: 'hub',
    searchWords: 'lectures notes problem sheets stuck exams help wellbeing study skills reading a proof behind lost struggling',
    title: `Coping with the change | ${TITLE_TAIL}`,
    description: 'Lectures, notes, problem sheets, reading a proof, being stuck, exams and asking for help in a maths degree.',
  },
  {
    slug: 'university/after-the-degree',
    book: 'hub',
    searchWords: 'jobs careers work employment further study masters phd research teaching what can you do with a maths degree',
    title: `After the degree | ${TITLE_TAIL}`,
    description: 'The kinds of work and further study a maths degree can lead to, and which subjects lead towards each.',
  },
  {
    slug: 'university/glossary',
    book: 'glossary',
    searchWords: 'dictionary words definitions terms vocabulary meaning',
    title: `University Maths Glossary | ${TITLE_TAIL}`,
    description: 'Words with an exact meaning in university maths, in plain English, with an example and a warning where the everyday meaning is different.',
  },
];

export const subjectPageTitle = (subject) => `${subject.title} | ${TITLE_TAIL}`;
export const subjectPageDescription = (subject) => `${subject.question} A taste of ${subject.title.toLowerCase()} from a maths degree, with a puzzle, an example and questions to try.`;
