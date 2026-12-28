// Interest trails (/big-ideas/trail-<id>.html): one interest followed through every course, from primary school to
// A level and beyond (docs/maths-everywhere-plan.md, part two, stage F2). This is the one list of the trails.
//
// A trail's heading is held here and in trail-<id>.html (test-unit/big-ideas-trails.test.mjs checks they agree).
// A trail's questions are never typed here. scripts/build-big-ideas-trails.mjs finds every course question tagged with
// the trail's context (`data-context`, src/site/contexts.mjs) and lists the pages they are on, level by level. What is
// typed here is the invitation: for a level, one question to try (`tastes`), which must be the exact words of a tagged
// question on the page it names, so it can never drift from the course; and the idea underneath (`idea`).
//
// Rules: a trail needs tagged questions at three levels or more, or the build stops. No brand, club, game or player
// names. Every claim in `idea` is checked by someone other than its author. Text is HTML-safe plain text (entities are
// fine; no tags, no links). Each trail has its own page source, trail-<id>.html, with its heading and opening lines.

/**
 * The levels of a trail, youngest first, and the courses each one draws on.
 * @type {readonly { id: string, name: string, courses: readonly string[] }[]}
 */
export const TRAIL_LEVELS = [
  { id: 'primary', name: 'Ages 7 to 11', courses: ['ks2'] },
  { id: 'lower-secondary', name: 'Ages 11 to 14', courses: ['ks3'] },
  { id: 'gcse', name: 'GCSE', courses: ['gcse'] },
  {
    id: 'a-level',
    name: 'A level and beyond',
    courses: ['a-level', 'a-level-statistics', 'a-level-mechanics', 'further-pure', 'further-statistics', 'further-mechanics', 'beyond', 'university'],
  },
];

/** What a reader calls each course. */
export const TRAIL_COURSE_NAMES = {
  ks2: 'KS2',
  ks3: 'KS3',
  gcse: 'GCSE',
  'a-level': 'A-level Pure',
  'a-level-statistics': 'A-level Statistics',
  'a-level-mechanics': 'A-level Mechanics',
  'further-pure': 'Further Pure',
  'further-statistics': 'Further Statistics',
  'further-mechanics': 'Further Mechanics',
  beyond: 'Beyond A-level',
  university: 'University Maths',
};

/**
 * @typedef {object} Taste
 * @property {string} page  The course page the question is on, such as "gcse/compound-measures".
 * @property {string} text  The question's own words, exactly.
 * @property {string} [where]  A line to help find or answer it on its page, when it is far down or has replies to choose from.
 *
 * @typedef {object} Trail
 * @property {string} id        The page is /big-ideas/trail-<id>.html.
 * @property {string} context   An id from src/site/contexts.mjs.
 * @property {string} interest  What a reader calls it, as the start of a sentence.
 * @property {string} about     The same, inside a sentence: "questions about cycling".
 * @property {string} heading   The page's main heading (also in trail-<id>.html).
 * @property {string} description  For search engines and link previews.
 * @property {Readonly<Record<string, Taste>>} tastes  One question to try, by level id. A level may have none.
 * @property {{ title: string, text: string, page?: string }} idea  The pure idea underneath; `page` is a Big Ideas page id.
 */

