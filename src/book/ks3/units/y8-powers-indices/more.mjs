// "I want to know more" panel for Laws of indices with numbers (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A number can often be written as a {term:power} in more than one way. Take 64. It is {nb:2<sup>6</sup>}, and it is also {nb:4<sup>3</sup>} and {nb:8<sup>2</sup>}. They are all the same number.</p>
<p>The laws of indices work only when the bases match, so a good trick is to change a base to match the others. To work out {nb:4<sup>3</sup> &times; 8<sup>2</sup>}, write both as powers of 2. That gives {nb:2<sup>6</sup> &times; 2<sup>6</sup> = 2<sup>12</sup>}. The same number is {nb:64 &times; 64 = 4,096}.</p>`,
  next: {
    'y8-algebra-indices': 'the same laws work when the base is a letter, so {nb:x<sup>4</sup> &times; x<sup>3</sup>} can be written as one power.',
    'y8-standard-form': 'powers of 10 let you write very large and very small numbers in a short, neat way.',
    'y9-fractional-indices': 'the law for multiplying powers explains what an index such as one half must mean: two of them multiplied give the number itself.',
    'y9-sequences-more': 'a sequence that doubles or trebles each time, such as 3, 9, 27, 81, is a list of powers.',
    'y9-surds': 'a square root is the opposite of a square, and some roots cannot be written as exact decimals.',
  },
  gcse: [
    { id: 'indices', why: 'the same laws, with letters as well as numbers, and with fractional indices and standard form.' },
  ],
  subjects: [
    { subject: 'Computing', note: 'Computer memory is measured in powers of 2. The number {nb:2<sup>10</sup>} is 1,024, which is why a kilobyte is sometimes counted as 1,024 bytes.' },
    { subject: 'Science', note: 'In good conditions, bacteria can double in number again and again. After 10 doublings, one cell has become {nb:2<sup>10</sup>} cells.' },
    { subject: 'Everyday life', note: 'A paper folded in half again and again doubles its layers each time. Four folds make {nb:2<sup>4</sup>} layers.' },
  ],
  puzzle: {
    q: 'The number 16 can be written as {nb:2<sup>4</sup>} and also as {nb:4<sup>2</sup>}. Find every whole number from 2 to 100 that can be written as a power in more than one way. The base must be a whole number and the index must be at least 2. What do the numbers you find have in common?',
    hint: 'List the powers of 2, 3, 4, 5 and so on that are 100 or less. Look for numbers that appear in two of your lists.',
    a: 'There are three: 16, 64 and 81. They are {nb:16 = 2<sup>4</sup> = 4<sup>2</sup>}, {nb:64 = 2<sup>6</sup> = 4<sup>3</sup> = 8<sup>2</sup>} and {nb:81 = 3<sup>4</sup> = 9<sup>2</sup>}. In each case, with the smallest base, the index is 4 or 6, which is not a prime number, so it splits into two whole numbers multiplied together. For example, {nb:2<sup>4</sup> = (2<sup>2</sup>)<sup>2</sup> = 4<sup>2</sup>}, using the rule for a power of a power. A prime index such as 5 cannot be split, so {nb:2<sup>5</sup> = 32} has only one form.',
  },
};
