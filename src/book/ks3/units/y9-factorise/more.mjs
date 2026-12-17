// "I want to know more" panel for Factorising (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A picture shows why {nb:x&sup2; + 5x = x(x + 5)}. Draw a rectangle that is x units high and x + 5 units wide. Cut it into a square, x by x, and a rectangle, x by 5. The areas are {nb:x&sup2;} and {nb:5x}, and together they make the whole rectangle. Factorising finds the sides of a rectangle when you know its area.</p>
<p>A product written as brackets can also tell you when it equals zero. If two numbers multiply to make 0, at least one of them must be 0. So {nb:x(x + 5) = 0} means that x = 0 or x + 5 = 0, which gives x = 0 or x = &minus;5. At GCSE this is how many equations with x&sup2; in them are solved, and it is the reason factorising is so useful.</p>`,
  next: {
    'y9-ready-gcse': `a check across the GCSE course's first step, with links to every GCSE topic it leads into.`,
  },
  gcse: [
    { id: 'quadratic-equations', why: `factorising is a main way to solve equations with an x&sup2; term.` },
    { id: 'algebraic-fractions', why: `cancelling common factors in the numerator and the denominator of a fraction made of expressions.` },
  ],
  subjects: [
    { subject: `Science`, note: `A formula such as {nb:s = ut + &frac12;at&sup2;} can be tidied by taking out a common letter, which makes it easier to see how the variables work together.` },
    { subject: `Design and technology`, note: `Finding the dimensions of a box, tile or shelf from its area uses the same idea of splitting an area into side lengths.` },
    { subject: `Computing`, note: `A program that has to do the same calculation on many items runs faster when a common factor is taken out once instead of repeated.` },
  ],
  puzzle: {
    q: `Factorise {nb:n&sup2; + n}. Then use your answer to explain why {nb:n&sup2; + n} is always an even number, whatever whole number n is.`,
    hint: `Take out the common factor n. You are left with two whole numbers next to each other. What do you know about two neighbouring whole numbers?`,
    a: `{nb:n&sup2; + n = n(n + 1)}. The numbers n and n + 1 are next to each other, so one of them is even, and an even number times any whole number is even. So {nb:n&sup2; + n} is always even. For example, when n = 7 it is 49 + 7 = 56.`,
  },
};
