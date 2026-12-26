// "Why learn this?": what a reader already likes, joined to the maths of one course topic.
// Plan: docs/maths-everywhere-plan.md (stage E1, a pilot on ten topics). This is the one list: a page never types its own.
// scripts/build-course-connections.mjs puts each entry on its built topic page, above "the plan for this unit".
//
// Every claim here must be checkable, and checked by someone other than its author. The text is HTML-safe plain text
// (entities such as &pound; are fine; no tags and no links). `becomes` finishes "This maths can help make you ...".

/**
 * @typedef {object} Connection
 * @property {'ks3' | 'gcse' | 'a-level'} course  The folder under /courses/.
 * @property {string} topic     The topic page's id.
 * @property {string} interest  Finishes "Like ...?".
 * @property {string} context   The interest's id in src/site/contexts.mjs.
 * @property {string} becomes   Who the reader can become better as.
 * @property {string} how       One honest use of this topic, for that person.
 * @property {string} question  A hook to try. It never repeats a worked example of the topic.
 * @property {string} answer    Shown only when the reader asks.
 * @property {string} story     A lesson starter's slug.
 * @property {{ interest: string, context: string, use: string }[]} also  Other doors into the same maths.
 */

/** @type {readonly Connection[]} */
export const CONNECTIONS = [
  {
    course: 'ks3',
    topic: 'y7-factors-primes',
    interest: 'music',
    context: 'music',
    becomes: 'a better musician',
    how: 'When two rhythms of different lengths play together, multiples tell you when they will meet again. That helps you count them, play them and write your own.',
    question: 'A drum hits on every 8th beat and a bell on every 10th beat. They have just sounded together. How many beats until they do it again?',
    answer: '40 beats. It is the lowest number that is a multiple of both 8 and 10.',
    story: 'polyrhythm-lowest-common-multiple',
    also: [
      { interest: 'codes and computers', context: 'codes', use: 'keeping messages private on the internet often relies on very large prime numbers.' },
      { interest: 'animals', context: 'animals', use: 'some cicadas come out every 13 or 17 years. Both are prime, and some scientists think this may help them to avoid enemies.' },
    ],
  },
  {
    course: 'ks3',
    topic: 'y7-data-charts',
    interest: 'news and videos',
    context: 'media',
    becomes: 'much harder to fool',
    how: 'A chart can show true numbers and still give the wrong idea. If you can read the scale, you can catch it.',
    question: 'The scale up the side of a bar chart starts at 70, not at 0. One bar shows 72 and the other shows 80. How many times as tall does the second bar look? Is its number really that many times as big?',
    answer: 'It looks 5 times as tall, because the bars are 2 and 10 units high above 70. But 80 is only 8 more than 72, nowhere near 5 times as big.',
    story: 'gee-whiz-graph-cakes',
    also: [
      { interest: 'history', context: 'history', use: 'Florence Nightingale used diagrams to argue for cleaner, healthier army hospitals.' },
      { interest: 'sport', context: 'sport', use: 'a chart of your times or scores helps you to see whether they are getting better.' },
    ],
  },
  {
    course: 'ks3',
    topic: 'y8-ratio-proportion',
    interest: 'cooking',
    context: 'food',
    becomes: 'a more confident cook',
    how: 'Ratio lets you make a recipe for any number of people and keep it tasting the same.',
    question: 'A curry for 5 people uses 350 g of chickpeas. How many grams do you need for 8 people?',
    answer: '560 g. One person needs 350 &divide; 5 = 70 g, and 8 &times; 70 = 560.',
    story: 'scaling-a-recipe-fannie-farmer',
    also: [
      { interest: 'chemistry', context: 'chemistry', use: 'substances react in fixed proportions, so chemists work out how much of each they need.' },
      { interest: 'art', context: 'art', use: 'to copy a paint colour in a bigger batch, you keep the colours in the same ratio.' },
    ],
  },
  {
    course: 'ks3',
    topic: 'y9-pythagoras',
    interest: 'video games',
    context: 'gaming',
    becomes: 'a better game maker',
    how: 'A game has to know how far apart two things are, to tell whether a shot lands or an enemy can see you. On a flat map, Pythagoras gives the distance.',
    question: 'A coin is 40 steps east and 90 steps north of your character, and you can walk straight to it. Is that 130 steps, or fewer? Draw it with 1 cm for every 10 steps, then measure. About how many steps is it?',
    answer: 'Fewer: about 98 steps. The maths agrees with the drawing: 40&sup2; + 90&sup2; = 1600 + 8100 = 9700, and the square root of 9700 is about 98.5.',
    story: 'pythagoras-theorem-older-than-its-name',
    also: [
      { interest: 'building', context: 'building', use: 'a triangle with sides of 3, 4 and 5 metres has a right angle, which helps to set out a square corner.' },
      { interest: 'maps and walking', context: 'maps', use: 'it gives the straight-line distance when you know how far east and how far north you have to go.' },
    ],
  },
  {
    course: 'gcse',
    topic: 'indices',
    interest: 'electronics',
    context: 'electronics',
    becomes: 'a much better electronics engineer',
    how: 'Digital electronics is built from switches that are on or off. Powers of 2 tell you how many different things a set of them can count or store, so you know how many you need.',
    question: 'One switch can be set in 2 ways. In how many different ways can a row of 12 switches be set?',
    answer: '4096 ways, which is 2&sup1;&sup2;. Each new switch doubles the number of ways.',
    story: 'how-a-computer-adds-in-binary',
    also: [
      { interest: 'biology', context: 'biology', use: 'if one bacterium splits in two, and every new one does the same, the numbers are powers of 2.' },
      { interest: 'space', context: 'space', use: 'standard form makes distances with a dozen or more digits short enough to work with.' },
    ],
  },
  {
    course: 'gcse',
    topic: 'compound-measures',
    interest: 'sport',
    context: 'sport',
    becomes: 'a sharper athlete or coach',
    how: 'Speed is distance divided by time. It lets you compare a sprint, a swim and a bike ride fairly, and plan a pace.',
    question: 'A sprinter runs 100 m in 10 seconds. A car drives at 30 miles per hour. Which is faster? Take 1 mile as 1600 m.',
    answer: 'The car. The sprinter goes 10 m each second. The car goes 30 &times; 1600 = 48 000 m in 3600 seconds, which is about 13 m each second.',
    story: 'cheetah-versus-bolt',
    also: [
      { interest: 'engineering', context: 'engineering', use: 'density and pressure help to decide what a thing should be made of and what will hold it.' },
      { interest: 'travel', context: 'travel', use: 'speed tells you when you will arrive and when you need to set off.' },
    ],
  },
  {
    course: 'gcse',
    topic: 'probability-basics',
    interest: 'games',
    context: 'games',
    becomes: 'a better game designer',
    how: 'Probability tells you how often a lucky drop or a good roll should turn up over many goes, and whether a game is fair.',
    question: 'Each chest has a 1 in 3 chance of holding a rare item, whatever the others hold. You open 2 chests. What is the chance that neither has one?',
    answer: '4 out of 9. Think of 9 goes. The first chest misses in about 6 of them, and the second misses in two thirds of those 6, which is 4. As a sum, 2/3 &times; 2/3 = 4/9.',
    story: 'mozart-dice-waltz-probability',
    also: [
      { interest: 'weather', context: 'weather', use: 'a forecast of a 70% chance of rain is a probability.' },
      { interest: 'medicine', context: 'medicine', use: 'doctors weigh how likely a treatment is to help against how likely it is to harm.' },
    ],
  },
  {
    course: 'gcse',
    topic: 'percentage-change',
    interest: 'money',
    context: 'money',
    becomes: 'better with your own money',
    how: 'Compound interest, price rises and discounts work by multipliers, one after another. Knowing this shows you what a deal really costs.',
    question: 'Trainers cost &pound;50. A sale takes 30% off, then a code takes 20% off the sale price. Is that the same as 50% off?',
    answer: 'No. 30% off makes them &pound;35. Then 20% off &pound;35 is &pound;7, so you pay &pound;28. With 50% off you would pay &pound;25.',
    story: 'compound-interest-bernoulli',
    also: [
      { interest: 'business', context: 'business', use: 'a firm plans for costs that rise by a percentage every year.' },
      { interest: 'nature', context: 'nature', use: 'a population that shrinks by the same percentage each year falls quickly at first, then more slowly.' },
    ],
  },
  {
    course: 'a-level',
    topic: 'exp-modelling',
    interest: 'medicine',
    context: 'medicine',
    becomes: 'a better doctor, nurse or pharmacist',
    how: 'In many cases the amount of a medicine in the body falls by the same fraction in each equal stretch of time. That helps doctors and pharmacists decide when the next dose is due.',
    question: 'In a model, the amount of a medicine in the body halves every 5 hours. What fraction of one dose is left after 20 hours?',
    answer: 'One sixteenth: it halves four times.',
    story: 'carbon-14-half-life',
    also: [
      { interest: 'archaeology', context: 'archaeology', use: 'carbon-14 halves about every 5730 years, and this is used to date wood, bone and cloth.' },
      { interest: 'biology', context: 'biology', use: 'the early growth of a colony of cells can be modelled with an exponential.' },
    ],
  },
  {
    course: 'a-level',
    topic: 'differentiation-applications',
    interest: 'engineering design',
    context: 'engineering',
    becomes: 'a better design engineer',
    how: 'Designers look for the best value: the least material, the lowest cost, the greatest output. Where a smooth quantity is at its best inside its range, its gradient is zero.',
    question: 'An engineer models the fuel a test car uses at x km/h as 0.002x&sup2; &minus; 0.2x + 9 litres for every 100 km, for x from 30 to 110. Which speed uses the least fuel? Try a few speeds first.',
    answer: '50 km/h. The gradient is 0.004x &minus; 0.2, which is zero when x = 50, and the car then uses 5 &minus; 10 + 9 = 4 litres for every 100 km.',
    story: 'drinks-can-shape',
    also: [
      { interest: 'physics', context: 'physics', use: 'a ball thrown upwards is at its highest when its vertical velocity is zero.' },
      { interest: 'economics', context: 'economics', use: 'models of profit are searched for their greatest value in the same way.' },
    ],
  },
];
