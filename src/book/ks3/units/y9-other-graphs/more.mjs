// "I want to know more" panel for Other graphs (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>How fast does {nb:y = 2<sup>x</sup>} grow? Compare it with {nb:y = x&sup2;}. At x = 1 the values are 2 and 1, and at x = 3 they are 8 and 9, so the square is a little ahead. By x = 5 they are 32 and 25, and by x = 8 they are 256 and 64. After x = 4, where both equal 16, the doubling graph stays ahead and pulls away. Folding a sheet of paper in half over and over works the same way: 7 folds would make 128 layers, though a real sheet cannot be folded that many times.</p>
<p>The reciprocal graph {nb:y = k &divide; x} gets closer and closer to both axes without touching them. The graphs of {nb:y = 12 &divide; x} and {nb:y = x&sup2;} do not look alike, but you can always tell them apart from a table: a reciprocal rule turns doubling x into halving y.</p>`,
  next: {
    'y9-inverse-proportion': `the rule y = k &divide; x describes two quantities where one goes up as the other goes down.`,
  },
  gcse: [
    { id: 'functions-graphs', why: `sketching reciprocal and exponential graphs, and moving graphs by changing their rules.` },
  ],
  subjects: [
    { subject: `Science`, note: `Bacteria that split in two at regular intervals follow an exponential pattern, until they run out of food or space.` },
    { subject: `Business`, note: `A taxi or car-hire price that changes at certain times or distances is drawn as a piece-wise graph, with a different rule for each section.` },
    { subject: `Everyday life`, note: `If a trip is 60 miles, the time taken is 60 divided by the speed. That is a reciprocal rule, and a faster speed means a shorter time.` },
  ],
  puzzle: {
    q: `For {nb:y = 12 &divide; x}, work out y for each whole number x from 1 to 12. For which x is y also a whole number? What do you notice about each pair of values?`,
    hint: `Make a table of x and y first. Then multiply each x by its y and see what happens.`,
    a: `y is a whole number when x is 1, 2, 3, 4, 6 and 12, and the matching y-values are 12, 6, 4, 3, 2 and 1. These x-values are the factors of 12. Every pair multiplies to 12, since {nb:x &times; y = 12} is what {nb:y = 12 &divide; x} says. So the pairs come in matching couples, such as 3 and 4, and the table reads the same backwards.`,
  },
};
