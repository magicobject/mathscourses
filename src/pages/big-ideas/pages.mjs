// The Big Ideas pages: the one list (docs/big-ideas-plan.md). Everything that depends on the set of pages is made from
// it: the build's page settings (src/pages.config.mjs), the strand's own sitemap (scripts/build-big-ideas-sitemap.mjs),
// the browser tests' page list (test/support/big-ideas-pages.ts) and the redirects from the old flat addresses.
// It lives in the strand's own folder so that adding a page touches only files that belong to Big Ideas, and the CI
// gate (scripts/site-apps.mjs, application `bigideas`) tests only Big Ideas and the smoke set.

/** The strand's folder in the built site. */
export const BIG_IDEAS_FOLDER = 'big-ideas';

/** The hub, at /big-ideas/ (public/big-ideas/index.html). */
export const BIG_IDEAS_HUB = {
  id: 'index',
  title: 'Big Ideas: Maths Worth Wondering About | Maths Courses',
  description: 'Short, wonder-led maths pages with no marks and no timers: one good question each, a go for yourself, and the reason the answer has to be true.',
  navLabel: 'Big ideas',
  titleContains: 'Big Ideas',
  headingPattern: 'Big ideas: maths worth wondering about',
};

/**
 * The pages of the strand, each at /big-ideas/<id>.html. `flatName` is the address the page had before the strand got
 * its own folder (4 Dec 2026 to 21 Dec 2026): it is kept only to redirect from it.
 */
export const BIG_IDEAS_PAGES = [
  {
    id: 'odd-numbers',
    flatName: 'big-ideas-odd-numbers',
    title: 'Add Up the Odd Numbers: Why Do You Get Squares? | Maths Courses',
    description: 'Add 1, then 1 + 3, then 1 + 3 + 5. What pattern appears, and how does a picture of layers show that it never breaks?',
    navLabel: 'Odd numbers',
    titleContains: 'Add Up the Odd Numbers',
    headingPattern: 'Add up the odd numbers',
  },
  {
    id: 'odd-plus-odd',
    flatName: 'big-ideas-odd-plus-odd',
    title: 'Odd Plus Odd: Odd or Even? | Maths Courses',
    description: 'How can you know a fact about every pair of odd numbers without trying them all? A picture of dots in pairs gives a proof.',
    navLabel: 'Odd plus odd',
    titleContains: 'Odd Plus Odd',
    headingPattern: 'Odd plus odd',
  },
  {
    id: 'infinite-primes',
    flatName: 'big-ideas-infinite-primes',
    title: 'Is There a Biggest Prime Number? | Maths Courses',
    description: 'Euclid\'s argument that the prime numbers never run out, built up from a clever number and a list of primes.',
    navLabel: 'Biggest prime',
    titleContains: 'Biggest Prime',
    headingPattern: 'Is there a biggest prime number',
  },
];

/** The address of a page of the strand, from the site's root. */
export const bigIdeasPath = (id) => (id === BIG_IDEAS_HUB.id ? `/${BIG_IDEAS_FOLDER}/` : `/${BIG_IDEAS_FOLDER}/${id}.html`);
