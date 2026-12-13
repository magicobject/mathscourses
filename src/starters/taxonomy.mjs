// The two ways a teacher can look for a lesson starter (docs/starters.md):
//  - by the MATHS it practises (so a statistics lesson can pick a starter that practises statistics), and
//  - by the THEME of its story (people, history, nature, art, medicine and so on).
// One source of truth: scripts/build-starters.mjs, the starters page's filters and the tests all read these lists.

/** What a starter's task practises. A starter names one to three of these. */
export const MATHS_TOPICS = /** @type {const} */ ({
  number: 'Number',
  algebra: 'Algebra',
  ratio: 'Ratio, proportion and rates',
  geometry: 'Geometry and measures',
  probability: 'Probability',
  statistics: 'Statistics and data',
  sequences: 'Sequences and patterns',
  logic: 'Logic and proof',
});

/** What a starter's story is about. A starter has exactly one. */
export const THEMES = /** @type {const} */ ({
  lives: 'Mathematicians’ lives',
  history: 'Maths in history',
  science: 'Science and medicine',
  nature: 'Maths in nature',
  arts: 'Art, music and design',
  tech: 'Codes and computers',
  everyday: 'Sport, money and everyday life',
  mistakes: 'When maths went wrong',
  puzzles: 'Puzzles and paradoxes',
  prizes: 'Prizes and great problems',
});

/** The youngest stage the task suits. Every story is written to suit Key Stage 3 (owner decision, 13 Dec 2026). */
export const LEVELS = /** @type {const} */ ({
  ks3: 'KS3 and up',
  gcse: 'GCSE and up',
  alevel: 'A level',
});

/**
 * Interactive boxes a starter can ask for with `interactive: '<name>'`. scripts/build-starters.mjs renders the box after
 * "Have a go" and loads its script; the script must send nothing anywhere and fetch nothing from another site.
 */
export const INTERACTIVES = /** @type {const} */ ({
  'dice-waltz': { script: 'js/dice-waltz.mjs', css: 'css/dice-waltz.css' },
});
