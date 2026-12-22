// "I want to know more" panel for Problem-solving projects (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A pattern that fits the first few cases can still break. Place some points around a circle and join every pair with a straight line, so that no three lines cross at the same point. Count the regions the lines cut the circle into. With 1, 2, 3, 4 and 5 points the counts are 1, 2, 4, 8 and 16, which looks like doubling each time. With 6 points the count is 31, not 32. The pattern was a coincidence for small cases.</p>
<p>This is why mathematicians separate a <em>conjecture</em> from a <em>proof</em>. Looking for patterns is how new ideas start, and testing them is how you find out whether they hold. A proof is what is left when an idea has been shown to work for every case.</p>`,
  subjects: [
    { subject: 'Science', note: 'A scientist looks for a pattern in results, writes a rule, then tests it with a new experiment. A rule that fails a careful test has to change.' },
    { subject: 'Computing', note: 'Testing a program on many inputs can find faults, but a program that passes every test might still fail on an input nobody tried. This is the same lesson as one counter-example.' },
    { subject: 'Design and technology', note: 'A designer builds a model, such as a formula for the cost of a product, and checks it against real prices. If it stops fitting for large amounts, the model needs to change.' },
  ],
  next: {
    'y9-ready-gcse': 'a short check of the whole of Years 7 to 9 shows which topics to look at again before the GCSE course.',
  },
  puzzle: {
    q: 'Some whole numbers can be written as the sum of two or more consecutive positive whole numbers, such as {nb:9 = 4 + 5} and {nb:9 = 2 + 3 + 4}. Try every number from 1 to 16. Which numbers cannot be written this way? Make a conjecture about which numbers can never be written this way, and try to explain why.',
    hint: 'Any odd number bigger than 1 is the sum of two consecutive numbers. For the even numbers, try three, four or five consecutive numbers in a row.',
    a: 'Every odd number from 3 up is the sum of two consecutive numbers, such as {nb:7 = 3 + 4} and {nb:15 = 7 + 8}. The even numbers 6, 10, 12 and 14 also work: {nb:6 = 1 + 2 + 3}, {nb:10 = 1 + 2 + 3 + 4}, {nb:12 = 3 + 4 + 5} and {nb:14 = 2 + 3 + 4 + 5}. The ones that cannot be written this way with positive whole numbers are 1, 2, 4, 8 and 16. These are the powers of 2, and the conjecture is that a power of 2 never works. Here is why. If you add k consecutive positive whole numbers, twice the total is k times (first number + last number). The two numbers in that product differ by an odd number, so one of them is odd, and both are bigger than 1. Twice a power of 2 has no odd factor bigger than 1, so it cannot be made this way. Any number that is not a power of 2 has an odd factor bigger than 1, and that factor can be used to build a sum, so the conjecture holds both ways.',
  },
};
