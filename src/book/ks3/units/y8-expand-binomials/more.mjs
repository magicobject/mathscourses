// "I want to know more" panel for Expanding two brackets (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Some pairs of brackets give a very neat answer. Expand {nb:(x + 5)(x &minus; 5)}. The grid gives {nb:x<sup>2</sup> &minus; 5x + 5x &minus; 25}. The two middle terms cancel, so the answer is {nb:x<sup>2</sup> &minus; 25}. It is one square taken away from another.</p>
<p>The same idea gives a mental maths trick. To work out {nb:52 &times; 48}, write it as {nb:(50 + 2)(50 &minus; 2)}. By the pattern this is {nb:50<sup>2</sup> &minus; 2<sup>2</sup> = 2,500 &minus; 4 = 2,496}.</p>
<p>The trick works when the two numbers are the same distance either side of a number that is easy to square.</p>`,
  next: {
    'y9-algebra-proof': 'expanding lets you show that a pattern works for every number, not only the ones you try.',
    'y9-factorise': 'factorising an expression with {nb:x<sup>2</sup>} in it is expanding two brackets run backwards.',
    'y9-quadratic-graphs': 'an expression with {nb:x<sup>2</sup>} in it, like the ones you get here, makes a curved graph called a {term:parabola}.',
  },
  gcse: [
    { id: 'quadratic-equations', why: 'expanding two brackets, then factorising to solve equations that have an {nb:x<sup>2</sup>} term.' },
  ],
  subjects: [
    { subject: 'Business studies', note: 'If a shop raises its price by x pence and sells fewer items, the money it takes in is a price bracket multiplied by a number-sold bracket. Expanding makes it easier to see how the income changes with x.' },
    { subject: 'Computing', note: 'If a program makes a rectangle wider by a and taller by b, the new area is {nb:(w + a)(h + b)}, where w and h are the old width and height.' },
    { subject: 'Science', note: 'A metal sheet gets a little longer and a little wider when it is heated, so its new area is a product of two brackets.' },
  ],
  puzzle: {
    q: 'Write the numbers 1 to 100 in a square, 10 to a row, like a hundred square. Pick any block of 4 numbers, 2 across and 2 down, for example 12, 13, 22, 23. Multiply the two numbers on each diagonal and find the difference between the two answers. Try three different blocks. What do you notice? Then try a block that is 3 across and 3 down, using the four corner numbers. Use algebra to explain both results.',
    hint: 'Call the smallest number in the block n. The other numbers in a 2 by 2 block are {nb:n + 1}, {nb:n + 10} and {nb:n + 11}.',
    a: 'In the block 12, 13, 22, 23, the diagonals give {nb:12 &times; 23 = 276} and {nb:13 &times; 22 = 286}. The difference is 10. It is 10 for every block of 4. With n as the smallest number, the diagonals are {nb:n(n + 11) = n<sup>2</sup> + 11n} and {nb:(n + 1)(n + 10) = n<sup>2</sup> + 11n + 10}. The {nb:n<sup>2</sup> + 11n} part is the same in both, so the difference is always 10. For a 3 by 3 block, the corners are n, {nb:n + 2}, {nb:n + 20} and {nb:n + 22}. Then {nb:n(n + 22) = n<sup>2</sup> + 22n} and {nb:(n + 2)(n + 20) = n<sup>2</sup> + 22n + 40}, so the difference is 40.',
  },
};
