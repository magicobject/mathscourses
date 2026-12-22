// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>The {term:prime-number|primes} never run out. However big a prime you find, there is a bigger one. Mathematicians have known this for a very long time.</p>
<p>Primes that are two apart, such as 11 and 13, or 17 and 19, are called twin primes. Nobody has yet shown whether twin primes go on for ever.</p>
<p>The number 1 is not prime. If it were, 6 could be written as 2 &times; 3, and also as 1 &times; 2 &times; 3, and also as 1 &times; 1 &times; 2 &times; 3. Leaving 1 out keeps one clear way to break each number into primes. You will see that in Prime factorisation.</p>`,
  next: {
    'y7-prime-factors': `every whole number above 1 breaks into primes in one way.`,
    'y7-fractions-equiv': `the highest common factor helps you reach the simplest form of a fraction.`,
    'y9-factorise': `you find common factors in algebra too.`,
  },
  gcse: [
    { id: 'factors-multiples', why: `HCF and LCM again, with prime factors and bigger numbers.` },
  ],
  subjects: [
    { subject: `Computing`, note: `Online messages are kept secret using very large primes. Multiplying two big primes is quick for a computer. Finding which two primes were multiplied is very slow.` },
    { subject: `Nature`, note: `Some kinds of cicada in North America come out of the ground every 13 or 17 years. Both are prime numbers.` },
    { subject: `Music`, note: `One drum beats every 3 counts and another every 4 counts. They land together every 12 counts, which is the {term:lcm|lowest common multiple} of 3 and 4.` },
  ],
  puzzle: {
    q: `Find the whole numbers below 50 that have exactly 3 factors. What do you notice about them? Why do you think this happens?`,
    hint: `List the factors of 4, 6, 9 and 10. Which of them have exactly 3?`,
    a: `4 has the factors 1, 2 and 4. 9 has 1, 3 and 9. 25 has 1, 5 and 25. 49 has 1, 7 and 49. They are the squares of prime numbers. A prime p has only the factors 1 and p. Its square has those two and p &times; p as well, which makes 3.`,
  },
};
