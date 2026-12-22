// The Big Ideas pages: the one list (docs/big-ideas-plan.md). Everything that depends on the set of pages is made from
// it: the build's page settings (src/pages.config.mjs), the strand's own sitemap (scripts/build-big-ideas-sitemap.mjs),
// the browser tests' page list (test/support/big-ideas-pages.ts) and the redirects from the old flat addresses.
// It lives in the strand's own folder so that adding a page touches only files that belong to Big Ideas, and the CI
// gate (scripts/site-apps.mjs, application `bigideas`) tests only Big Ideas and the smoke set.

/** The strand's folder in the built site. */
export const BIG_IDEAS_FOLDER = 'big-ideas';


/**
 * The six big ideas (docs/big-ideas-plan.md): the spine of the strand. An idea with no page yet shows as "coming soon"
 * on the hub (src/pages/big-ideas/index.html, filled in by scripts/build-big-ideas-hub.mjs).
 */
export const BIG_IDEAS = [
  { id: 'pattern', name: 'Pattern and structure', blurb: 'Why things work, not just that they do.' },
  { id: 'representation', name: 'Representation', blurb: 'One idea as objects, pictures, words and symbols, and moving between them.' },
  { id: 'generalisation', name: 'Generalisation', blurb: 'Seeing the rule behind the examples.' },
  { id: 'proof', name: 'Proof', blurb: '&ldquo;Will it always work?&rdquo; Being sure, and knowing why.' },
  { id: 'infinity', name: 'Infinity', blurb: 'Never-ending things that can still be understood.' },
  { id: 'modelling-chance', name: 'Modelling and chance', blurb: 'Using maths on the world, and reasoning when the answer is uncertain.' },
];

/** How the hub groups pages for a parent choosing by age: a guide, never a limit. */
export const AGE_BANDS = [
  { id: 'younger', name: 'Younger children', ages: 'about 5 to 8', note: 'A grown-up reads along and talks about it.' },
  { id: 'middle', name: 'Middle years', ages: 'about 8 to 11', note: 'Most can read it alone and say what they think aloud.' },
  { id: 'older', name: 'Older and keen', ages: 'about 10 and up', note: 'Longer arguments, for anyone who likes a challenge.' },
];

