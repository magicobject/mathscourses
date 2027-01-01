// The smoke set (owner decision, 18 Dec 2026): for each application of the site, one page of each kind, checked
// broadly and quickly by test/smoke.spec.ts. It answers "does this application still work at all?" after a change
// somewhere else; the application's own specs answer "is every page right?".
//
// One page of each KIND, not one page at random: the home page, a topic page, the glossary, a teacher answer key and
// any page only that course has (boards, tables, the data set) are each built by different code.
// Plain JavaScript so test-unit/smoke-pages.test.mjs can read the list too. The ids are those of scripts/site-apps.mjs.

/**
 * @typedef {object} SmokeSet
 * @property {string} app the application's id in scripts/site-apps.mjs
 * @property {string} home its home page
 * @property {string} [topic] a page with questions: one is answered wrong then right, a clue is opened, and the
 *   progress has to survive a reload
 * @property {string} [searchFor] a word the search box on the home page must find something for
 * @property {string[]} otherPages one of each other kind of page, which only has to load cleanly
 */

/** @type {SmokeSet[]} */
export const SMOKE_SETS = [
  { app: 'ks1', home: '/courses/ks1/', topic: '/courses/ks1/y1-welcome.html', searchFor: 'welcome', otherPages: ['/courses/ks1/parents.html', '/courses/ks1/teachers.html', '/courses/ks1/stage-preview.html'] },
  { app: 'ks2', home: '/courses/ks2/', topic: '/courses/ks2/y3-column-add.html', searchFor: 'addition', otherPages: ['/courses/ks2/parents.html', '/courses/ks2/teachers.html', '/courses/ks2/glossary.html'] },
  { app: 'ks3', home: '/courses/ks3/', topic: '/courses/ks3/y7-averages.html', searchFor: 'averages', otherPages: ['/courses/ks3/glossary.html', '/courses/ks3/scheme.html', '/courses/ks3/tools.html'] },
  { app: 'gcse', home: '/courses/gcse/', topic: '/courses/gcse/fractions.html', searchFor: 'fractions', otherPages: ['/courses/gcse/glossary.html', '/courses/gcse/key/fractions.html', '/courses/gcse/diagnostic.html', '/courses/gcse/lessons/index.html'] },
  { app: 'alevel', home: '/courses/a-level/', topic: '/courses/a-level/functions.html', searchFor: 'functions', otherPages: ['/courses/a-level/glossary.html', '/courses/a-level/key/functions.html'] },
  { app: 'stats', home: '/courses/a-level-statistics/', topic: '/courses/a-level-statistics/binomial.html', searchFor: 'binomial', otherPages: ['/courses/a-level-statistics/data-set.html', '/courses/a-level-statistics/glossary.html', '/courses/a-level-statistics/key/binomial.html'] },
  { app: 'mech', home: '/courses/a-level-mechanics/', topic: '/courses/a-level-mechanics/suvat.html', searchFor: 'acceleration', otherPages: ['/courses/a-level-mechanics/glossary.html', '/courses/a-level-mechanics/key/suvat.html'] },
  { app: 'further', home: '/courses/further-pure/', topic: '/courses/further-pure/maclaurin.html', searchFor: 'Maclaurin', otherPages: ['/courses/further-pure/key/maclaurin.html'] },
  { app: 'fstats', home: '/courses/further-statistics/', topic: '/courses/further-statistics/arrangements-selections.html', searchFor: 'arrangements', otherPages: ['/courses/further-statistics/boards.html', '/courses/further-statistics/glossary.html', '/courses/further-statistics/tables.html', '/courses/further-statistics/key/arrangements-selections.html'] },
  { app: 'fmech', home: '/courses/further-mechanics/', topic: '/courses/further-mechanics/centre-of-mass-integration.html', searchFor: 'centre of mass', otherPages: ['/courses/further-mechanics/boards.html', '/courses/further-mechanics/glossary.html', '/courses/further-mechanics/key/centre-of-mass-integration.html'] },
  { app: 'beyond', home: '/courses/beyond/', topic: '/courses/beyond/habit-read-question.html', searchFor: 'question', otherPages: ['/courses/beyond/how-to-use.html', '/courses/beyond/glossary.html', '/courses/beyond/key/habit-read-question.html', '/courses/beyond/papers/habits-guided-sample.html', '/courses/beyond/papers/habits-open-sample.html', '/courses/beyond/key/papers/habits-open-sample.html'] },
  { app: 'starters', home: '/starters/', otherPages: ['/starters/1.html'] },
  { app: 'games', home: '/games/', otherPages: ['/games/target-number.html', '/games/magic-square.html'] },
  { app: 'bigideas', home: '/big-ideas/', otherPages: ['/big-ideas/odd-numbers.html', '/big-ideas/odd-plus-odd.html', '/big-ideas/infinite-primes.html'] },
  { app: 'university', home: '/university/', topic: '/university/foundations.html', searchFor: 'proof', otherPages: ['/university/what-changes.html', '/university/map.html', '/university/glossary.html'] },
  { app: 'graph-sketcher', home: '/graph-sketcher/', otherPages: [] },
  { app: 'site', home: '/', otherPages: ['/courses/', '/introduction.html', '/parents.html', '/teachers.html', '/404.html'] },
];
