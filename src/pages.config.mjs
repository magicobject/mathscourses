// Single source of truth for the main nav and per-page <head> metadata.
// Edit this file (and src/pages/*.html for content) — public/*.html is generated
// by scripts/build.mjs and should not be hand-edited.

import { BIG_IDEAS_FOLDER, BIG_IDEAS_DOORS, BIG_IDEAS_HUB, BIG_IDEAS_LEGENDS, BIG_IDEAS_PAGES, BIG_IDEAS_TRAILS } from './pages/big-ideas/pages.mjs';
import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';

export const NAV = [
  { href: 'index.html', label: 'Home' },
  { href: 'introduction.html', label: 'Introduction' },
  { href: 'courses/', label: 'Courses' },
  { href: 'big-ideas/', label: 'Big Ideas' },
  { href: 'parents.html', label: 'Parents<span class="nav-more">&nbsp;&amp; Carers</span>' },
  { href: 'teachers.html', label: 'Teachers' },
];

/** The Big Ideas pages live in their own folder, so their links and styles are one level down. In the menu since 21 Dec 2026 (owner decision), between Courses and Parents. */
const BIG_IDEAS_PAGE_SETTINGS = [BIG_IDEAS_HUB, BIG_IDEAS_DOORS, BIG_IDEAS_LEGENDS, ...BIG_IDEAS_TRAILS, ...BIG_IDEAS_PAGES].map((page) => ({
  slug: `${BIG_IDEAS_FOLDER}/${page.id}`,
  title: page.title,
  description: page.description,
  active: 'big-ideas/',
  base: '../',
  canonicalPath: page.id === BIG_IDEAS_HUB.id ? `${BIG_IDEAS_FOLDER}/` : `${BIG_IDEAS_FOLDER}/${page.id}.html`,
  // A page with an interactive piece lists its own stylesheet and module in the strand's page list (pages.mjs).
  ...(page.extraCss ? { extraCss: page.extraCss } : {}),
  ...(page.extraModuleScripts ? { extraModuleScripts: page.extraModuleScripts } : {}),
}));