/** The hub, at /big-ideas/ (public/big-ideas/index.html). */
export const BIG_IDEAS_HUB = {
  id: 'index',
  title: 'Big Ideas: Maths Worth Wondering About | Maths Courses',
  description: 'Short, wonder-led maths pages with no marks and no timers: one good question each, a go for yourself, and the reason the answer has to be true.',
  navLabel: 'Big Ideas',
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
    courseTopics: ['ks3/y7-sequences', 'ks3/y9-algebra-proof'],
    extraCss: ['css/big-ideas.css'],
    extraModuleScripts: ['js/big-ideas-interactive.mjs'],
    idea: 'pattern',
    next: [
      { id: 'odd-plus-odd', why: 'Another fact about odd numbers, and a way to be sure it never fails.' },
      { id: 'handshakes', why: 'A different counting pattern that a picture can explain.' },
    ],
    ages: '6 to 11',
    band: 'middle',
    question: '1, 1 + 3, 1 + 3 + 5&hellip; What is the pattern, and why does it never break?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><rect x="4" y="4" width="12" height="12" fill="#ffe3cc" stroke="#1d1b2e" stroke-width="1.5"/><rect x="16" y="4" width="12" height="12" fill="#d6f5df" stroke="#1d1b2e" stroke-width="1.5"/><rect x="28" y="4" width="12" height="12" fill="#d8e8ff" stroke="#1d1b2e" stroke-width="1.5"/><rect x="4" y="16" width="12" height="12" fill="#d6f5df" stroke="#1d1b2e" stroke-width="1.5"/><rect x="16" y="16" width="12" height="12" fill="#d6f5df" stroke="#1d1b2e" stroke-width="1.5"/><rect x="28" y="16" width="12" height="12" fill="#d8e8ff" stroke="#1d1b2e" stroke-width="1.5"/><rect x="4" y="28" width="12" height="12" fill="#d8e8ff" stroke="#1d1b2e" stroke-width="1.5"/><rect x="16" y="28" width="12" height="12" fill="#d8e8ff" stroke="#1d1b2e" stroke-width="1.5"/><rect x="28" y="28" width="12" height="12" fill="#d8e8ff" stroke="#1d1b2e" stroke-width="1.5"/></svg>',
    flatName: 'big-ideas-odd-numbers',
    title: 'Add Up the Odd Numbers: Why Do You Get Squares? | Maths Courses',
    description: 'Add 1, then 1 + 3, then 1 + 3 + 5. What pattern appears, and how does a picture of layers show that it never breaks?',
    navLabel: 'Odd numbers',
    titleContains: 'Add Up the Odd Numbers',
    headingPattern: 'Add up the odd numbers',
  },
  {
    id: 'odd-plus-odd',
    courseTopics: ['gcse/proof'],
    extraCss: ['css/big-ideas.css'],
    idea: 'proof',
    next: [
      { id: 'odd-numbers', why: 'A pattern with odd numbers whose layers show why it keeps working.' },
      { id: 'think-of-a-number', why: 'A number trick that always works, and why.' },
    ],
    ages: '5 to 9',
    band: 'younger',
    question: 'Odd or even? And how can you be sure without trying every number?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g fill="#ffe9a8" stroke="#1d1b2e" stroke-width="1.5"><circle cx="12" cy="14" r="5"/><circle cx="26" cy="14" r="5"/><circle cx="40" cy="14" r="5"/><circle cx="12" cy="30" r="5"/><circle cx="26" cy="30" r="5"/></g><g fill="#d8e8ff" stroke="#1d1b2e" stroke-width="1.5"><circle cx="12" cy="46" r="5"/><circle cx="26" cy="46" r="5"/><circle cx="40" cy="46" r="5"/></g></svg>',
    flatName: 'big-ideas-odd-plus-odd',
    title: 'Odd Plus Odd: Odd or Even? | Maths Courses',
    description: 'How can you know a fact about every pair of odd numbers without trying them all? A picture of dots in pairs gives a proof.',
    navLabel: 'Odd plus odd',
    titleContains: 'Odd Plus Odd',
    headingPattern: 'Odd plus odd',
  },
  {
    id: 'infinite-primes',
    courseTopics: ['a-level/proof-contradiction'],
    extraCss: ['css/big-ideas.css'],
    extraModuleScripts: ['js/big-ideas-interactive.mjs'],
    idea: 'infinity',
    next: [
      { id: 'root-two', why: 'Another argument that starts by supposing the opposite, and finds it cannot be.' },
      { id: 'doubling', why: 'Growth that keeps doubling, and what a model says about it.' },
    ],
    ages: '10 and up',
    band: 'older',
    question: 'An argument from over two thousand years ago that still takes the breath away.',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g font-family="sans-serif" font-size="13" font-weight="700" fill="#1d1b2e" text-anchor="middle"><rect x="4" y="6" width="24" height="22" rx="4" fill="#efdfff" stroke="#1d1b2e" stroke-width="1.5"/><text x="16" y="22">2</text><rect x="32" y="6" width="24" height="22" rx="4" fill="#efdfff" stroke="#1d1b2e" stroke-width="1.5"/><text x="44" y="22">3</text><rect x="4" y="32" width="24" height="22" rx="4" fill="#efdfff" stroke="#1d1b2e" stroke-width="1.5"/><text x="16" y="48">5</text><rect x="32" y="32" width="24" height="22" rx="4" fill="#ffe9a8" stroke="#1d1b2e" stroke-width="1.5"/><text x="44" y="48">&hellip;</text></g></svg>',
    flatName: 'big-ideas-infinite-primes',
    title: 'Is There a Biggest Prime Number? | Maths Courses',
    description: 'Euclid\'s argument that the prime numbers never run out, built up from a clever number and a list of primes.',
    navLabel: 'Biggest prime',
    titleContains: 'Biggest Prime',
    headingPattern: 'Is there a biggest prime number',
  },
  {
    id: 'area-model',
    courseTopics: ['ks2/y5-long-mult', 'ks3/y8-expand'],
    extraCss: ['css/big-ideas.css'],
    idea: 'representation',
    next: [
      { id: 'bar-model', why: 'Another picture for numbers, this time for comparing amounts.' },
      { id: 'think-of-a-number', why: 'What happens when one of the numbers is hidden.' },
    ],
    ages: '8 to 12',
    band: 'middle',
    question: 'How can a rectangle turn a hard multiplication into easy ones, and why is that allowed?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g stroke="#1d1b2e" stroke-width="1.5"><rect x="6" y="14" width="32" height="32" fill="#d8e8ff"/><rect x="38" y="14" width="16" height="32" fill="#ffe3cc"/></g></svg>',
    title: 'Multiplying with a Rectangle: The Area Model | Maths Courses',
    description: 'Cut a rectangle into easy parts to see why a hard multiplication can be split up, and how the same picture leads to algebra.',
    navLabel: 'Area model',
    titleContains: 'Multiplying with a Rectangle',
    headingPattern: 'Multiplying with a rectangle',
  },
  {
    id: 'bar-model',
    courseTopics: ['ks3/y7-ratio-intro', 'ks3/y8-forming-equations'],
    extraCss: ['css/big-ideas.css'],
    idea: 'representation',
    next: [
      { id: 'area-model', why: 'A picture for multiplying, with rectangles.' },
      { id: 'think-of-a-number', why: 'A hidden number, written as a letter.' },
    ],
    ages: '7 to 11',
    band: 'middle',
    question: 'A sharing story turned into a picture of bars: can the picture do the thinking?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g stroke="#1d1b2e" stroke-width="1.5"><rect x="6" y="12" width="16" height="14" fill="#d8e8ff"/><rect x="6" y="32" width="16" height="14" fill="#d6f5df"/><rect x="22" y="32" width="16" height="14" fill="#d6f5df"/><rect x="38" y="32" width="16" height="14" fill="#d6f5df"/></g></svg>',
    title: 'The Bar Model: Draw the Problem | Maths Courses',
    description: 'Turn a sharing story into a picture of bars, and let the picture show you what to do. Two kinds of story, one habit.',
    navLabel: 'Bar model',
    titleContains: 'Bar Model',
    headingPattern: 'Draw the problem: the bar model',
  },
  {
    id: 'think-of-a-number',
    courseTopics: ['ks3/y7-algebra-notation', 'ks3/y9-algebra-proof'],
    extraCss: ['css/big-ideas.css'],
    idea: 'generalisation',
    next: [
      { id: 'odd-plus-odd', why: 'Showing that something is true for every number of a kind.' },
      { id: 'area-model', why: 'A picture of multiplying that helps with brackets.' },
    ],
    ages: '9 to 13',
    band: 'middle',
    question: 'A number trick that always ends the same way: how does it know, and will it always?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><rect x="10" y="12" width="40" height="34" rx="9" fill="#ffe9a8" stroke="#1d1b2e" stroke-width="1.5"/><text x="30" y="36" font-family="sans-serif" font-size="20" font-weight="700" fill="#1d1b2e" text-anchor="middle">?</text></svg>',
    title: 'Think of a Number: Why the Trick Always Works | Maths Courses',
    description: 'A number trick that ends the same whatever you start with, and a picture of a mystery bag that shows why, for every number at once.',
    navLabel: 'Think of a number',
    titleContains: 'Think of a Number',
    headingPattern: 'Think of a number',
  },
  {
    id: 'handshakes',
    courseTopics: ['gcse/sequences', 'ks3/y7-sequences'],
    extraCss: ['css/big-ideas.css'],
    idea: 'pattern',
    next: [
      { id: 'odd-numbers', why: 'Another pattern you can see in a picture, and then explain.' },
      { id: 'think-of-a-number', why: 'Finding a rule that works for any number.' },
    ],
    ages: '9 to 13',
    band: 'middle',
    question: 'Everyone shakes hands with everyone else, once. How many handshakes, and why that pattern?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g stroke="#1d1b2e" stroke-width="1.5"><path d="M30 10 L10 50 H50 Z" fill="#efdfff"/></g><g fill="#ffe9a8" stroke="#1d1b2e" stroke-width="1.5"><circle cx="30" cy="10" r="6"/><circle cx="10" cy="50" r="6"/><circle cx="50" cy="50" r="6"/></g></svg>',
    title: 'Handshakes at a Party: Triangular Numbers | Maths Courses',
    description: 'Count the handshakes when everyone meets everyone, spot the pattern 1, 3, 6, 10, and use a picture of two staircases to see why.',
    navLabel: 'Handshakes',
    titleContains: 'Handshakes at a Party',
    headingPattern: 'Handshakes at a party',
  },
  {
    id: 'two-dice',
    courseTopics: ['gcse/probability-basics', 'ks3/y7-probability-intro'],
    extraCss: ['css/big-ideas.css'],
    idea: 'modelling-chance',
    next: [
      { id: 'three-doors', why: 'A chance puzzle where the obvious answer is wrong.' },
      { id: 'doubling', why: 'Using a simple model to predict, and asking when to trust it.' },
    ],
    ages: '8 to 12',
    band: 'middle',
    question: 'Roll two dice and add them: why does 7 turn up so much more than 2 or 12?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g stroke="#1d1b2e" stroke-width="1.5"><rect x="5" y="14" width="24" height="24" rx="5" fill="#d8e8ff"/><rect x="31" y="22" width="24" height="24" rx="5" fill="#ffe3cc"/></g><g fill="#1d1b2e"><circle cx="13" cy="22" r="2.5"/><circle cx="21" cy="30" r="2.5"/><circle cx="39" cy="30" r="2.5"/><circle cx="47" cy="38" r="2.5"/><circle cx="39" cy="38" r="2.5"/><circle cx="47" cy="30" r="2.5"/></g></svg>',
    title: 'Two Dice: Which Total Wins? | Maths Courses',
    description: 'Add the numbers on two dice. A table of every possible roll shows which totals are most likely and gives a first idea of probability.',
    navLabel: 'Two dice',
    titleContains: 'Two Dice',
    headingPattern: 'Two dice: which total wins',
  },
  {
    id: 'root-two',
    courseTopics: ['a-level/proof-contradiction', 'gcse/surds'],
    extraCss: ['css/big-ideas.css'],
    idea: 'infinity',
    next: [
      { id: 'infinite-primes', why: 'Another proof that supposes the opposite and finds it cannot be.' },
      { id: 'odd-plus-odd', why: 'The first proof in the strand, about odd and even.' },
    ],
    ages: '12 and up',
    band: 'older',
    question: 'A number that no fraction can ever equal, however close it gets. How can we be sure?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><path d="M8 52 V8 H52 Z" fill="#efdfff" stroke="#1d1b2e" stroke-width="1.5"/><path d="M8 52 L52 8" stroke="#1d1b2e" stroke-width="3"/></svg>',
    title: 'The Square Root of 2: A Number That Is Not a Fraction | Maths Courses',
    description: 'Fractions can get as close as you like to the square root of 2 but never reach it. A proof by contradiction, built from odd and even numbers, shows why.',
    navLabel: 'Not a fraction',
    titleContains: 'Square Root of 2',
    headingPattern: 'A number that is not a fraction',
  },
  {
    id: 'doubling',
    courseTopics: ['ks3/y7-powers-roots', 'a-level/exponentials-logs'],
    extraCss: ['css/big-ideas.css'],
    idea: 'modelling-chance',
    next: [
      { id: 'handshakes', why: 'Another pattern that grows, but not by doubling.' },
      { id: 'two-dice', why: 'Chance and counting, with a pair of dice.' },
    ],
    ages: '9 to 13',
    band: 'middle',
    question: 'A lily that doubles every day fills a pond on day 30. When was it half full?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g fill="#d6f5df" stroke="#1d1b2e" stroke-width="1.5"><rect x="6" y="46" width="8" height="6"/><rect x="17" y="40" width="8" height="12"/><rect x="28" y="30" width="8" height="22"/><rect x="39" y="12" width="8" height="40"/></g></svg>',
    title: 'Doubling: Why Growth Surprises Us | Maths Courses',
    description: 'A lily doubles every day and covers a pond on day 30. Find when it was half covered, and see why doubling starts slowly and then explodes.',
    navLabel: 'Doubling',
    titleContains: 'Doubling',
    headingPattern: 'Doubling: why growth surprises us',
  },
  {
    id: 'three-doors',
    courseTopics: ['gcse/conditional-probability', 'ks3/y7-probability-intro'],
    extraCss: ['css/big-ideas.css'],
    idea: 'modelling-chance',
    next: [
      { id: 'two-dice', why: 'Counting every way something can happen.' },
      { id: 'doubling', why: 'Using a simple model to predict, and asking when to trust it.' },
    ],
    ages: '10 and up',
    band: 'older',
    question: 'Three doors, one car. After a goat is shown, should you stay or switch?',
    pictureSvg: '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false"><g stroke="#1d1b2e" stroke-width="1.5"><rect x="4" y="10" width="14" height="40" rx="2" fill="#d8e8ff"/><rect x="23" y="10" width="14" height="40" rx="2" fill="#ffe3cc"/><rect x="42" y="10" width="14" height="40" rx="2" fill="#d6f5df"/></g><g fill="#1d1b2e"><circle cx="14" cy="30" r="1.8"/><circle cx="33" cy="30" r="1.8"/><circle cx="52" cy="30" r="1.8"/></g></svg>',
    title: 'Three Doors: Should You Switch? | Maths Courses',
    description: 'A famous puzzle where the obvious answer is wrong. List every possible case to see why switching wins twice as often as staying.',
    navLabel: 'Three doors',
    titleContains: 'Three Doors',
    headingPattern: 'Three doors: should you switch',
  },
];

/** The address of a page of the strand, from the site's root. */
export const bigIdeasPath = (id) => (id === BIG_IDEAS_HUB.id ? `/${BIG_IDEAS_FOLDER}/` : `/${BIG_IDEAS_FOLDER}/${id}.html`);
