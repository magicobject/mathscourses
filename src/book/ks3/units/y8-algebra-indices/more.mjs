// "I want to know more" panel for Indices in algebra (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>You can check a simplified answer by putting a number in for the letter. Take {nb:x<sup>6</sup> &divide; x<sup>2</sup> = x<sup>4</sup>}. Put in {nb:x = 2}. The left side is {nb:64 &divide; 4 = 16} and the right side is {nb:2<sup>4</sup> = 16}. They match. If you had wrongly written {nb:x<sup>3</sup>}, you would get 8, and the check would show the mistake.</p>
<p>Choose a number such as 2 or 3, not 1 or 0. Every power of 1 is 1, so a wrong answer can look right when {nb:x = 1}.</p>
<p>One matching check does not prove a rule for every number. It does catch many slips, and it is quick.</p>`,
  next: {
    'y8-expand-binomials': 'when you multiply two brackets, terms such as {nb:x &times; x} appear, and the laws of indices turn them into {nb:x<sup>2</sup>}.',
  },
  gcse: [
    { id: 'indices', why: 'the same laws, with negative and fractional indices, and with harder expressions.' },
    { id: 'algebra-basics', why: 'collecting like terms and expanding brackets, where powers of letters appear all the time.' },
  ],
  subjects: [
    { subject: 'Science', note: 'In the formula for the energy of a moving object, {nb:E = {frac:1/2} &times; m &times; v<sup>2</sup>}, the speed v is squared. Doubling the speed makes the energy 4 times as big.' },
    { subject: 'Computing', note: 'A spreadsheet uses the symbol ^ for a power, so x squared is written as x^2.' },
    { subject: 'Everyday life', note: 'The area of a square is its side squared, so doubling the side of a square patio makes its area 4 times as big.' },
  ],
  puzzle: {
    q: 'Find whole numbers a and b, both at least 1, so that {nb:x<sup>a</sup> &times; x<sup>b</sup> = x<sup>12</sup>}. Count the pairs, counting a=1, b=11 and a=11, b=1 as the same pair. Then do the same for {nb:(x<sup>a</sup>)<sup>b</sup> = x<sup>12</sup>}. Which kind has more pairs? Which numbers n give only one pair for {nb:(x<sup>a</sup>)<sup>b</sup> = x<sup>n</sup>}?',
    hint: 'For the first kind, the indices are added. For the second kind, they are multiplied. For the last part, try n = 5, 6, 7, 8, 9, 10 and 11 and count the pairs for each.',
    a: 'For the first kind, a and b add to 12: they are 1 and 11, 2 and 10, 3 and 9, 4 and 8, 5 and 7, and 6 and 6. That is 6 pairs. For the second kind, a and b multiply to 12: they are 1 and 12, 2 and 6, and 3 and 4. That is 3 pairs. Adding gives more pairs than multiplying. For {nb:(x<sup>a</sup>)<sup>b</sup> = x<sup>n</sup>}, the pairs are the ways to write n as a multiplication. There is only one pair when n has no factors except 1 and itself, so n is a prime number. The number 1 also gives one pair, {nb:1 &times; 1}.',
  },
};