export const PAGES = [
  {
    slug: 'index',
    title: 'Free Online Maths Courses, KS2 to GCSE | Maths Courses',
    description: 'Free online maths courses from primary school to GCSE, with help whenever you are stuck. No accounts, no tracking, and a page for teachers on every course.',
    active: 'index.html',
  },
  {
    slug: 'introduction',
    title: 'Introduction: Free Maths Courses for Everyone | Maths Courses',
    description: 'What Maths Courses is, how the courses build on each other, help with reading and listening, anonymous feedback, and resources for teachers. Always free.',
    active: 'introduction.html',
  },
  {
    slug: 'parents',
    title: 'For Parents and Carers: Helping Your Teenager with Maths | Maths Courses',
    description: 'Practical help for parents and carers: what to say when a teenager says they hate maths, homework without the battle, ways to make maths enjoyable, and a guide for each course.',
    active: 'parents.html',
  },
  {
    // Reached from the Parents page, not from the menu.
    slug: 'parents-hate-maths',
    title: 'When Your Teenager Says "I Hate Maths" | Maths Courses',
    description: 'What "I hate maths" often really means, what to say and what to avoid, how to tell a gap in knowledge from a dislike, and when to talk to the school.',
    active: null,
  },
  {
    // Reached from the Parents page, not from the menu.
    slug: 'parents-homework',
    title: 'Maths Homework Without the Battle | Maths Courses',
    description: 'Agreeing a time, getting started, what to do when a teenager is stuck, and ending well: calm, practical help with maths homework for parents and carers.',
    active: null,
  },
  {
    // Reached from the Parents page, not from the menu.
    slug: 'parents-how-children-learn',
    title: 'Coaching Your Child in Maths, Even If You Do Not Know the Maths | Maths Courses',
    description: 'What research says about how children learn maths and how a parent or carer can coach: questions to ask, quizzing from memory, what to check, and sensible rules for using AI chatbots at home.',
    active: null,
  },
  {
    slug: 'teachers',
    title: 'For Teachers: Free Maths Courses and Lesson Plans | Maths Courses',
    description: 'Free maths courses to teach from, KS2 to GCSE, with a page for teachers on each course and ready-to-teach GCSE lesson plans.',
    active: 'teachers.html',
  },
  {
    // Reached from the Teachers page, not from the menu.
    slug: 'teachers-improving-teaching',
    title: 'Improving Your Maths Teaching: What the Research Says | Maths Courses',
    description: 'What the best research on teaching and learning maths supports, what it does not, habits to practise, a lesson-plan checklist, AI in teaching, a glossary and the full list of sources.',
    active: null,
  },
  {
    // Reached from a pill on the Introduction page, not from the menu.
    slug: 'self-paced-learning',
    title: 'Self-paced Learning: Why It Matters | Maths Courses',
    description: 'Why Maths Courses lets students work at their own pace, and the teacher who showed the author how well that can work.',
    active: null,
  },
  // The Big Ideas strand (docs/big-ideas-plan.md; its pages are listed once, in src/pages/big-ideas/pages.mjs).
  ...BIG_IDEAS_PAGE_SETTINGS,
  {
    slug: 'privacy',
    title: 'Privacy: What We Keep | Maths Courses',
    description: 'What this site collects, who else handles it, and how long it is kept. The site is designed not to collect personal data.',
    active: null,
    insideLinksOnly: true, // no outside link on the page, so no footer YouTube link (test-unit/privacy-page.test.mjs)
  },
  {
    // The contact page: not in the menu; every footer links to it while its gate is open (scripts/page-shell.mjs). It is kept out of search results until its own go-live gate opens.
    slug: 'contact',
    title: 'Contact Us | Maths Courses',
    description: 'Send a message to the person who runs Maths Courses: a question or request about privacy, a problem with the site, or anything else.',
    active: null,
    robots: CONTACT_SENDING_APPROVED ? undefined : 'noindex, nofollow',
    extraCss: ['css/page-feedback.css'],
    extraModuleScripts: ['js/contact-form.mjs'],
    insideLinksOnly: true, // no outside link on the page, so no footer YouTube link (test-unit/contact-config.test.mjs C6)
  },
  {
    slug: 'courses/index',
    title: 'Courses | Maths Courses',
    description: 'Free online maths courses for KS2, KS3 and GCSE, with help whenever you are stuck.',
    active: 'courses/',
    canonicalPath: 'courses/',
    base: '../', // this page lives one folder down, so its stylesheet and script are one level up
  },
  // ---- The GCSE course at /courses/gcse/ (public since 27 Nov 2026) ----
  // Linked from the Courses page and listed in sitemap.xml. Its answer keys stay noindex.
  // Topic pages are generated from src/book/topics.mjs, not listed here.
  {
    slug: 'courses/gcse/index',
    searchSections: false,
    searchWords: 'home hub contents pyramid map',
    book: 'hub',
    title: 'GCSE Maths Course | Maths Courses',
    description: 'A colourful, interactive GCSE maths course: every idea from both sides, every term explained, and help whenever you are stuck.',
    canonicalPath: 'courses/gcse/',
  },
  {
    slug: 'courses/gcse/audio-review',
    title: 'Listen Recordings Review | Maths Courses',
    description: 'Private working page for listening to the GCSE course recordings and flagging any that sound wrong. Not linked from anywhere.',
    active: null,
    base: '../../',
    robots: 'noindex, nofollow',
    extraCss: ['css/audio-review.css'],
    extraModuleScripts: ['js/audio-review.mjs'],
  },
  {
    slug: 'courses/ks2/audio-review',
    title: 'KS2 Recordings Review | Maths Courses',
    description: 'Private working page for listening to the KS2 Maths Missions recordings and flagging any that sound wrong. Not linked from anywhere.',
    active: null,
    base: '../../',
    robots: 'noindex, nofollow',
    extraCss: ['css/audio-review.css'],
    extraModuleScripts: ['js/audio-review.mjs'],
  },
  {
    slug: 'courses/ks3/audio-review',
    title: 'KS3 Recordings Review | Maths Courses',
    description: 'Private working page for listening to the KS3 Maths recordings and flagging any that sound wrong. Not linked from anywhere.',
    active: null,
    base: '../../',
    robots: 'noindex, nofollow',
    extraCss: ['css/audio-review.css'],
    extraModuleScripts: ['js/audio-review.mjs'],
  },
  {
    slug: 'courses/gcse/glossary',
    searchWords: 'dictionary words definitions terms vocabulary',
    book: 'glossary',
    title: 'Maths Glossary | GCSE Maths Course | Maths Courses',
    description: 'Every mathematical term in the GCSE course, in plain English, with an example, a warning about common traps and the reverse side of the idea.',
  },
  {
    slug: 'courses/gcse/diagnostic',
    searchWords: 'quiz test gaps where to start where do i start',
    book: 'diagnostic',
    title: 'Find Your Gaps | GCSE Maths Course | Maths Courses',
    description: 'Eleven quick questions, one for each foundation topic, to show you which GCSE maths topic to start with and how far you have come.',
  },
  {
    slug: 'courses/gcse/practice',
    searchWords: 'mixed questions revision',
    book: 'practice',
    title: 'Mixed Practice | GCSE Maths Course | Maths Courses',
    description: 'Five mixed questions at a time from across the GCSE course, favouring the ones you have not finished yet.',
  },
  {
    slug: 'courses/gcse/command-words',
    searchWords: 'command words question words exam',
    book: 'commands',
    title: 'Question Words Explained | GCSE Maths Course | Maths Courses',
    description: 'What work out, calculate, show that, explain and the other exam question words ask you to do, with a short example of each.',
  },
  {
    slug: 'courses/gcse/stretch',
    searchWords: 'higher tier grade 9 harder papers',
    book: 'stretch',
    title: 'Grade 7 to 9 Stretch Papers | GCSE Maths Course | Maths Courses',
    description: 'Real-paper style questions for Higher tier students aiming at grades 7, 8 and 9, with calculator and non-calculator labels and a mark scheme you tick off yourself.',
  },
  {
    slug: 'courses/gcse/route',
    searchWords: 'plan timetable weeks revision schedule',
    book: 'route',
    title: 'Study Routes | GCSE Maths Course | Maths Courses',
    description: 'Week-by-week routes through the GCSE maths course: a resit to grade 4, the whole course in 12 weeks, a short route for a few weak topics, and a grade 7 to 9 top-up.',
  },
  {
    slug: 'courses/gcse/foundation',
    searchWords: 'foundation tier practice papers exam timed',
    book: 'foundation',
    title: 'Practice Papers for Grades 4 to 6 | GCSE Maths Course | Maths Courses',
    description: 'Real-paper style questions for grades 4, 5 and 6, with calculator and non-calculator labels, a mark scheme you tick off yourself and a timed set.',
  },
  {
    slug: 'courses/gcse/teachers',
    searchWords: 'teacher answer key answers mark scheme classroom worksheet printable',
    book: 'teachers',
    title: 'For Teachers | GCSE Maths Course | Maths Courses',
    description: 'How to use the GCSE maths course in a classroom: printable worksheets, a teacher answer key for every topic, mark schemes, and what is stored.',
  },
  {
    slug: 'courses/gcse/parents',
    searchSections: false,
    searchWords: 'parent carer help child',
    book: 'parents',
    title: 'A Guide for Parents and Carers | GCSE Maths Course | Maths Courses',
    description: 'How to help your child use the GCSE maths course: where to start, what to say when they are stuck, what is stored on their device, and what the grades mean.',
  },
  {
    slug: 'courses/gcse/how-to-use',
    searchWords: 'help listen accessibility dyslexia screen reader typing sqrt pi print homework words',
    book: 'how-to-use',
    title: 'How to Use This Course | GCSE Maths Course | Maths Courses',
    description: 'Plain-English help for the GCSE maths course: the Listen button and reading options, how to type answers, getting clues, timed sets, printing and the everyday words in questions.',
  },
  {
    slug: 'courses/gcse/raise-your-grade',
    searchWords: 'grades improve marks method',
    book: 'grades',
    title: 'How to Raise Your Grade | GCSE Maths Course | Maths Courses',
    description: 'What changes at each step from grade 1 to grade 9, and the habits that move your results to the right.',
  },
  {
    slug: '404',
    base: '/', // served at any depth (e.g. /courses/gcse/bad), so links and assets must be root-absolute
    title: 'Page Not Found | Maths Courses',
    description: "This page couldn't be found. Find your way back to the home page or the courses.",
    active: null,
    canonical: false,
    robots: 'noindex',
  },
];
