// Single source of truth for what each page in the main nav should look
// like. Used by both the nav-behaviour specs and the per-page content specs.
export interface SitePage {
  /** Path served by the static test server, e.g. "/teachers.html". */
  path: string;
  /** Visible text of this page's link in the main nav / footer. */
  navLabel: string;
  /** Substring expected in <title>. */
  titleContains: string;
  /** Text expected in the page's <h1>. */
  heading: RegExp;
}

export const PAGES: SitePage[] = [
  {
    path: '/index.html',
    navLabel: 'Home',
    titleContains: 'Free Online Maths Courses',
    heading: /Free online maths courses, from primary school to A level and Further Maths/i,
  },
  {
    path: '/introduction.html',
    navLabel: 'Introduction',
    titleContains: 'Introduction',
    heading: /Welcome to Maths Courses/i,
  },
  {
    path: '/courses/',
    navLabel: 'Courses',
    titleContains: 'Courses \| Maths Courses',
    heading: /Choose a maths course/i,
  },
  {
    path: '/parents.html',
    navLabel: 'Parents & Carers',
    titleContains: 'For Parents and Carers',
    heading: /Helping your teenager with maths/i,
  },
  {
    path: '/teachers.html',
    navLabel: 'Teachers',
    titleContains: 'For Teachers',
    heading: /Free maths courses to teach from/i,
  },
];

// Every generated page, used by specs that should run against literally everything (footer, canonical URLs).
/** The privacy page: reached from the footer and the feedback form, not the main menu, so it is not in PAGES. */
export const PRIVACY_PAGE: SitePage = {
  path: '/privacy.html',
  navLabel: 'Privacy',
  titleContains: 'Privacy',
  heading: /What we keep/i,
};

/** The contact page: reached from the privacy page once its own go-live gate is open, not from the main menu. */
export const CONTACT_PAGE: SitePage = {
  path: '/contact.html',
  navLabel: 'Contact',
  titleContains: 'Contact Us',
  heading: /Contact us/i,
};

/** The self-paced learning page: reached from a link in the Introduction page's Enjoying maths section, not from the main menu. */
export const SELF_PACED_PAGE: SitePage = {
  path: '/self-paced-learning.html',
  navLabel: 'Self-paced learning',
  titleContains: 'Self-paced Learning',
  heading: /Why self-paced learning is important/i,
};

/** The two pages for parents reached from the Parents page, not from the main menu. */
export const PARENTS_TALK_PAGE: SitePage = {
  path: '/parents-hate-maths.html',
  navLabel: 'I hate maths',
  titleContains: 'I Hate Maths',
  heading: /When your teenager says/i,
};

export const PARENTS_HOMEWORK_PAGE: SitePage = {
  path: '/parents-homework.html',
  navLabel: 'Homework',
  titleContains: 'Homework Without the Battle',
  heading: /Homework without the battle/i,
};

/** The coaching and AI page for parents, and the research page for teachers: reached from their pages, not from the main menu. */
export const PARENTS_COACHING_PAGE: SitePage = {
  path: '/parents-how-children-learn.html',
  navLabel: 'Coaching',
  titleContains: 'Coaching Your Child in Maths',
  heading: /You do not need to know the maths to be a good maths coach/i,
};

export const TEACHERS_RESEARCH_PAGE: SitePage = {
  path: '/teachers-improving-teaching.html',
  navLabel: 'Improving your teaching',
  titleContains: 'Improving Your Maths Teaching',
  heading: /Improving your maths teaching/i,
};

// The owner's decision (18 Dec 2026): the Introduction page may link straight to the courses. The link tests in the
// course specs skip the pages named here. (Named here, not in those specs, so the page stays a simple page for
// scripts/test-scope.mjs.)
/** The Big Ideas strand (docs/big-ideas-plan.md): a hub and its pages, reached from the Introduction page, not from the menu. */
export const BIG_IDEAS_PAGES: SitePage[] = [
  { path: '/big-ideas.html', navLabel: 'Big ideas', titleContains: 'Big Ideas', heading: /Big ideas: maths worth wondering about/i },
  { path: '/big-ideas-odd-numbers.html', navLabel: 'Odd numbers', titleContains: 'Add Up the Odd Numbers', heading: /Add up the odd numbers/i },
  { path: '/big-ideas-odd-plus-odd.html', navLabel: 'Odd plus odd', titleContains: 'Odd Plus Odd', heading: /Odd plus odd/i },
  { path: '/big-ideas-infinite-primes.html', navLabel: 'Biggest prime', titleContains: 'Biggest Prime', heading: /Is there a biggest prime number/i },
];

// The Big Ideas pages link into the courses at the topic that builds the idea up (the same freedom the Introduction has).
export const PAGES_FREE_TO_LINK_TO_COURSES: readonly string[] = ['/introduction.html', ...BIG_IDEAS_PAGES.map((bigIdeasPage) => bigIdeasPage.path)];

export const ALL_PAGES: SitePage[] = [...PAGES, PRIVACY_PAGE, CONTACT_PAGE, SELF_PACED_PAGE, PARENTS_TALK_PAGE, PARENTS_HOMEWORK_PAGE, PARENTS_COACHING_PAGE, TEACHERS_RESEARCH_PAGE, ...BIG_IDEAS_PAGES];