/** @type {readonly Trail[]} */
export const TRAILS = [
  {
    id: 'cycling',
    context: 'cycling',
    interest: 'Cycling',
    about: 'cycling',
    heading: 'Cycling: follow it through the maths',
    description: 'From the mean distance of three rides to the power a rider needs on a hill: questions about cycling in the courses, from primary school to A level.',
    tastes: {
      primary: { page: 'ks2/y6-mean', text: 'A cyclist rides 16 km, 21 km and 29 km on three days. What is the mean distance in km each day?' },
      'lower-secondary': { page: 'ks3/y9-rates-of-change', text: 'Leo and Priya start 90 km apart and cycle towards each other, Leo at 14 km per hour and Priya at 16 km per hour. A swallow flies to and fro between them at 25 km per hour until they meet. How far does the swallow fly, in kilometres?', where: 'It is near the end of the page, under &ldquo;Push it!&rdquo;.' },
      gcse: { page: 'gcse/compound-measures', text: 'A cyclist rides 36 km in 1 hour 30 minutes. What is her average speed in km/h?' },
      'a-level': { page: 'further-mechanics/power', text: 'A cyclist keeps the same driving force while she speeds up from 4 metres per second to 8 metres per second. What happens to the power she is producing?' },
    },
    idea: {
      title: 'A number that every wheel shares',
      text: 'Measure across a wheel, then roll it one full turn. The distance it rolls is always a little more than 3 times the distance across, whether the wheel is on a toy or a lorry. That number is &pi;. It cannot be written exactly as a fraction, and its digits go on for ever with no repeating block.',
    },
  },
  {
    id: 'football',
    context: 'football',
    interest: 'Football',
    about: 'football',
    heading: 'Football: follow it through the maths',
    description: 'From a footballer&rsquo;s mean goals a match to the flight of a kicked ball: questions about football in the courses, from primary school to A level.',
    tastes: {
      primary: { page: 'ks2/y6-mean', text: 'A footballer scores a mean of 2 goals a match over 6 matches. How many goals did he score altogether?' },
      gcse: { page: 'gcse/negative-numbers', text: 'A football team has a goal difference of &minus;8. After a win, it goes up by 3. What is the goal difference now?' },
      'a-level': { page: 'a-level-statistics/probability-modelling', text: 'A football match can end in a win, a draw or a loss for the home team. A fan says that the probability of a home win is therefore one third. What is wrong with this model?' },
    },
    idea: {
      title: 'Why a football has 12 pentagons',
      text: 'A classic ball is stitched from pentagons and hexagons. Count the pentagons on any ball made this way, with three panels meeting at every corner, and you get 12. Nobody chose that number: the shapes force it.',
      page: 'football-pentagons',
    },
  },
  {
    id: 'video-games',
    context: 'gaming',
    interest: 'Video games',
    about: 'video games',
    heading: 'Video games: follow them through the maths',
    description: 'From moving a character across a grid to testing a claim about players: questions about video games in the courses, from age 11 to A level.',
    tastes: {
      'lower-secondary': { page: 'ks3/y8-scatter', text: 'A newspaper says: "Teenagers who play more video games get lower marks, so video games lower marks." What is wrong with this?' },
      gcse: { page: 'gcse/percentage-change', text: 'A game starts with 5000 players. The number of players grows by 10% every week. How many players are there after 3 weeks?' },
    },
    idea: {
      title: 'The code behind a colour on a screen',
      text: 'Games and web pages often name a colour with six characters, such as FF8000. They are numbers written in base 16, where the digits run from 0 to 9 and then A to F.',
      page: 'hex-colours',
    },
  },
  {
    id: 'chess',
    context: 'chess',
    interest: 'Chess',
    about: 'chess',
    heading: 'Chess: follow it through the maths',
    description: 'From the squares a knight can reach to a model for rating players: questions where the maths is about the board and the game, from age 11 to A level.',
    tastes: {
      'lower-secondary': { page: 'ks3/y7-coordinates', text: 'Number the columns of a chessboard 1 to 8 and the rows 1 to 8. Then a pair of numbers names each square: (4, 8) means column 4, row 8. A knight moves 2 squares along a row or a column, then 1 square at right angles to that. A knight is on (7, 6). How many different squares can it move to?', where: 'It is the last question on the page, under &ldquo;Push it!&rdquo;.' },
      gcse: { page: 'gcse/probability-basics', text: 'In chess, a rook attacks every other square in its own row and its own column. A rook stands on one square of an empty 8 by 8 board. A second piece is put at random on one of the other 63 squares. What is the probability that the rook attacks it? Give your answer as a fraction, like 3/10.', where: 'It is the last question on the page, under &ldquo;Push it!&rdquo;.' },
      'a-level': { page: 'a-level/series-geometric', text: 'In an old story, rice is put on the 64 squares of a chessboard. The first square gets 1 grain, the second gets 2, the third gets 4, and the number keeps doubling. How many more grains are on the 64th square than on the other 63 squares put together? Type only the number.', where: 'It is the last question on the page, under &ldquo;Push it!&rdquo;.' },
    },
    idea: {
      title: 'Can dominoes cover the board?',
      text: 'Cut two opposite corners off a chessboard. 62 squares are left, and a domino covers 2, so it looks as if 31 dominoes should fit. Do they? One small idea settles it.',
      page: 'dominoes-board',
    },
  },
  {
    id: 'medicine',
    context: 'medicine',
    interest: 'Medicine and health',
    about: 'medicine and health',
    heading: 'Medicine and health: follow them through the maths',
    description: 'From a spoonful of medicine to testing whether a treatment works: questions about medicine and health in the courses, from primary school to A level.',
    tastes: {
      primary: { page: 'ks2/y5-convert-units', text: 'A medicine spoon holds 5 ml. How many spoonfuls make 1 litre?' },
      'a-level': { page: 'a-level-statistics/conditional', text: 'These figures are made up. Treatment A cures 19 of 20 mild cases and 48 of 80 severe cases. Treatment B cures 72 of 80 mild cases and 10 of 20 severe cases. A report says that B is better, because it cures more of its 100 patients. Which is the best reply?', where: 'On the page you choose from a list of replies. It is a long way down the page.' },
    },
    idea: {
      title: 'When the obvious answer about chance is wrong',
      text: 'First guesses about chance are often wrong, in medicine as anywhere. This puzzle about three doors is a famous case: listing every possibility shows what the first guess misses.',
      page: 'three-doors',
    },
  },
];
