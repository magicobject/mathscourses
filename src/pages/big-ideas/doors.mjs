// "Start from what you like" (/big-ideas/what-do-you-like.html): the one list of its doors and hooks
// (docs/maths-everywhere-plan.md, stage E3). scripts/build-big-ideas-doors.mjs fills the built page from it.
//
// Every claim and answer must be checked by someone other than its author, and no question may repeat a worked example
// on the topic page or in the story it links to. Text is HTML-safe plain text (entities are fine; no tags, no links).

/**
 * @typedef {object} Hook
 * @property {string} title     A short heading.
 * @property {string} question  Something to guess or try first.
 * @property {string} answer    Shown only when the reader asks; it says why.
 * @property {string} topic     The course topic it leads to, such as "ks3/y7-averages".
 * @property {string} [story]   A lesson starter's slug.
 */

/** @type {readonly { id: string, context: string, interest: string, hooks: readonly Hook[] }[]} */
export const DOORS = [
  {
    id: 'video-games',
    context: 'gaming',
    interest: 'Video games',
    hooks: [
      {
        title: 'The rare drop',
        question: 'A rare item drops 1 time in 10, and each go is separate. You have 2 goes. What is the chance of getting it at least once?',
        answer: '19 in 100, not 20 in 100. You miss both times in 9/10 &times; 9/10 = 81/100 of cases, so you get it in the other 19.',
        topic: 'ks3/y9-combined-events',
      },
      {
        title: 'Half way to the portal',
        question: 'Your ship is at (2, 3) and a star is at (10, 9). A portal opens exactly half way between them. Where is it?',
        answer: '(6, 6). Half way from 2 to 10 is 6, and half way from 3 to 9 is 6.',
        topic: 'ks3/y7-coordinates',
      },
      {
        title: 'Levelling up',
        question: 'Level 1 needs 100 points, and each level needs double the points of the one before. Guess first: how many does level 10 need?',
        answer: '51 200 points. You double 9 times, and 100 &times; 2&#8313; = 100 &times; 512.',
        topic: 'ks3/y8-powers-indices',
        story: 'chessboard-wheat-legend',
      },
    ],
  },
  {
    id: 'sport',
    context: 'sport',
    interest: 'Sport',
    hooks: [
      {
        title: 'The time you need',
        question: 'Your last four 100 m times were 14.2, 13.9, 14.6 and 13.9 seconds. What must you run next for the mean of all five to be 14.0 seconds?',
        answer: '13.4 seconds. Five times with a mean of 14.0 add up to 70. The first four add up to 56.6, and 70 &minus; 56.6 = 13.4.',
        topic: 'ks3/y7-averages',
      },
      {
        title: 'Pick a penalty taker',
        question: 'One player has scored 9 penalties out of 11. Another has scored 17 out of 22. Who has the better record?',
        answer: 'The first. 9 out of 11 is the same as 18 out of 22, which beats 17 out of 22. A short record can still mislead, so more penalties would tell you more.',
        topic: 'ks3/y7-fractions-equiv',
        story: 'penalty-shootout-probability',
      },
      {
        title: 'The outside lane',
        question: 'One bend of a running track is half a circle. You run round it 2 m further out than your friend. How much further do you run on that bend?',
        answer: 'About 6.3 m. A half circle with a radius 2 m bigger is &pi; &times; 2 m longer, whatever the size of the bend. That is why the start lines are staggered.',
        topic: 'ks3/y8-area-circles',
      },
    ],
  },
  {
    id: 'music',
    context: 'music',
    interest: 'Music',
    hooks: [
      {
        title: 'How long is the song?',
        question: 'A song goes at 120 beats a minute, with 4 beats in a bar, and it has 90 bars. How many minutes does it last?',
        answer: '3 minutes. 90 bars of 4 beats is 360 beats, and 360 &divide; 120 = 3.',
        topic: 'ks3/y8-compound-units',
      },
      {
        title: 'Shorten the string',
        question: 'A guitar string rings along 65 cm. You press it so that only three fifths of it rings, and the note goes up. How long is the ringing part now?',
        answer: '39 cm. A fifth of 65 cm is 13 cm, so three fifths is 39 cm. Simple fractions of a string give notes that sound well together.',
        topic: 'ks3/y7-fractions-calc',
        story: 'pythagoras-string-ratios',
      },
      {
        title: 'Three octaves up',
        question: 'Going up one octave doubles how fast a string shakes. An A shakes 440 times a second. How fast is the A three octaves higher?',
        answer: '3520 times a second: 440, then 880, then 1760, then 3520.',
        topic: 'ks3/y7-sequences',
        story: 'piano-twelve-notes-twelfth-root',
      },
    ],
  },
  {
    id: 'animals',
    context: 'animals',
    interest: 'Animals and nature',
    hooks: [
      {
        title: 'The giant mouse',
        question: 'Imagine a mouse grown to 3 times as long, 3 times as wide and 3 times as tall. How many times as heavy would you expect it to be?',
        answer: 'About 27 times, because 3 &times; 3 &times; 3 = 27. A slice across its leg has only 3 &times; 3 = 9 times the area, so each bit of leg carries 3 times the load.',
        topic: 'ks3/y8-enlargement',
        story: 'why-there-are-no-giant-ants',
      },
      {
        title: 'Counting snails you cannot find',
        question: 'You catch 20 snails, mark them and let them go. Later you catch 30, and 6 of those are marked. About how many snails live there?',
        answer: 'About 100. 6 out of 30 is one fifth, so the 20 marked snails are probably about one fifth of them all. It is an estimate, and it assumes the marked snails mixed back in.',
        topic: 'ks3/y8-direct-proportion',
        story: 'capture-recapture-counting-fish',
      },
      {
        title: 'The roomiest run',
        question: 'You have 24 m of fencing for a rectangle where rabbits can run. A long wall makes one side, so you fence only the other three. Which sides give them the most space?',
        answer: '12 m along the wall and 6 m out from it, with 72 m&sup2;. A square 8 m by 8 m gives only 64, and 10 m along by 7 m out gives 70.',
        topic: 'ks3/y7-perimeter-area',
        story: 'honeycomb-hexagons',
      },
    ],
  },
  {
    id: 'space',
    context: 'space',
    interest: 'Space',
    hooks: [
      {
        title: 'How far is the Moon?',
        question: 'Light travels about 300 000 km every second and takes about 1.3 seconds to reach us from the Moon. About how far away is the Moon?',
        answer: 'About 390 000 km, because 1.3 &times; 300 000 = 390 000. The distance changes through the month, and the average is about 384 000 km.',
        topic: 'ks3/y8-standard-form',
        story: 'romer-io-speed-of-light',
      },
      {
        title: 'Jumping on the Moon',
        question: 'Gravity on the Moon is about one sixth as strong as on Earth. You can jump 30 cm high here. With the same take-off speed, about how high would you go there?',
        answer: 'About 1.8 m, which is 6 times as high. It takes the weaker pull 6 times as long to stop you. A real spacesuit would get in the way.',
        topic: 'ks3/y9-inverse-proportion',
      },
      {
        title: 'The turning Earth',
        question: 'The Earth turns once in about 24 hours. About how many minutes does it take to turn through just 1 degree?',
        answer: 'About 4 minutes. 24 hours is 1440 minutes, and 1440 &divide; 360 = 4. That is why the stars seem to creep across the sky.',
        topic: 'ks3/y7-angles-basic',
        story: 'greenwich-meridian-1884-time-zones',
      },
    ],
  },
  {
    id: 'money',
    context: 'money',
    interest: 'Money and shopping',
    hooks: [
      {
        title: 'Which offer?',
        question: 'You want three of the same T-shirt. One shop has &ldquo;3 for the price of 2&rdquo;. Another takes 30% off each. The price before the offer is the same. Which is cheaper?',
        answer: '&ldquo;3 for 2&rdquo;. You get one in three free, which is about 33% off, a little better than 30%.',
        topic: 'ks3/y7-fdp',
        story: 'sale-discounts-black-friday',
      },
      {
        title: 'Which phone deal?',
        question: 'Deal A costs &pound;60 to start and then &pound;8 a month. Deal B costs &pound;15 a month with nothing to start. After how many months is A the cheaper one?',
        answer: 'From 9 months. After 8 months A has cost &pound;124 and B &pound;120. After 9 months A has cost &pound;132 and B &pound;135.',
        topic: 'ks3/y8-equations-both-sides',
      },
      {
        title: 'Big bottle or small?',
        question: 'Shampoo is &pound;2.32 for 400 ml, or &pound;5.70 for 1 litre. Which gives more for your money?',
        answer: 'The 1 litre bottle, only just. It costs 57p for each 100 ml, and the small one costs 58p.',
        topic: 'ks3/y9-proportion-problems',
      },
    ],
  },
  {
    id: 'codes',
    context: 'codes',
    interest: 'Secret codes',
    hooks: [
      {
        title: 'Crack the word',
        question: 'Each letter of a word was moved 4 places along the alphabet, giving TVMQI. What was the word?',
        answer: 'PRIME. To undo moving 4 places on, move each letter 4 places back, just as you undo adding 4 by taking 4 away. If you did not know the 4, you would have at most 25 shifts to try, so this code is easy to break.',
        topic: 'ks3/y7-solve-linear',
        story: 'caesar-shift-of-three',
      },
      {
        title: 'Find the two primes',
        question: 'Two prime numbers were multiplied to make 221. Which two?',
        answer: '13 and 17. Try each prime in turn: 2, 3, 5, 7 and 11 do not divide 221, but 13 does, and 221 &divide; 13 = 17. With primes hundreds of digits long, this search is so slow that it helps to protect messages on the internet.',
        topic: 'ks3/y7-prime-factors',
        story: 'rsa-two-primes-multiplied',
      },
      {
        title: 'PIN or password?',
        question: 'A PIN has 4 digits. A password has 4 small letters. About how many times as many choices does the password have?',
        answer: 'About 46 times as many. There are 10 000 PINs, and 26 &times; 26 &times; 26 &times; 26 = 456 976 passwords.',
        topic: 'ks3/y8-sample-spaces',
        story: 'passwords-how-many-combinations',
      },
    ],
  },
  {
    id: 'building',
    context: 'building',
    interest: 'Building and inventing',
    hooks: [
      {
        title: 'Measure a tree from the ground',
        question: 'A 1 m stick casts a shadow 2.5 m long. At the same time a tree casts a shadow 35 m long on flat ground. How tall is the tree?',
        answer: '14 m. The tree&rsquo;s shadow is 14 times as long as the stick&rsquo;s, so the tree is 14 times as tall as the stick.',
        topic: 'ks3/y9-similar-triangles',
        story: 'tree-height-from-shadows',
      },
      {
        title: 'Fill the fish tank',
        question: 'A tank is 80 cm long, 35 cm wide and 40 cm tall. How many litres of water fill it to the top?',
        answer: '112 litres. 80 &times; 35 &times; 40 = 112 000 cm&sup3;, and 1000 cm&sup3; make 1 litre.',
        topic: 'ks3/y8-volume-prisms',
      },
      {
        title: 'Gear up',
        question: 'A bicycle&rsquo;s front cog has 48 teeth and its back cog has 16. You turn the pedals once. How many times does the back wheel turn?',
        answer: '3 times. Each turn of the pedals pulls 48 links of chain past, and the back cog turns once for every 16.',
        topic: 'ks3/y7-ratio-intro',
        story: 'tour-de-france-gear-ratios',
      },
    ],
  },
];
