// "I want to know more" panel for Algebraic reasoning (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A rule can pass hundreds of tests and still fail. Try {nb:n&sup2; + n + 41}. When n is 0, 1, 2 and so on up to 39, the answer is a prime number every time. It is tempting to believe it always works. Then {nb:n = 40} gives 1681, which is 41 &times; 41, so it is not prime. One counter-example is enough to end the rule, however many examples came before it.</p>
<p>Some rules have been tested by computers on enormous numbers and still have no proof. One is the idea that every even number bigger than 2 is the sum of two prime numbers. So far no counter-example has been found, but until someone writes a proof, it stays an idea and is not a fact. Algebra is the tool that can turn &quot;it worked so far&quot; into &quot;it always works&quot;.</p>`,
  next: {
    'y9-investigations': `open problems where you spot a pattern, then test it and try to explain why it works.`,
  },
  gcse: [
    { id: 'algebraic-fractions', why: `simplifying fractions made from expressions by factorising.` },
    { id: 'quadratic-equations', why: `expanding, factorising and solving equations that contain n&sup2;.` },
  ],
  subjects: [
    { subject: `Computing`, note: `Some programmers prove that a procedure always works, because testing a few cases cannot cover every possible input. This matters most for software in aircraft, medical equipment and banking.` },
    { subject: `Science`, note: `A scientist can show that a law fits many experiments, but a single reliable experiment that disagrees means the law must change. This is like a counter-example.` },
    { subject: `Everyday life`, note: `Card and number tricks often work because of algebra. The trick works for every starting number, which is why it never fails.` },
  ],
  puzzle: {
    q: `Pick a two-digit number, reverse its digits, and subtract the smaller number from the larger. For example, 53 and 35 give 18. Try some more, then use algebra to show why the answer is always a multiple of 9. Use a for the tens digit and b for the ones digit.`,
    hint: `The number with tens digit a and ones digit b is worth 10a + b. What is the reversed number worth? Then subtract and take out a common factor.`,
    a: `Examples: 82 &minus; 28 = 54, and 61 &minus; 16 = 45. Both are multiples of 9. With tens digit a and ones digit b, the number is {nb:10a + b} and the reversed number is {nb:10b + a}. If a is the larger digit, the difference is {nb:(10a + b) &minus; (10b + a) = 9a &minus; 9b = 9(a &minus; b)}. This is 9 times a whole number, so it is always a multiple of 9. If both digits are the same, the answer is 0, which is also a multiple of 9.`,
  },
};
