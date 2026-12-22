// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>Every whole number above 1 breaks into {term:prime-number|prime numbers} in only one way, if you ignore the order. 360 = 2 &times; 2 &times; 2 &times; 3 &times; 3 &times; 5 = 2&sup3; &times; 3&sup2; &times; 5, and no other set of primes multiplies to make 360. Primes are like the atoms of numbers: everything is built from them.</p>
<p>The {term:prime-factorisation|prime factorisation} can tell you how many factors a number has. Take 12 = 2&sup2; &times; 3. A prime written once has an index of 1. Add 1 to each index and multiply: (2 + 1)(1 + 1) = 6. And 12 has six factors: 1, 2, 3, 4, 6 and 12. The same rule works for every whole number above 1.</p>`,
  next: {
    'y8-powers-indices': `numbers written with powers follow rules when you multiply and divide them.`,
    'y9-surds': `prime factors help you write a root that is not a whole number in a simpler form.`,
  },
  gcse: [
    { id: 'factors-multiples', why: `HCF and LCM with bigger numbers, found from prime factors.` },
    { id: 'surds', why: `prime factors and square numbers help you write a root such as &radic;12 in a simpler exact form.` },
  ],
  subjects: [
    { subject: `Computing`, note: `The hard part of breaking an online secret is splitting a very big number into its primes. A computer finds that slow when the number has hundreds of digits.` },
    { subject: `Chemistry`, note: `Every substance is built from a small set of elements, in the same way that every number is built from primes.` },
  ],
  puzzle: {
    q: `Count the factors of each whole number from 1 to 20. Which numbers have an odd number of factors? What do you notice?`,
    hint: `For 12, write the factors in pairs that multiply to make 12: 1 and 12, 2 and 6, 3 and 4.`,
    a: `1, 4, 9 and 16 have an odd number of factors (1, 3, 3 and 5). Every other number up to 20 has an even number. They are the square numbers. Factors come in pairs that multiply to make the number. A pair only breaks when both partners are the same, as in 4 &times; 4 = 16. That number is counted once, so the total is odd.`,
  },
};
