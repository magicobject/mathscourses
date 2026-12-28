// "I want to know more": the optional extension panel on a GCSE topic page.
// Plan: docs/gcse-extension-plan.md. Nothing in a panel is needed for the exam.
//
// One entry per topic id. The build (scripts/build.mjs) expands `{know-more}` on the
// topic's page from this entry, and fails on an unknown topic, a missing `next` reason
// for any topic this one unlocks, an unknown link target, or a page and entry that
// do not match (an entry with no `{know-more}` on the page, or the other way round).
//
//   deeper:   HTML paragraphs, one level beyond GCSE. {term:...} shorthands work.
//   next:     { topicId: 'why it builds on this' } for EVERY GCSE topic this one unlocks
//             (unlocks are derived from src/book/topics.mjs, so this is checked, not trusted).
//   also:     other GCSE topics, further on, that use it: [{ id, why }].
//   alevel:   A-level topics it leads to: [{ id, why }]. The A-level course is still a hidden
//             preview, so these are named but not linked until it is public.
//   subjects: where else it turns up: [{ subject, note }]. Every claim must be checkable.
//   puzzle:   { q, a } one optional thing to try, with a worked answer behind a button.
//
// No links to other websites: panels stay inside mathscourses.uk (decision, 29 Nov 2026).
// Every panel goes through the maths accuracy gate (someone other than its author checks it).

export const EXTENSIONS = {
  pythagoras: {
    deeper: `<p>Pythagoras works in three dimensions. The longest straight line inside a box measuring a by b by c is &radic;(a&sup2; + b&sup2; + c&sup2;): the theorem used twice.</p>
<p>It also gives the distance between two points on a grid. Mark every point exactly r from the origin and you draw a circle, so that circle's equation is x&sup2; + y&sup2; = r&sup2;.</p>
<p>There are infinitely many {term:pythagorean-triple|Pythagorean triples}, but no positive whole numbers fit a&sup3; + b&sup3; = c&sup3;, or any whole-number power above 2. That is Fermat's Last Theorem: it took more than 350 years to prove, until Andrew Wiles finished the proof in 1994.</p>`,
    next: {
      'circle-theorems': 'a tangent meets a radius at a right angle, so Pythagoras finds a missing length.',
      trigonometry: 'the same right-angled triangles, with the angles brought in.',
      solids: 'the slant height of a cone comes from a right-angled triangle inside it.',
      'three-d-pythagoras-trig': 'the same theorem, used twice, finds the longest line inside a box.',
      'circle-equation': 'the distance from the origin to a point is Pythagoras, and it gives the equation x&sup2; + y&sup2; = r&sup2; of a circle.',
      surds: 'a side found with Pythagoras is often a square root that is not a whole number, such as &radic;8, and surds let you keep it exact.',
      vectors: 'the length of a vector is found with Pythagoras, because its two components are the two shorter sides of a right-angled triangle.',
      'constructions-loci': 'a distance across a drawing, such as the diagonal of a rectangle or the height of an isosceles triangle, is often found with Pythagoras.',
    },
    also: [
      { id: 'sine-cosine-rules', why: 'the cosine rule is Pythagoras for any triangle; at 90 degrees its extra term is zero.' },
    ],
    alevel: [
      { id: 'circles', why: 'the equation of a circle with any centre comes from the distance between two points.' },
      { id: 'trig-identities', why: 'sin²θ + cos²θ = 1 is Pythagoras in the unit circle (radius 1).' },
      { id: 'vectors-3d', why: 'distances in space use Pythagoras in three dimensions.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'Two forces at right angles, for example 3 newtons and 4 newtons, combine into one force of 5 newtons.' },
      { subject: 'Building', note: 'Builders mark out 3, 4 and 5 lengths (or 60, 80 and 100 centimetres) to check that a corner is square.' },
      { subject: 'Geography', note: 'Walk 3 kilometres east and then 4 kilometres north, and on a map you are 5 kilometres from where you started.' },
    ],
    puzzle: {
      q: 'A box is 3 cm by 4 cm by 12 cm. How long is the longest straight stick that fits inside it?',
      a: 'Across the floor: 3&sup2; + 4&sup2; = 25, so the floor diagonal is 5 cm. Then up to the far top corner: 5&sup2; + 12&sup2; = 25 + 144 = 169, and &radic;169 = 13. The stick can be 13 cm long. In one step: &radic;(3&sup2; + 4&sup2; + 12&sup2;) = &radic;169 = 13.',
    },
  },

  fractions: {
    deeper: `<p>Every fraction is a decimal that either stops or repeats for ever. 1/4 = 0.25 stops; 1/3 = 0.333... and 1/7 = 0.142857142857... repeat. A fraction in its simplest form gives a stopping decimal exactly when its denominator has no prime factors except 2 and 5.</p>
<p>Some numbers cannot be written as a fraction at all. &radic;2 and &pi; are like this: their decimals go on for ever without repeating. They are called {term:irrational} numbers.</p>
<p>Between any two different fractions there is always another one: their mean is halfway between them. So there is no "next" fraction after 1/2, unlike the whole numbers, where 3 comes straight after 2.</p>
<p>The ancient Egyptians wrote fractions as sums of different unit fractions (fractions with a numerator of 1). For example, 3/4 = 1/2 + 1/4.</p>`,
    next: {
      'solving-equations': 'some equations have fractions in them, and you clear the fractions by multiplying both sides by the denominator.',
      percentages: 'a percentage is a fraction out of 100.',
      ratio: 'each part of a ratio is a fraction of the whole.',
      'coordinates-graphs': 'a gradient is rise divided by run, so it is often a fraction, such as 2/3.',
      'rearranging-formulae': 'many formulae have fractions in them, and the same rules apply.',
      'probability-basics': 'probabilities can be written as fractions from 0 to 1, and you add and multiply them.',
      'algebraic-fractions': 'the same rules, with letters as well as numbers.',
      'circle-equation': 'the gradients of radii and tangents are fractions, and the tangent gradient is the negative reciprocal of the radius gradient.',
      surds: 'a fraction with a surd below the line, such as 1/&radic;2, is rewritten so the surd is above it instead.',
    },
    also: [],
    alevel: [
      { id: 'algebraic-fractions', why: 'partial fractions run adding fractions backwards, splitting one fraction into simpler ones.' },
      { id: 'integration-fractions', why: 'splitting a fraction this way is what lets you integrate it.' },
    ],
    subjects: [
      { subject: 'Music', note: 'A note an octave higher vibrates twice as fast, a ratio of 2 to 1. In a perfect fifth the two notes vibrate in the ratio 3 to 2 (almost exactly, on a piano).' },
      { subject: 'Cooking', note: 'Scaling a recipe for 4 people up to 6 means multiplying every amount by 6/4, which is 3/2.' },
      { subject: 'Physics', note: 'The lens formula, 1/f = 1/u + 1/v, adds two fractions (f is the focal length, u the distance to the object, v the distance to the image).' },
    ],
    puzzle: {
      q: 'Find a fraction that is bigger than 1/3 and smaller than 1/2.',
      a: 'One answer is their mean. 1/3 + 1/2 = 2/6 + 3/6 = 5/6, and half of 5/6 is 5/12. So 5/12 works. There are infinitely many others: 2/5 = 0.4 works too.',
    },
  },

  sequences: {
    deeper: `<p>In a linear sequence you add the same amount each time. In a quadratic sequence the differences change, but the differences between the differences (the second differences) stay the same. In a geometric sequence you multiply by the same number each time: 3, 6, 12, 24, ...</p>
<p>In the Fibonacci sequence each term is the sum of the two before it: 1, 1, 2, 3, 5, 8, 13, 21, ... Divide each term by the one before it and the answers get closer and closer to the golden ratio, (1 + &radic;5) &divide; 2, about 1.618.</p>
<p>Adding up the terms of a sequence gives a series. A story told about the mathematician Carl Friedrich Gauss as a schoolboy is that he added 1 + 2 + 3 + ... + 100 in moments by pairing the numbers: 1 + 100, 2 + 99 and so on make 50 pairs of 101, which is 5050. Some series even go on for ever and still have a total: 1/2 + 1/4 + 1/8 + ... gets as close to 1 as you like.</p>`,
    next: {},
    also: [
      { id: 'percentage-change', why: 'each year is the year before times the same multiplier, so the values make a geometric sequence.' },
      { id: 'iteration', why: 'a sequence of better and better answers (when it works), each made from the one before.' },
    ],
    alevel: [
      { id: 'sequences', why: 'each term made from the one before (recurrence relations).' },
      { id: 'series-arithmetic', why: 'a formula for the total of a linear sequence: Gauss’s pairing trick, for any length.' },
      { id: 'series-geometric', why: 'adding up geometric sequences, including ones that go on for ever.' },
    ],
    subjects: [
      { subject: 'Money', note: 'Savings earning compound interest grow as a geometric sequence.' },
      { subject: 'Biology', note: 'In ideal conditions, bacteria that split in two every 20 minutes give 1, 2, 4, 8, ... cells: a geometric sequence.' },
      { subject: 'Nature', note: 'The numbers of spirals in sunflower heads and pine cones are often Fibonacci numbers.' },
    ],
    puzzle: {
      q: 'What comes next: 2, 6, 12, 20, 30, ...?',
      a: 'The differences are 4, 6, 8, 10, so the next difference is 12 and the next term is 42. The nth term is n(n + 1): 1 &times; 2, 2 &times; 3, 3 &times; 4, and so on, so the 6th term is 6 &times; 7 = 42.',
    },
  },

  'place-value': {
    deeper: `<p>Our number system has ten {term:digit|digits}, 0 to 9, and each place is worth ten times the place to its right. That is called base 10. The zero is what makes it work: it holds a place open, so that 305 and 35 are different numbers.</p>
<p>Nothing special happens at ten. Computers count in base 2 (binary), where the places are worth 1, 2, 4, 8, 16 and so on, and the only digits are 0 and 1. The number 13 is 8 + 4 + 1, so in binary it is 1101.</p>
<p>The ancient Babylonians counted in base 60, and many people think that is why we still have 60 seconds in a minute and 60 minutes in an hour.</p>`,
    next: {
      'four-operations': 'column addition, subtraction and multiplication work place by place, carrying and exchanging between places.',
      bounds: 'a number rounded to a given place could have started anywhere in a range, and the place tells you how wide the range is.',
    },
    also: [
      { id: 'fractions', why: 'tenths, hundredths and thousandths are the places after the decimal point, and each one is a fraction.' },
      { id: 'indices', why: 'the places are worth 1, 10, 100, 1000 and so on, which are powers of 10.' },
    ],
    alevel: [
      { id: 'exponentials-logs', why: 'the number of digits in a whole number n is the whole-number part of log<sub>10</sub> n, plus 1.' },
      { id: 'indices-surds', why: 'the laws of powers you meet there are the rules behind multiplying by 10, 100 and 1000.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'Everything stored on a computer is a long string of binary digits.' },
      { subject: 'Science', note: 'The metric prefixes are places: kilo means 1000 times as much, and milli means one thousandth.' },
      { subject: 'Time', note: 'Hours, minutes and seconds count in 60s, not 10s, so adding times needs a different carry.' },
    ],
    puzzle: {
      q: 'Write 25 in binary, using only the digits 0 and 1 and places worth 1, 2, 4, 8, 16.',
      a: 'Take the biggest place that fits: 16 (25 &minus; 16 = 9). Then 8 (9 &minus; 8 = 1). Then 1. So 25 = 16 + 8 + 1, which is one 16, one 8, no 4, no 2 and one 1: 11001.',
    },
  },

  'four-operations': {
    deeper: `<p>The four operations come in pairs that undo each other: adding and subtracting, multiplying and dividing. Multiplying is repeated adding (4 &times; 3 is 3 + 3 + 3 + 3), and dividing can be seen as repeated subtracting.</p>
<p>Adding and multiplying do not care about order: 3 + 5 = 5 + 3 and 3 &times; 5 = 5 &times; 3. Subtracting and dividing do: 5 &minus; 3 is not 3 &minus; 5. Multiplying also spreads over adding, which is why 7 &times; 13 = 7 &times; 10 + 7 &times; 3 = 70 + 21 = 91. This one idea is behind column multiplication and expanding brackets.</p>
<p>You cannot divide by zero. 6 &divide; 0 would need a number that gives 6 when multiplied by 0, and anything multiplied by 0 gives 0.</p>`,
    next: {
      'negative-numbers': 'subtracting a bigger number from a smaller one takes you below zero.',
      'order-of-operations': 'a calculation that mixes several operations needs an agreed order.',
      'factors-multiples': 'factors come from multiplying and dividing, and multiples from the times tables.',
      'shapes-angles': 'angles on a straight line add to 180 degrees, and you subtract to find the missing one.',
      fractions: 'a fraction is a division, and working with fractions uses all four operations.',
      'area-perimeter': 'perimeter adds up lengths, and area multiplies them.',
      averages: 'the mean adds up the values and then divides.',
      bounds: 'the bounds of a sum, difference, product or quotient each need a different pairing of upper and lower bounds.',
    },
    also: [
      { id: 'indices', why: 'a power is repeated multiplying, written in a shorter way.' },
    ],
    alevel: [
      { id: 'polynomials', why: 'long division of whole numbers becomes long division of polynomials, with the same steps.' },
    ],
    subjects: [
      { subject: 'Money', note: 'Change from a 20 pound note for something costing 13.45 pounds is a subtraction: 20 &minus; 13.45 = 6.55.' },
      { subject: 'Science', note: 'Speed is distance divided by time, so 150 kilometres in 3 hours is 150 &divide; 3 = 50 kilometres per hour.' },
      { subject: 'Computing', note: 'Most programming languages write the four operations as +, -, * and /.' },
    ],
    puzzle: {
      q: 'Work out 99 &times; 17 in your head.',
      a: '99 is 100 &minus; 1, so 99 &times; 17 is 100 &times; 17 &minus; 1 &times; 17 = 1700 &minus; 17 = 1683. Multiplying spreads over subtracting in the same way as over adding.',
    },
  },

  'negative-numbers': {
    deeper: `<p>Why is a negative times a negative a positive? Look at a pattern. 3 &times; (&minus;2) = &minus;6, 2 &times; (&minus;2) = &minus;4, 1 &times; (&minus;2) = &minus;2, 0 &times; (&minus;2) = 0. Each answer goes up by 2 as the first number goes down by 1. Keep the pattern going and (&minus;1) &times; (&minus;2) has to be 2.</p>
<p>The size of a negative number, ignoring the sign, is its distance from zero on the {term:number-line|number line}. That is why &minus;5 and 5 are both 5 steps from zero.</p>
<p>No number on the number line squares to give a negative, because a positive times a positive and a negative times a negative are both positive. Mathematicians made up a new number, called i, with i&sup2; = &minus;1. It sounds like a game, but engineers use these numbers to work with electrical signals.</p>`,
    next: {
      'squares-roots': 'a negative number squared is positive, so a square number has a negative square root as well as a positive one.',
      'algebra-basics': 'letters can stand for negative numbers as well as positive ones.',
      'solving-equations': 'many answers are negative, and you add and subtract negatives while solving.',
      sequences: 'a sequence can count down through zero into the negatives.',
      'coordinates-graphs': 'the axes carry on below zero, which gives four quadrants.',
      averages: 'data such as temperatures can be negative, and the range from &minus;5 to 7 is 12.',
    },
    also: [
      { id: 'vectors', why: 'a vector with a negative part points left or down instead of right or up.' },
      { id: 'inequalities', why: 'multiplying or dividing both sides by a negative number turns the inequality sign round.' },
    ],
    alevel: [
      { id: 'modulus', why: 'the modulus function gives the size of a number ignoring its sign, which is its distance from zero.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'Height is measured from sea level, so land below sea level, as in parts of the Netherlands, has a negative height.' },
      { subject: 'Science', note: 'Water freezes at 0 degrees Celsius, and temperatures below that are negative.' },
      { subject: 'Physics', note: 'A velocity of &minus;3 metres per second means moving at 3 metres per second in the opposite direction to the one chosen as positive.' },
    ],
    puzzle: {
      q: 'Use the pattern to work out (&minus;2) &times; (&minus;3). Start with 2 &times; (&minus;3), then 1 &times; (&minus;3), then 0 &times; (&minus;3), and keep going.',
      a: '2 &times; (&minus;3) = &minus;6, 1 &times; (&minus;3) = &minus;3, 0 &times; (&minus;3) = 0. The answers go up by 3 each time, so (&minus;1) &times; (&minus;3) = 3 and (&minus;2) &times; (&minus;3) = 6.',
    },
  },

  'order-of-operations': {
    deeper: `<p>The order in {term:bidmas|BIDMAS} is not a law of nature. It is an agreement, so that everyone reads 2 + 3 &times; 4 the same way. It suits algebra: 2 + 3x means 2 plus three lots of x, and we want it to mean the same when x is 4.</p>
<p>Multiplying and dividing share a level, and so do adding and subtracting. Work along from left to right: 12 &divide; 3 &times; 2 is 4 &times; 2 = 8, not 12 &divide; 6 = 2.</p>
<p>There is a way to write calculations that needs no brackets and no order rules. In reverse Polish notation the operation comes after the numbers, so 2 3 4 &times; + means 2 + 3 &times; 4. Read it with a stack: put 2, 3 and 4 down, multiply the last two to get 12, then add 2 to get 14. Some calculators were built to work this way.</p>`,
    next: {
      'algebra-basics': 'the same rules hold when letters stand for numbers, so 3x + 2 means multiply first, then add.',
      indices: 'powers are done straight after brackets, so 2 &times; 3&sup2; is 2 &times; 9 = 18, not 6&sup2;.',
      averages: 'a mean is a total divided by how many values there are, so you add them all up before you divide.',
    },
    also: [
      { id: 'rearranging-formulae', why: 'to undo a formula you reverse the order in which its operations were done.' },
    ],
    alevel: [
      { id: 'functions', why: 'a composite function does one function after another, and the order matters.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'Spreadsheets and programming languages follow the same order. Typing =2+3*4 into a spreadsheet gives 14.' },
      { subject: 'Physics', note: 'The formula for kinetic energy is &frac12; &times; m &times; v&sup2;. The speed v is squared first, and only then multiplied by the rest.' },
      { subject: 'Calculators', note: 'A basic calculator that works out each operation as you press the key gives 20 for 2 + 3 &times; 4. A scientific calculator follows the order and gives 14.' },
    ],
    puzzle: {
      q: 'Put two pairs of brackets into 2 + 3 &times; 4 + 5 so that it equals 45.',
      a: 'Try (2 + 3) &times; (4 + 5). Brackets first: 5 &times; 9 = 45. Without the brackets the answer is only 2 + 12 + 5 = 19.',
    },
  },

  'factors-multiples': {
    deeper: `<p>Every whole number above 1 is either a {term:prime-number|prime} or a product of primes, and the primes are the same however you split it up (apart from their order). For example 360 = 2&sup3; &times; 3&sup2; &times; 5 whichever {term:factor-tree|factor tree} you draw. This is why 1 is not counted as a prime: if it were, then 6 = 2 &times; 3 = 1 &times; 2 &times; 3 = 1 &times; 1 &times; 2 &times; 3 and the factorisation would no longer be unique.</p>
<p>There are infinitely many primes. Euclid, in ancient Greece, showed why. Suppose you had a complete list of primes. Multiply them all together and add 1. Dividing that number by any prime on the list leaves a remainder of 1, so none of them is a factor. The new number is either a new prime or has a prime factor that was not on the list. Either way the list was not complete.</p>
<p>For two numbers, HCF &times; LCM = the two numbers multiplied together. Check with 12 and 18: HCF = 6 and LCM = 36, and 6 &times; 36 = 216 = 12 &times; 18.</p>`,
    next: {
      'squares-roots': 'a square number is one where every prime in its factorisation comes in pairs.',
      fractions: 'simplifying means cancelling a common factor, and adding fractions needs a common multiple.',
      surds: 'simplifying a surd means pulling out a square factor, as in &radic;12 = 2&radic;3.',
      proof: 'to prove that an expression is a multiple of 8, you factorise it until 8 is a factor.',
    },
    also: [
      { id: 'indices', why: 'prime factorisations are written with powers, like 360 = 2&sup3; &times; 3&sup2; &times; 5.' },
      { id: 'ratio', why: 'simplifying a ratio means dividing by a common factor.' },
      { id: 'algebraic-fractions', why: 'you cancel common factors in the same way, with letters as well as numbers.' },
    ],
    alevel: [
      { id: 'polynomials', why: 'the factor theorem finds the factors of a polynomial, much as you find the factors of a number.' },
      { id: 'proof-methods', why: 'proofs about primes, such as Euclid&rsquo;s, are classic examples of proof.' },
    ],
    subjects: [
      { subject: 'Engineering', note: 'Two meshing gears with 12 and 18 teeth line up the same two teeth again after 36 teeth have passed, which is the LCM. The small gear has turned 3 times and the large one 2 times.' },
      { subject: 'Computing', note: 'Some of the codes that protect online payments rely on the fact that multiplying two huge primes is easy, but finding the primes again from the answer is extremely hard.' },
      { subject: 'Biology', note: 'Some North American cicadas (the periodical ones) stay underground for 13 or 17 years, both primes. One idea is that this makes it harder for predators on shorter cycles to match up with them.' },
    ],
    puzzle: {
      q: 'Which numbers below 100 have exactly three factors?',
      a: 'Factors usually come in pairs, so an odd number of factors means a square number. A square has three factors only if its square root is prime: 2&sup2; = 4 (1, 2, 4), 3&sup2; = 9 (1, 3, 9), 5&sup2; = 25 and 7&sup2; = 49. The next prime, 11, gives 121, which is over 100. So the answers are 4, 9, 25 and 49.',
    },
  },

  'squares-roots': {
    deeper: `<p>Square numbers are what you get by adding odd numbers from 1: 1 = 1, 1 + 3 = 4, 1 + 3 + 5 = 9, 1 + 3 + 5 + 7 = 16. Each new odd number is an L-shaped border that turns one square of dots into the next, bigger one.</p>
<p>Most square roots are not whole numbers, and some, such as &radic;2, cannot be written as a fraction at all. Ancient Greek mathematicians proved this. The decimal for &radic;2 goes on for ever without repeating, so we say it is an {term:irrational|irrational} number.</p>
<p>You can home in on a square root without a calculator. To improve a guess g for &radic;n, work out the mean of g and n &divide; g. Start with g = 1.5 for &radic;2: the mean of 1.5 and 2 &divide; 1.5 (about 1.3333) is about 1.4167. Do it again and you get about 1.4142, which is correct to 4 decimal places.</p>`,
    next: {
      pythagoras: 'the theorem adds two squares, then takes a square root to get the length.',
      'quadratic-equations': 'x&sup2; = 9 has two answers, 3 and &minus;3, and square roots undo the squaring.',
      indices: 'squares and cubes are the first powers, and roots are how you undo powers.',
      surds: 'a root that is not a whole number is left with a root sign, so the answer stays exact.',
      circles: 'the area of a circle is &pi;r&sup2;, so finding a radius from an area needs a square root.',
    },
    also: [
      { id: 'similarity', why: 'if lengths are scaled by k, areas are scaled by k&sup2;.' },
      { id: 'rearranging-formulae', why: 'making r the subject of A = &pi;r&sup2; takes a square root.' },
    ],
    alevel: [
      { id: 'indices-surds', why: 'roots become powers with fractions, so &radic;x = x to the power one half.' },
      { id: 'quadratics', why: 'the quadratic formula and completing the square both use a square root.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'Many things get weaker with the square of the distance. Look at a small lamp from twice as far away and it looks a quarter as bright.' },
      { subject: 'Design', note: 'The sides of A4 paper are in the ratio 1 to &radic;2. Fold it in half and you get A5, which is exactly the same shape.' },
      { subject: 'Building', note: 'If a square garden has an area of 50 square metres, each side is &radic;50 metres, about 7.07 metres.' },
    ],
    puzzle: {
      q: 'Add the first ten odd numbers, 1 + 3 + 5 + &hellip; + 19, without adding them one by one.',
      a: 'The first n odd numbers add up to n&sup2;. For ten of them that is 10&sup2; = 100. As a check, 1 + 19 = 20, 3 + 17 = 20, and so on: five pairs of 20 make 100.',
    },
  },

  'shapes-angles': {
    deeper: `<p>The angles of a triangle add up to 180 degrees on a flat surface. On a curved one they do not. Start at the North Pole, go straight down to the equator, turn 90 degrees, go a quarter of the way round the equator, then turn 90 degrees and go straight back up to the pole. That triangle has three right angles, so its angles add up to 270 degrees.</p>
<p>For a polygon with n sides, draw lines from one corner to all the other corners. This cuts it into n &minus; 2 triangles, so the {term:interior-angle|interior angles} add up to (n &minus; 2) &times; 180 degrees. The {term:exterior-angle|exterior angles} of any polygon without dents always add up to 360 degrees, whatever the number of sides.</p>
<p>Degrees are not the only way to measure angles. Mathematicians often use radians, where a half turn, 180 degrees, is &pi; radians.</p>`,
    next: {
      pythagoras: 'Pythagoras links the three sides of a right-angled triangle.',
      'area-perimeter': 'to use an area formula you must know what shape you have and which sides meet at right angles.',
      similarity: 'similar shapes have equal angles and sides in the same ratio.',
      'constructions-loci': 'drawing exact angles and shapes with a ruler and compasses.',
      bearings: 'a bearing is an angle measured clockwise from north.',
      'circle-theorems': 'the angle facts from this topic are used to prove the circle theorems.',
      proof: 'every step of a geometry proof is an angle fact with its reason, such as alternate angles or angles on a straight line.',
      transformations: 'a rotation turns a shape through an angle such as 90 or 180 degrees, and a full turn is 360 degrees.',
    },
    also: [
      { id: 'trigonometry', why: 'in a right-angled triangle, the sides and an angle are linked by sine, cosine and tangent.' },
    ],
    alevel: [
      { id: 'radians', why: 'angles measured in radians make the formulae for arcs and sectors much simpler.' },
      { id: 'trig-triangles', why: 'the sine rule and the cosine rule work with the angles of any triangle.' },
    ],
    subjects: [
      { subject: 'Biology', note: 'The cells of a honeycomb are hexagons. Each corner of a regular hexagon is 120 degrees, so three of them fit round a point with no gaps (3 &times; 120 = 360).' },
      { subject: 'Physics', note: 'When light bounces off a flat mirror, the angle it comes in at equals the angle it leaves at.' },
      { subject: 'Geography', note: 'Flight paths look curved on a flat map because the Earth is a sphere, where the rules for triangles are different.' },
    ],
    puzzle: {
      q: 'Only three regular polygons can cover a flat surface on their own with no gaps. Which three?',
      a: 'The corners that meet at a point must add up to exactly 360 degrees, so the interior angle must divide into 360. Triangle: 60, and 6 fit. Square: 90, and 4 fit. Pentagon: 108, and 360 &divide; 108 is not a whole number. Hexagon: 120, and 3 fit. A polygon with more than 6 sides has an angle between 120 and 180 degrees (not including those), and 360 divided by that is between 2 and 3, so it never fits exactly. The three are the equilateral triangle, the square and the regular hexagon.',
    },
  },

  'algebra-basics': {
    deeper: `<p>A letter in algebra can do different jobs. In 2x + 1 = 7 it is an {term:unknown}: one value you want to find. In y = 2x + 1 it is a variable, because it can take many values and y changes with it. In a formula such as A = l &times; w it stands for a quantity. The rules for working with letters are the same in every case, because a letter stands for a number that has not been chosen yet.</p>
<p>Algebra lets you show that something is true for every number at once. Take any two odd numbers. Write them as 2a + 1 and 2b + 1. Their sum is 2a + 2b + 2 = 2(a + b + 1), which is a multiple of 2. So the sum of two odd numbers is always even, and no amount of trying examples could prove that.</p>
<p>The word &ldquo;algebra&rdquo; comes from al-jabr, a word in the title of a book written in Baghdad around the year 820 by the mathematician al-Khwarizmi. The word &ldquo;algorithm&rdquo; also comes from his name (in its Latin form).</p>`,
    next: {
      'shapes-angles': 'an unknown angle is often a letter, such as x or 3x, and the angle facts tell you what it is worth.',
      'rates-of-change': 'a formula such as s = t&sup2; + 2t is worked out by putting numbers in for the letters, and its graph shows how the quantity changes.',
      'solving-equations': 'an equation says that two expressions are equal, and you use algebra to find the unknown.',
      sequences: 'the nth term of a sequence is an algebraic expression.',
      'coordinates-graphs': 'an equation such as y = 2x + 1 describes a whole line of points.',
      indices: 'x&sup2; means x &times; x, and the laws of powers are written with letters so they work for any number.',
      proof: 'a proof uses letters to stand for any number, so that one chain of algebra covers every case.',
    },
    also: [
      { id: 'algebraic-fractions', why: 'the rules for fractions work when the numbers are replaced by letters.' },
      { id: 'functions-graphs', why: 'a function is a rule written with a letter, and its graph shows all its values at once.' },
    ],
    alevel: [
      { id: 'proof-methods', why: 'algebra is the language used to prove that something is true for every number.' },
      { id: 'polynomials', why: 'expressions with powers of x added together, such as x&sup3; + 2x &minus; 5, are studied in their own right.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'Formulae such as F = ma (force is mass times acceleration) are algebra: the letters stand for quantities that can be measured.' },
      { subject: 'Computing', note: 'A variable in a program is a named place holding a value, and programs use algebra-style expressions to work with it.' },
      { subject: 'Spreadsheets', note: 'A formula such as =B2*C2 uses cell names as the letters, and works for any numbers you type in.' },
    ],
    puzzle: {
      q: 'Think of a number. Add 3, multiply by 2, subtract 6, then halve it. Whatever number you started with, what do you end up with? Use algebra to show why.',
      a: 'Call the starting number x. Add 3: x + 3. Multiply by 2: 2x + 6. Subtract 6: 2x. Halve it: x. You always get back the number you started with.',
    },
  },

  'solving-equations': {
    deeper: `<p>Think of an equation as a pair of scales in balance. Whatever you do to one side, you must do to the other. A linear equation, with x but no x&sup2;, usually has exactly one solution. But not always. x + 1 = x has no solution, since no number is equal to itself plus 1. And 2x = x + x is true for every value of x.</p>
<p>The more powers of x there are, the more solutions there can be. A quadratic can have up to two, and there is a formula that solves any of them. Equations with x&sup3; also have a formula, found in Italy in the 1500s, but it is long and hard to use. In the 1800s it was proved that the general equation with an x<sup>5</sup> term has no formula that uses only adding, subtracting, multiplying, dividing and roots. Some particular ones, such as x<sup>5</sup> = 32, are easy.</p>
<p>That does not mean they cannot be solved. When you cannot find an answer exactly you can home in on it: guess, improve the guess and repeat. Computers do this to solve equations that no formula can.</p>`,
    next: {
      'circle-theorems': 'an angle given as an expression such as 2x + 10 is found by solving an equation.',
      solids: 'a missing length in a volume or surface area formula is found by solving an equation.',
      proof: 'working back from a total to the consecutive numbers that make it means writing an equation and solving it.',
      'rearranging-formulae': 'changing the subject of a formula is solving an equation with letters instead of numbers.',
      'simultaneous-equations': 'with two unknowns you need two equations, and you remove one unknown to get an equation you can solve.',
      'quadratic-equations': 'equations with an x&sup2; term, usually with two solutions.',
      inequalities: 'solved the same way as equations, except that you turn the sign round when you multiply or divide by a negative number.',
      iteration: 'when no method gives the exact answer, repeating a calculation takes you closer and closer to it.',
      'circle-equation': 'finding a missing coordinate, or the number c in the equation of a tangent, means solving an equation.',
      'coordinates-graphs': 'where two straight lines cross, their two equations are equal, so you solve an equation with x on both sides.',
    },
    also: [
      { id: 'functions-graphs', why: 'the solutions of an equation are where graphs cross each other or cross the x-axis.' },
    ],
    alevel: [
      { id: 'quadratics', why: 'solving quadratics in full, and finding when they have no real solutions.' },
      { id: 'roots-change-of-sign', why: 'if a graph goes from below the x-axis to above it, there must be a solution in between.' },
      { id: 'differential-equations', why: 'the unknown is a whole function instead of a number.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'In v = u + at (final speed from start speed, acceleration and time), finding the time needed to reach a given speed is solving a linear equation.' },
      { subject: 'Economics', note: 'A business breaks even when cost equals income. If it costs 100 pounds plus 5 pounds per item, and each item sells for 15 pounds, then 100 + 5n = 15n gives n = 10 items.' },
      { subject: 'Science', note: 'To convert from Fahrenheit to Celsius or back you use a linear formula, and rearranging it is solving an equation.' },
    ],
    puzzle: {
      q: 'The formula F = 9C &divide; 5 + 32 changes a temperature in Celsius (C) to Fahrenheit (F). At what temperature do the two scales show the same number?',
      a: 'The two numbers are equal, so replace F with C: C = 9C &divide; 5 + 32. Take 9C &divide; 5 from both sides: C &minus; 9C &divide; 5 = 32, which is &minus;4C &divide; 5 = 32. Multiply by 5: &minus;4C = 160, so C = &minus;40. Check: 9 &times; (&minus;40) &divide; 5 + 32 = &minus;72 + 32 = &minus;40. Both scales read &minus;40.',
    },
  },

  percentages: {
    deeper: `<p>&ldquo;Per cent&rdquo; comes from the Latin per centum, which means &ldquo;by the hundred&rdquo;. So 35% is 35 out of every 100, and it can go past 100%: 200% is double.</p>
<p>Take care with percentage points. If a savings rate goes from 2% to 3%, it has gone up by 1 percentage point, but it has risen by 50% of its old value, since 1 is half of 2. It is easy to mix these two up.</p>
<p>Percentages do not undo each other the way you might expect. Raise 100 by 50% and you get 150. Take 50% off 150 and you get 75, not 100, because the 50% is now of a bigger number. This is the reason for the {term:multiplier|multiplier}: increasing by 50% multiplies by 1.5, and undoing it means dividing by 1.5.</p>`,
    next: {
      'rates-of-change': 'a rate of change can be a percentage, such as a population growing by 3% a year.',
      iteration: 'adding the same percentage again and again, as with interest each year, is one rule used over and over: the idea behind iteration.',
      'percentage-change': 'increases and decreases use a multiplier, such as 1.2 for a rise of 20%.',
      'probability-basics': 'a chance can be given as a fraction, a decimal or a percentage, for example a 25% chance is 1 in 4.',
    },
    also: [
      { id: 'ratio', why: 'a ratio can be turned into percentages by working out each part as a fraction of the whole.' },
      { id: 'indices', why: 'a repeated percentage change, such as compound interest, multiplies by the same number again and again, which gives a power.' },
    ],
    alevel: [
      { id: 'exp-modelling', why: 'growth of the same percentage in every period, such as a savings account, is exponential growth.' },
      { id: 'exponentials-logs', why: 'logarithms tell you how many periods it takes to reach a given amount.' },
    ],
    subjects: [
      { subject: 'Money', note: 'Sale prices, interest rates and tips are all percentages.' },
      { subject: 'Economics', note: 'Inflation is the percentage change in prices over a period, usually a year.' },
      { subject: 'Geography', note: 'About 71% of the Earth&rsquo;s surface is covered by water.' },
    ],
    puzzle: {
      q: 'A shop raises a price by 20%, then has a sale with 20% off the new price. Is the final price the same as the original?',
      a: 'No. Take an original price of 100 pounds. After the rise it is 100 &times; 1.2 = 120 pounds. After 20% off it is 120 &times; 0.8 = 96 pounds. The final price is 4% lower. It works for any starting price, because 1.2 &times; 0.8 = 0.96.',
    },
  },
  ratio: {
    deeper: `<p>A ratio compares two quantities of the same kind, so the units cancel. A ratio of 3 : 5 says the parts are 3/8 and 5/8 of the whole. Two ratios are the same when you can scale one into the other, which is why 3 : 5 and 6 : 10 describe the same recipe.</p>
<p>Some ratios are special. A sheet of A4 paper is 297 mm by 210 mm, and the longer side to the shorter side is about 1.414 : 1. That number is &radic;2 (an {term:irrational} number). It makes the sheet's shape survive a fold: cut an A4 sheet in half and the two halves, A5 sheets, have the same shape as the original.</p>
<p>Ratios of lengths also tell you about areas and volumes. If every length is multiplied by k, every area is multiplied by k&sup2; and every volume by k&sup3;. Doubling the lengths of a box makes its surface 4 times bigger and it holds 8 times as much.</p>`,
    next: {
      trigonometry: 'sine, cosine and tangent are ratios of the sides of a right-angled triangle.',
      'direct-inverse-proportion': 'in direct proportion, two quantities always stay in the same ratio.',
      similarity: 'similar shapes have all their lengths in the same ratio.',
      'compound-measures': 'speed and density compare one quantity with a different one, so they are ratios with units.',
      bearings: 'scale drawings of bearings use a ratio of lengths.',
    },
    also: [
      { id: 'sine-cosine-rules', why: 'the sine rule says the sides of a triangle are in the same ratio as the sines of the angles opposite them.' },
      { id: 'transformations', why: 'the scale factor of an enlargement is a ratio of lengths.' },
    ],
    alevel: [
      { id: 'series-geometric', why: 'a geometric sequence multiplies by the same number each time; that number is called the common ratio.' },
      { id: 'straight-lines', why: 'the gradient of a line is the ratio of the change in y to the change in x.' },
    ],
    subjects: [
      { subject: 'Chemistry', note: 'Water is H&#8322;O: two hydrogen atoms for every oxygen atom, a ratio of 2 : 1.' },
      { subject: 'Geography', note: 'On a 1 : 25 000 map, 1 cm stands for 25 000 cm on the ground, which is 250 m.' },
      { subject: 'Design', note: 'Paper sizes A3, A4 and A5 are all the same shape because the sides are in the ratio 1 : &radic;2.' },
    ],
    puzzle: {
      q: 'A4 paper is 297 mm by 210 mm. Cut it in half across its longer side to make A5. What are the sides of the A5 sheet, and is its longer side to shorter side ratio the same as A4 (to 2 decimal places)?',
      a: 'The longer side of A4 is cut in half, so A5 is 210 mm by 148.5 mm. For A4: 297 &divide; 210 = 1.414... For A5: 210 &divide; 148.5 = 1.414... Both are 1.41 to 2 decimal places. The same shape, as the ratio 1 : &radic;2 promises.',
    },
  },

  'rearranging-formulae': {
    deeper: `<p>A formula is a relationship, not a recipe that only works one way. V = IR can be rearranged to I = V/R or R = V/I, and all three say the same thing. Making a different letter the subject is choosing which question you want the formula to answer.</p>
<p>Rearranging means undoing the steps in the reverse order. If x is multiplied by 3 and then 5 is added, you subtract 5 and then divide by 3. This is exactly how to find an inverse function. On a graph, the inverse is the reflection of the original in the line y = x.</p>
<p>Be careful when you cancel. From ab = ac you may only conclude b = c if a is not zero. From x&sup2; = 9 you get x = 3 or x = &minus;3, because both square to 9.</p>`,
    next: {
      trigonometry: 'to find a side or an angle you rearrange a ratio such as sin &theta; = opposite &divide; hypotenuse.',
      'compound-measures': 'speed = distance &divide; time is rearranged to find a distance or a time.',
      iteration: 'an iterative formula starts as an equation rearranged to give x in terms of x.',
    },
    also: [
      { id: 'circles', why: 'finding a radius from a circumference or an area means rearranging C = 2&pi;r or A = &pi;r&sup2;.' },
      { id: 'simultaneous-equations', why: 'the substitution method makes one letter the subject first.' },
    ],
    alevel: [
      { id: 'functions', why: 'finding the inverse of a function is rearranging y = f(x) to make x the subject.' },
      { id: 'exponentials-logs', why: 'a logarithm lets you rearrange an equation like 2<sup>x</sup> = 10 to get x on its own.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'Ohm\'s law V = IR gives I = V/R and R = V/I: one relationship, three questions.' },
      { subject: 'Chemistry', note: 'Density = mass &divide; volume is rearranged to find the mass or the volume of a sample.' },
      { subject: 'Money', note: 'Simple interest is I = PRT/100. Rearrange it to find the rate R from the interest you earned.' },
    ],
    puzzle: {
      q: 'The formula F = 9C/5 + 32 changes degrees Celsius (C) to degrees Fahrenheit (F). Is there a temperature that is the same number in both?',
      a: 'Put F = C: C = 9C/5 + 32. Subtract 9C/5 from both sides: C &minus; 9C/5 = 32, so &minus;4C/5 = 32. Multiply by 5 and divide by &minus;4: C = &minus;40. Check: 9 &times; (&minus;40)/5 + 32 = &minus;72 + 32 = &minus;40. So &minus;40 degrees is the same in both scales.',
    },
  },

  'simultaneous-equations': {
    deeper: `<p>Each linear equation in x and y is a straight line on a graph, and solving two equations at once means finding where the lines cross. Two lines usually cross once. But they can be parallel and never meet (no solution), or be the same line written two ways (infinitely many solutions).</p>
<p>The method still works when one equation is a curve. A line and a circle (or most lines and a parabola) can meet twice, touch once, or miss completely. Substituting usually gives a quadratic equation, where the discriminant of the quadratic decides how many points there are.</p>
<p>Three unknowns need three equations, and ten need ten. Computers solve very large sets of equations with the same idea you use: eliminate one letter at a time.</p>`,
    next: {},
    also: [
      { id: 'coordinates-graphs', why: 'the solution is the point where the two lines cross on a graph.' },
      { id: 'functions-graphs', why: 'where a line crosses a curve means solving a linear and a quadratic equation together.' },
    ],
    alevel: [
      { id: 'simultaneous', why: 'the same ideas, with a line and a curve and with more unknowns.' },
      { id: 'straight-lines', why: 'finding where two lines meet is solving their equations together.' },
    ],
    subjects: [
      { subject: 'Economics', note: 'In a simple model, the price where supply equals demand is found by solving the two equations together.' },
      { subject: 'Business', note: 'The break-even point is where the cost line crosses the income line.' },
      { subject: 'Chemistry', note: 'Balancing a chemical equation can be done by writing one equation for each element and solving them together.' },
    ],
    puzzle: {
      q: 'Where do the lines y = 2x + 1 and 2y = 4x + 6 cross?',
      a: 'Put y = 2x + 1 into the second equation: 2(2x + 1) = 4x + 6, so 4x + 2 = 4x + 6, which gives 2 = 6. That is never true, so there is no solution. Rearranging the second line gives y = 2x + 3. Both lines have gradient 2 but cut the y-axis at different points, so they are parallel and never cross.',
    },
  },

  'quadratic-equations': {
    deeper: `<p>The quadratic formula comes from completing the square on ax&sup2; + bx + c = 0. The part under the square root, b&sup2; &minus; 4ac, is the {term:discriminant}. If it is positive there are two solutions, if it is zero there is one, and if it is negative there are none among the ordinary (real) numbers.</p>
<p>Mathematicians do not leave it there. They introduced a number i with i&sup2; = &minus;1, and then every quadratic equation has a solution. Numbers like this are called complex numbers, and they are used in electronics and engineering.</p>
<p>The solutions are linked to the numbers in the equation. If x&sup2; + bx + c = 0 has solutions p and q, then p + q = &minus;b and p &times; q = c. Equations with x&sup3; or x&sup4; have formulas too, but they are much longer. For equations with x&#8309; in them, it has been proved that no single formula using only +, &minus;, &times;, &divide; and roots can solve every one.</p>`,
    next: {
      iteration: 'a quadratic can be rearranged into an iterative formula that homes in on a solution.',
      inequalities: 'a quadratic inequality is solved by first finding where the curve crosses the x-axis.',
      'algebraic-fractions': 'factorising quadratics is what lets you cancel and simplify.',
      'functions-graphs': 'the solutions of a quadratic equation are where its parabola crosses the x-axis.',
      'circle-equation': 'a missing coordinate comes from an equation such as k&sup2; = 25, which has a positive and a negative solution.',
      proof: 'completing the square shows that an expression is always positive, and expanding and factorising prove that it is a multiple of a number.',
      differentiation: 'the turning points of a cubic curve come from solving a quadratic equation.',
    },
    also: [
      { id: 'simultaneous-equations', why: 'substituting a line into a curve gives a quadratic equation to solve.' },
    ],
    alevel: [
      { id: 'quadratics', why: 'the discriminant, and sketching and solving quadratics in more detail.' },
      { id: 'polynomials', why: 'the factor theorem does for x&sup3; and beyond what factorising does for x&sup2;.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'The height of a ball thrown upwards is a quadratic in the time, so when it lands is found by solving a quadratic equation.' },
      { subject: 'Business', note: 'If the number sold falls steadily as the price rises, then income = price &times; number sold is a quadratic in the price.' },
      { subject: 'Engineering', note: 'Many satellite dishes have a parabolic cross-section: the same shape as the graph of a quadratic.' },
    ],
    puzzle: {
      q: 'Can two real numbers add up to 10 and multiply to give 30?',
      a: 'Call the numbers x and 10 &minus; x. Their product is x(10 &minus; x) = 30, so x&sup2; &minus; 10x + 30 = 0. The discriminant is (&minus;10)&sup2; &minus; 4 &times; 1 &times; 30 = 100 &minus; 120 = &minus;20, which is negative, so there are no real solutions. Check another way: the biggest product of two numbers adding to 10 is 5 &times; 5 = 25, so 30 is out of reach.',
    },
  },

  trigonometry: {
    deeper: `<p>Sine, cosine and tangent work for any angle, not only the angles in right-angled triangles. Draw a circle of radius 1 centred on the origin and turn through an angle &theta; from the positive x-axis. The point you reach has coordinates (cos &theta;, sin &theta;). Pythagoras on that triangle gives cos&sup2;&theta; + sin&sup2;&theta; = 1.</p>
<p>The tangent is the ratio of the other two: tan &theta; = sin &theta; &divide; cos &theta;. Plot sin &theta; against &theta; and you get a smooth wave that repeats every 360 degrees.</p>
<p>Mathematicians often measure angles in radians instead of degrees. A full turn is 2&pi; radians, so 180 degrees is &pi; radians.</p>`,
    next: {
      'circle-theorems': 'a right angle from a tangent or a diameter lets trigonometry find a missing side or angle.',
      bearings: 'a bearing is an angle, and right-angled triangles turn it into distances east and north.',
      'sine-cosine-rules': 'the same ideas, extended to triangles that have no right angle.',
      'three-d-pythagoras-trig': 'right-angled triangles hidden inside cuboids, wedges and pyramids, and masts on level ground.',
    },
    also: [
      { id: 'surds', why: 'exact values such as sin 60&deg; = &radic;3 &divide; 2 contain surds.' },
    ],
    alevel: [
      { id: 'trig-graphs', why: 'the graphs of sin, cos and tan for any angle, and exact values.' },
      { id: 'trig-identities', why: 'sin&sup2;&theta; + cos&sup2;&theta; = 1 and the other identities.' },
      { id: 'radians', why: 'measuring angles in radians makes arc lengths and sector areas simple.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'Surveyors find the height of a hill or a building by measuring an angle of elevation and a distance along the ground.' },
      { subject: 'Physics', note: 'A force F pulling at angle &theta; to the ground has a sideways part F cos &theta; and an upward part F sin &theta;.' },
      { subject: 'Music', note: 'A pure tone, such as the sound of a tuning fork, has the shape of a sine wave.' },
    ],
    puzzle: {
      q: 'Without a calculator, sin 30&deg; = 1/2. What is cos 60&deg;, and why?',
      a: 'cos 60&deg; = 1/2 as well. Take a right-angled triangle with angles 30&deg;, 60&deg; and 90&deg;. The side opposite the 30&deg; angle is the side next to (adjacent to) the 60&deg; angle. So sin 30&deg; = opposite &divide; hypotenuse and cos 60&deg; = adjacent &divide; hypotenuse use the same two sides. In general sin x = cos(90&deg; &minus; x).',
    },
  },

  'percentage-change': {
    deeper: `<p>Percentage changes do not simply undo each other. Increase 100 by 20% and you get 120. Decrease 120 by 20% and you get 96, not 100. That is because the multipliers 1.2 and 0.8 are multiplied together: 1.2 &times; 0.8 = 0.96, a fall of 4%.</p>
<p>Be careful with the words. If an interest rate rises from 2% to 3%, it has gone up by 1 percentage point, but the rate itself has gone up by 50%. News stories mix these up.</p>
<p>When money grows by a fixed percentage each year, the time it takes to double is roughly 72 divided by the rate. At 6% a year, 72 &divide; 6 = 12 years (the true figure is about 11.9 years). It gives a good estimate for rates of roughly 4% to 10%.</p>`,
    next: {},
    also: [
      { id: 'sequences', why: 'repeated percentage changes make a geometric sequence.' },
      { id: 'functions-graphs', why: 'repeated multiplying by the same number gives an exponential graph.' },
    ],
    alevel: [
      { id: 'exponentials-logs', why: 'logarithms answer "how many years until it doubles?" exactly.' },
      { id: 'exp-modelling', why: 'growth and decay by a fixed percentage are modelled with exponentials.' },
      { id: 'series-geometric', why: 'regular savings with compound interest add up to a geometric series.' },
    ],
    subjects: [
      { subject: 'Economics', note: 'Inflation is a percentage change in prices. If prices rise 3% a year for 10 years, they rise by about 34% in total, not 30%.' },
      { subject: 'Physics', note: 'A radioactive substance loses half of its atoms in each half-life: a percentage fall of 50% each time.' },
      { subject: 'Money', note: 'Savings and loans use compound interest, which is repeated percentage change.' },
    ],
    puzzle: {
      q: 'A price goes up by 50%. What percentage decrease takes it back to where it started?',
      a: 'An increase of 50% is a multiplier of 1.5. To undo it you multiply by 1 &divide; 1.5 = 2/3, which is a decrease of 1/3, about 33.3%. Check with &pound;60: &pound;60 &times; 1.5 = &pound;90, and a fall of one third of &pound;90 is &pound;30, giving &pound;60 again. A 50% fall would give only &pound;45.',
    },
  },

  'area-perimeter': {
    deeper: `<p>The same perimeter can enclose very different areas. A rectangle with perimeter 20 cm could be 1 by 9 (area 9 cm&sup2;) or 5 by 5 (area 25 cm&sup2;). Of all rectangles with a given perimeter the square has the largest area. Of all shapes with a given perimeter, the circle has the largest area.</p>
<p>When every length is multiplied by k, the perimeter is multiplied by k and the area by k&sup2;, but the volume by k&sup3;. So bigger objects have less surface compared with their volume. This is why a small cell has a lot of surface for its size, and a large animal has much less.</p>
<p>You can find the area of any triangle from its three sides alone. Let s be half the perimeter. Then the area is &radic;(s(s &minus; a)(s &minus; b)(s &minus; c)). This is called Heron's formula. For the 3, 4, 5 triangle, s = 6 and the area is &radic;(6 &times; 3 &times; 2 &times; 1) = 6.</p>`,
    next: {
      'rates-of-change': 'the area under a graph is estimated by splitting it into rectangles, triangles and trapezia.',
      circles: 'the length of the circumference and the area of a circle are the perimeter and area of a curved shape.',
      'sine-cosine-rules': 'the area of any triangle is &frac12;ab sin C.',
      solids: 'surface area is the total area of the faces, and the volume of a prism is the cross-section area times the length.',
    },
    also: [
      { id: 'similarity', why: 'areas of similar shapes are in the ratio of the squares of their lengths.' },
      { id: 'compound-measures', why: 'pressure = force &divide; area.' },
      { id: 'quadratic-equations', why: 'a problem that gives an area with an unknown side often leads to a quadratic equation.' },
    ],
    alevel: [
      { id: 'definite-integrals', why: 'integration finds the area under a curve, which the formulae for straight-sided shapes cannot do.' },
      { id: 'trapezium-rule', why: 'it estimates an area by cutting it into trapeziums, using the trapezium area formula.' },
      { id: 'radians', why: 'with angles in radians, the area of a sector is (1/2)r&sup2;&theta;.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'Large areas of land are measured in hectares. One hectare is 10 000 m&sup2;, a square 100 m by 100 m.' },
      { subject: 'DIY', note: 'To buy paint or floor tiles you work out the area to cover, and then add a little for waste.' },
      { subject: 'Biology', note: 'Cells and small animals have a large surface area compared with their volume, so they gain and lose heat and materials quickly.' },
    ],
    puzzle: {
      q: 'A rectangle has a perimeter of 20 cm and whole-number sides. Which has the biggest area? Could a circle with a circumference of 20 cm beat it?',
      a: 'The sides add to 10, so the choices are 1 by 9 (area 9), 2 by 8 (16), 3 by 7 (21), 4 by 6 (24) and 5 by 5 (25). The square wins with 25 cm&sup2;. A circle with circumference 20 cm has radius 20 &divide; (2&pi;) = 3.18... cm, and area &pi; &times; 3.18...&sup2; = 100 &divide; &pi; = 31.8 cm&sup2; (1 dp), which beats the square.',
    },
  },

  indices: {
    deeper: `<p>Indices do not have to be whole numbers. The rules force the meaning. Since 9<sup>1/2</sup> &times; 9<sup>1/2</sup> = 9<sup>1</sup> = 9, 9<sup>1/2</sup> must be 3, the square root. In the same way a<sup>0</sup> = 1 and a<sup>&minus;n</sup> = 1 &divide; a<sup>n</sup>, because they keep the laws working.</p>
<p>What if the power is the unknown? To solve 2<sup>x</sup> = 10, you need the power that 2 must be raised to in order to give 10. It is a bit more than 3, because 2<sup>3</sup> = 8 and 2<sup>4</sup> = 16. The answer is about 3.32, and the tool that finds it is called a logarithm.</p>
<p>Powers grow very fast. Each time the power goes up by 1, 2<sup>n</sup> doubles. This is called exponential growth, and it soon beats any amount of steady adding.</p>`,
    next: {
      'functions-graphs': 'graphs of y = 2<sup>x</sup> are exponential graphs.',
      'percentage-change': 'a repeated percentage change is a multiplier to a power, such as 1.05<sup>n</sup>.',
      differentiation: 'the rule for the gradient of a curve multiplies by the power and then takes 1 off it.',
    },
    also: [
      { id: 'surds', why: 'a square root can be written as a power: &radic;2 = 2<sup>1/2</sup>.' },
    ],
    alevel: [
      { id: 'indices-surds', why: 'the laws of indices with fractional and negative powers, and surds.' },
      { id: 'exponentials-logs', why: 'logarithms are the inverse of powers, and they solve equations such as 2<sup>x</sup> = 10.' },
      { id: 'exp-modelling', why: 'real growth and decay are modelled with powers.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'Computers count in twos, so memory sizes are powers of 2: 2<sup>10</sup> = 1024.' },
      { subject: 'Physics', note: 'Light travels at about 3 &times; 10<sup>8</sup> metres per second, written in standard form.' },
      { subject: 'Chemistry', note: 'On the pH scale, each step of 1 means a factor of 10 in the concentration of hydrogen ions.' },
    ],
    puzzle: {
      q: 'A sheet of paper is 0.1 mm thick. If you could fold it in half 42 times, about how thick would the stack be? The Moon is about 384 000 km away.',
      a: 'After 42 folds there are 2<sup>42</sup> layers, which is 4 398 046 511 104. Multiply by 0.1 mm to get about 4.4 &times; 10<sup>11</sup> mm. That is 4.4 &times; 10<sup>8</sup> m, or about 440 000 km, which is further than the Moon. (In real life, an ordinary sheet is very hard to fold more than 7 or 8 times.)',
    },
  },

  'coordinates-graphs': {
    deeper: `<p>Coordinates turn geometry into algebra. A line is a rule linking x and y, and a point is a pair of numbers. Cartesian coordinates are named after the mathematician Ren&eacute; Descartes, who helped to bring this idea into mathematics in the 1600s.</p>
<p>The idea reaches further than the flat page. Add a third number, z, for height and you can name any point in space. Or give a point by its distance from the origin and the angle to turn through. These are polar coordinates, and a bearing with a distance is very similar, except that bearings are measured clockwise from north.</p>
<p>Coordinates let you measure with algebra. The distance between (x&#8321;, y&#8321;) and (x&#8322;, y&#8322;) is &radic;((x&#8322; &minus; x&#8321;)&sup2; + (y&#8322; &minus; y&#8321;)&sup2;), which is Pythagoras. The midpoint is the mean of the x-values and the mean of the y-values.</p>`,
    next: {
      'simultaneous-equations': 'the answer to two equations is the point where two lines cross.',
      'quadratic-equations': 'the solutions of a quadratic equation are where its curve crosses the x-axis.',
      'rates-of-change': 'the gradient of a line is a rate of change, and a curve has a different gradient at each point.',
      inequalities: 'the solutions of an inequality in x and y are shown as a shaded region on the graph.',
      'direct-inverse-proportion': 'direct proportion is a straight-line graph through the origin.',
      transformations: 'a transformation moves every point, and coordinates let you say exactly where each one goes.',
      vectors: 'a column vector is the change in the x and y coordinates from one point to another.',
      'functions-graphs': 'curves are plotted from a table of values in the same way as lines.',
      'circle-equation': 'a circle with its centre at the origin has a curved equation, and its tangent is a straight line found with perpendicular gradients.',
      'compound-measures': 'in a distance-time graph the gradient is the speed, so reading a graph and finding a gradient tell you how fast something moves.',
    },
    also: [],
    alevel: [
      { id: 'straight-lines', why: 'equations of lines, parallel and perpendicular lines, and the distance between two points.' },
      { id: 'circles', why: 'the equation of a circle is made from the distance formula.' },
      { id: 'parametric', why: 'x and y are both given in terms of a third letter, such as t.' },
      { id: 'vectors-2d', why: 'vectors describe movements between points using the coordinates.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'A map grid reference gives two numbers: along the corridor (the easting) first, then up the stairs (the northing).' },
      { subject: 'Computing', note: 'Every pixel on a screen has coordinates. Many systems put (0, 0) in the upper left corner, with y going down.' },
      { subject: 'Physics', note: 'In a distance-time graph, the steeper the line the faster the object is moving.' },
    ],
    puzzle: {
      q: 'A line goes through (0, 3) and (6, 0). At what point does it cross the line y = x?',
      a: 'The gradient is (0 &minus; 3) &divide; (6 &minus; 0) = &minus;1/2 and the y-intercept is 3, so the line is y = &minus;x/2 + 3. Where it meets y = x: x = &minus;x/2 + 3, so 3x/2 = 3 and x = 2. Then y = 2 as well, so the lines cross at (2, 2). Check in the first line: &minus;2/2 + 3 = 2.',
    },
  },

  'probability-basics': {
    deeper: `<p>Probability grew out of questions about games of chance. In 1654 Blaise Pascal and Pierre de Fermat exchanged letters about how to share the prize fairly when a game was stopped early, and their ideas helped to start the subject.</p>
<p>The more times you repeat an experiment, the closer the relative frequency usually gets to the theoretical probability. This is called the law of large numbers. It does not mean the past evens out the future: a fair coin that has landed heads five times in a row still has a probability of 1/2 of heads next time. Believing otherwise is the gambler's fallacy.</p>
<p>It is often easier to find the chance that something does not happen. The probabilities of all the outcomes add up to 1, so P(at least one) = 1 &minus; P(none). Every answer also depends on the model: the sample space and whether the outcomes are equally likely.</p>`,
    next: {
      'conditional-probability': 'how the chance of one event changes once you know another has happened.',
    },
    also: [],
    alevel: [
      { id: 'binomial-positive', why: 'the number of ways of choosing r things from n, used to count outcomes, also gives the coefficients in a binomial expansion.' },
    ],
    subjects: [
      { subject: 'Biology', note: 'If both parents carry one copy of a recessive gene, each child has a 1/4 chance of inheriting two copies.' },
      { subject: 'Insurance', note: 'Insurers use the probability of events such as accidents or floods, from past records, to set prices.' },
      { subject: 'Games', note: 'With two dice, a total of 7 is the most likely, with 6 of the 36 outcomes, a probability of 1/6.' },
    ],
    puzzle: {
      q: 'How many people must be in a room before it is more likely than not that two of them share a birthday? (Ignore 29 February and assume every day is equally likely.) Guess first!',
      a: 'The answer is 23. Find the chance that all the birthdays are different: 365/365 &times; 364/365 &times; 363/365 and so on, down to 343/365 for the 23rd person. That multiplies to about 0.493. So the chance that at least two share a birthday is 1 &minus; 0.493 = 0.507, a little over a half. With 22 people it is about 0.476, so 23 is the first number that works.',
    },
  },

  'sine-cosine-rules': {
    deeper: `<p>The {term:sine-rule|sine rule} hides a circle. Draw the circle through all three corners of any triangle. Then a &divide; sin A, b &divide; sin B and c &divide; sin C all equal the diameter of that circle. For example, if a side of 10 cm is opposite an angle of 30&deg;, the diameter is 10 &divide; sin 30&deg; = 20 cm.</p>
<p>The {term:cosine-rule|cosine rule} is Pythagoras with a correction. In c&sup2; = a&sup2; + b&sup2; &minus; 2ab cos C, the last term vanishes when C = 90&deg;, because cos 90&deg; = 0, and you are back to a&sup2; + b&sup2;. If C is obtuse, cos C is negative, so c&sup2; is bigger than a&sup2; + b&sup2;. If C is acute, c&sup2; is smaller. So the rule tells you what kind of angle a triangle has before you find it.</p>
<p>Surveyors use both rules together. Measure one baseline carefully, then measure angles to a far-off point from each end. The rules give every other length without walking there. This method is called triangulation.</p>`,
    next: {
      'three-d-pythagoras-trig': 'the cosine rule and the area formula are used on triangles inside cuboids and pyramids.',
    },
    also: [],
    alevel: [
      { id: 'trig-triangles', why: 'the rules again, with the area formula &frac12;ab sin C, and proofs of why they work.' },
      { id: 'radians', why: 'angles measured in a new unit, so that arcs and sectors become simple.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'Surveyors have long mapped land by triangulation, measuring angles from known points.' },
      { subject: 'Physics', note: 'The size of the resultant of two forces that are not at right angles to each other can be found with the cosine rule.' },
      { subject: 'Navigation', note: 'A ship that has sailed two legs at different bearings can find its distance from the start using the cosine rule.' },
    ],
    puzzle: {
      q: 'A triangle has sides 7 cm, 8 cm and 9 cm. Find its largest angle. Then use the sine rule to find the diameter of the circle that passes through all three corners.',
      a: 'The largest angle is opposite the longest side, 9 cm. cos C = (7&sup2; + 8&sup2; &minus; 9&sup2;) &divide; (2 &times; 7 &times; 8) = 32 &divide; 112 = 2/7, so C = 73.4&deg; (1 dp). The diameter is 9 &divide; sin 73.4&deg; = 9.39 cm (3 sf). Check with another side: 7 &divide; sin A should give the same, where cos A = (64 + 81 &minus; 49) &divide; (2 &times; 8 &times; 9) = 2/3, so A = 48.2&deg; and 7 &divide; sin 48.2&deg; = 9.39 cm.',
    },
  },

  solids: {
    deeper: `<p>A cone holds exactly one third of the volume of the cylinder with the same base and height. A pyramid holds one third of the prism with the same base and height. Why one third? A proof needs the idea of adding up very many thin slices, which is what calculus does at A level.</p>
<p>The sphere formulas are V = 4/3 &pi;r&sup3; and surface area 4&pi;r&sup2;. The surface area is exactly four times the area of the sphere's biggest flat circle. Archimedes, an ancient Greek mathematician, is traditionally credited with first working out how a sphere compares with the cylinder that fits snugly around it. His result is the puzzle below.</p>
<p>Scaling is the big idea. Make a solid k times longer in every direction and its lengths grow by k, its areas by k&sup2; and its volumes by k&sup3;. That is why a mouse and an elephant cannot be scaled copies of each other: the elephant's weight grows faster than the strength of its bones.</p>`,
    next: {
      'three-d-pythagoras-trig': 'harder problems with the same right-angled triangles inside pyramids, wedges and cuboids.',
    },
    also: [],
    alevel: [
      { id: 'definite-integrals', why: 'integration adds up thin slices, which is how the volume formulae are proved.' },
      { id: 'vectors-3d', why: 'points and lines in 3D space, with distances found by using Pythagoras twice.' },
    ],
    subjects: [
      { subject: 'Biology', note: 'Small cells have a large surface area compared with their volume, which helps them take in what they need.' },
      { subject: 'Chemistry', note: 'Powder reacts faster than a lump of the same mass because far more of its surface is exposed.' },
      { subject: 'Physics', note: 'Of all shapes with the same volume, the sphere has the smallest surface area. This is one reason why soap bubbles are round.' },
    ],
    puzzle: {
      q: 'A sphere of radius 3 cm fits snugly inside a cylinder, touching the curved side, the lid and the base. What fraction of the cylinder is filled by the sphere?',
      a: 'The cylinder has radius 3 cm and height 6 cm, so its volume is &pi; &times; 3&sup2; &times; 6 = 54&pi; cm&sup3;. The sphere is 4/3 &times; &pi; &times; 3&sup3; = 36&pi; cm&sup3;. The fraction is 36&pi; &divide; 54&pi; = 2/3. The &pi; cancels, and the answer is 2/3 whatever the radius.',
    },
  },

  'circle-theorems': {
    deeper: `<p>Most circle theorems come from one fact about isosceles triangles. Two radii of a circle are equal, so the triangle they make is isosceles. Use that on a few triangles inside a circle and you can prove the {term:angle-at-centre|angle at the centre} theorem. The {term:angle-in-semicircle|angle in a semicircle} and the angles in the same segment follow from it. The angle in a semicircle theorem is traditionally credited to Thales, an ancient Greek mathematician.</p>
<p>Several theorems also work backwards. If a quadrilateral has opposite angles adding to 180&deg;, a circle can be drawn through all four corners. Any triangle has such a circle, but four points chosen at random usually do not.</p>
<p>The same angle appears all along an arc. Choose any two points A and B. On one side of AB, the points that see AB at a fixed angle form an arc of a circle through A and B.</p>`,
    next: {
      'circle-equation': 'a tangent meets the radius at a right angle, which lets you find the equation of a tangent on a grid.',
      proof: 'the theorems themselves are proved from the fact that two radii are equal, so the triangle they make is isosceles.',
    },
    also: [],
    alevel: [
      { id: 'circles', why: 'the equation of a circle, and why a tangent is at right angles to the radius.' },
      { id: 'proof-methods', why: 'writing a chain of reasons that leaves no gaps, as you do in circle theorem proofs.' },
    ],
    subjects: [
      { subject: 'Sport', note: 'The angle at which a footballer sees the two goalposts is the same at every point on one arc of a circle through the posts.' },
      { subject: 'Engineering', note: 'To find the centre of a round object, place a set square with its right angle on the edge. The points where its sides cross the edge are the ends of a diameter.' },
      { subject: 'Navigation', note: 'Sailors have used the angle between two landmarks as a danger angle. Keep the angle the same and the ship follows a circular arc.' },
    ],
    puzzle: {
      q: 'You have a ruler, a pencil and a set square (it has a right angle), and a circle drawn on paper with its centre not marked. How can you find the centre?',
      a: 'Put the corner of the set square on the circle, and mark the two points where its sides cross the circle again. The angle in a semicircle is 90&deg;, so the line joining those two points is a diameter. Draw it. Move the set square to a different place on the circle and draw a second diameter. The two diameters cross at the centre.',
    },
  },

  bounds: {
    deeper: `<p>A measurement is really an interval. A length given as 12 cm to the nearest cm could be anywhere from 11.5 cm up to, but not including, 12.5 cm. So a measurement is not one number, and a calculation using it is not one number either.</p>
<p>Errors can pile up or cancel, so you must be careful which bound you use. The largest possible sum uses the upper bounds of both. The smallest possible difference a &minus; b uses the lower bound of a and the upper bound of b. The same care applies when dividing.</p>
<p>Subtracting two nearly equal measurements can wipe out most of what you know. Two lengths of 10.0 m and 9.9 m, each to the nearest 0.1 m, have a difference of 0.1 m, but the true difference could be anywhere from almost 0 m to almost 0.2 m. Computers store most decimals only approximately, so scientists have to watch out for this in their programs.</p>`,
    next: {},
    also: [],
    alevel: [
      { id: 'roots-change-of-sign', why: 'showing that an equation has a solution in a small interval.' },
      { id: 'trapezium-rule', why: 'an estimate of an area, where you judge whether it is too big or too small.' },
    ],
    subjects: [
      { subject: 'Science', note: 'Every experimental result has an uncertainty, which is the same idea as bounds.' },
      { subject: 'Engineering', note: 'A part is made to a tolerance: it passes if its size is between two limits.' },
      { subject: 'Sport', note: 'Races are timed to a hundredth of a second, so a time is only as accurate as the measuring system allows.' },
    ],
    puzzle: {
      q: 'A rectangle is measured as 8 cm by 5 cm, each to the nearest cm. Find the greatest and the least possible perimeter and area.',
      a: 'The length is between 7.5 cm and 8.5 cm, and the width between 4.5 cm and 5.5 cm. Greatest perimeter: 2 &times; (8.5 + 5.5) = 28 cm. Least perimeter: 2 &times; (7.5 + 4.5) = 24 cm. Greatest area: 8.5 &times; 5.5 = 46.75 cm&sup2;. Least area: 7.5 &times; 4.5 = 33.75 cm&sup2;. So the area from the rounded measurements, 40 cm&sup2;, could be out by more than 6 cm&sup2; in either direction.',
    },
  },

  'algebraic-fractions': {
    deeper: `<p>{term:algebraic-fraction|Algebraic fractions} follow the same rules as number fractions: find a {term:common-denominator|common denominator} to add, and cancel common factors to simplify. The one new trap is that you can only cancel a factor that multiplies everything above and below, not a term that is added.</p>
<p>Cancelling has a hidden cost. (x&sup2; &minus; 1) &divide; (x &minus; 1) simplifies to x + 1, but only when x is not 1, because you may never divide by zero. The graph of the original is the line y = x + 1 with a single point missing, a hole at x = 1.</p>
<p>Adding is easy, but you can also go backwards. 1/(x &minus; 1) &minus; 1/(x + 1) = 2/(x&sup2; &minus; 1). Splitting a fraction into simpler pieces like this, called partial fractions, is a useful trick at A level.</p>`,
    next: {},
    also: [
      { id: 'functions-graphs', why: 'the graph of y = 1/x is an algebraic fraction drawn, with a curve that never touches the axes.' },
    ],
    alevel: [
      { id: 'algebraic-fractions', why: 'the same skills with harder fractions, and splitting a fraction into partial fractions.' },
      { id: 'integration-fractions', why: 'partial fractions make some fractions possible to integrate.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'When two resistors are joined side by side, the total resistance R satisfies 1/R = 1/R<sub>1</sub> + 1/R<sub>2</sub>.' },
      { subject: 'Physics', note: 'A simple lens obeys 1/u + 1/v = 1/f, a sum of three fractions linking distances and focal length.' },
      { subject: 'Everyday maths', note: 'If one tap fills a bath in a minutes and another in b minutes, together they fill 1/a + 1/b of the bath each minute.' },
    ],
    puzzle: {
      q: 'Tap A fills a tank in x minutes. Tap B is slower and takes 3 minutes longer. Together they fill it in 2 minutes. Find x.',
      a: 'In one minute the taps fill 1/x and 1/(x + 3) of the tank, and together they fill 1/2. So 1/x + 1/(x + 3) = 1/2. Multiply by 2x(x + 3): 2(x + 3) + 2x = x(x + 3), which gives 4x + 6 = x&sup2; + 3x, so x&sup2; &minus; x &minus; 6 = 0, or (x &minus; 3)(x + 2) = 0. A time cannot be negative, so x = 3: tap A takes 3 minutes and tap B takes 6. Check: 1/3 + 1/6 = 1/2.',
    },
  },

  iteration: {
    deeper: `<p>An {term:iterative-formula|iterative formula} feeds each answer back in to get the next. Whether it settles down depends on the graph. Draw y = g(x) and the line y = x. Where they cross is the value the iteration is looking for. If the curve is less steep than the line there (its gradient is between &minus;1 and 1), the steps close in on it. If it is steeper, they move away.</p>
<p>A famous example finds a square root. To approach &radic;2, start with a guess x and replace it by the average of x and 2 &divide; x. It is often called the Babylonian method, and it homes in remarkably fast: the number of correct digits roughly doubles with each step.</p>
<p>A close relative, the Newton-Raphson method (the square-root trick above is a special case of it), uses the gradient of a curve to improve a guess. Iteration can also behave wildly. For some simple formulae, such as models of animal populations, the values never settle but jump about unpredictably.</p>`,
    next: {},
    also: [],
    alevel: [
      { id: 'iteration', why: 'when iterations work, how fast they work, and the Newton-Raphson method.' },
      { id: 'roots-change-of-sign', why: 'proving a solution lies in an interval before you start iterating.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'Many numerical methods, such as finding roots, repeat a step until the answer stops changing in the digits you care about.' },
      { subject: 'Biology', note: 'Population models often work year by year: this year\'s population is calculated from last year\'s, which is iteration.' },
      { subject: 'Finance', note: 'A loan balance is updated every month: add the interest, take off the payment, and repeat.' },
    ],
    puzzle: {
      q: 'Start with x<sub>0</sub> = 1 and use x<sub>n+1</sub> = (x<sub>n</sub> + 2 &divide; x<sub>n</sub>) &divide; 2. Work out x<sub>1</sub>, x<sub>2</sub> and x<sub>3</sub>, and compare with &radic;2 = 1.41421356...',
      a: 'x<sub>1</sub> = (1 + 2) &divide; 2 = 1.5. x<sub>2</sub> = (1.5 + 2 &divide; 1.5) &divide; 2 = 17/12 = 1.41667 (5 dp). x<sub>3</sub> = (17/12 + 24/17) &divide; 2 = 577/408 = 1.414216 (6 dp). The true value is 1.414214 (6 dp), so after only three steps x<sub>3</sub> is within 0.000003 of &radic;2, and the first five decimal places (1.41421) already match.',
    },
  },

  'functions-graphs': {
    deeper: `<p>A graph is a picture of a rule. The same few moves change many graphs in the same way: f(x) + a slides the graph up, f(x + a) slides it sideways, and &minus;f(x) flips it over the x-axis. Learn these moves once and they work for every curve.</p>
<p>The shape of a graph tells you about its equation. A cubic always crosses the x-axis at least once, but may cross it three times. A graph that is a mirror image of itself in the y-axis, such as y = x&sup2;, is called even. One that looks the same after a half turn about the origin, such as y = x&sup3;, is called odd.</p>
<p>Calculus asks one more question: how steep is a curve at one exact point? The answer is the gradient of the tangent there, found at A level by differentiating. It connects the shape of a curve to its equation.</p>`,
    next: {
      'rates-of-change': 'a curve has a gradient that changes, so you find average rates from chords and the rate at a point from a tangent.',
      differentiation: 'the turning points of a curve come from its equation, and its shape shows which is a maximum.',
    },
    also: [],
    alevel: [
      { id: 'functions', why: 'domain, range, inverse and composite functions, written with proper notation.' },
      { id: 'graph-transformations', why: 'stretches as well as slides and flips, shown on any graph.' },
      { id: 'graphs-polynomials', why: 'sketching cubics and quartics from their factors, and graphs of reciprocals.' },
      { id: 'differentiation-basics', why: 'the exact gradient of a curve at any point.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'Ignoring air resistance, the path of a thrown ball is a parabola, the graph of a quadratic.' },
      { subject: 'Biology', note: 'A population with plenty of food can grow exponentially, and its graph curves steeply upwards.' },
      { subject: 'Economics', note: 'Supply and demand are drawn as curves, and the price where they cross is the point where the market balances.' },
    ],
    puzzle: {
      q: 'The curve y = x&sup2; + k and the line y = 2x touch at exactly one point. Find k and the point where they touch.',
      a: 'Where they meet, x&sup2; + k = 2x, so x&sup2; &minus; 2x + k = 0. Touching at one point means one solution, so the discriminant is zero: (&minus;2)&sup2; &minus; 4 &times; 1 &times; k = 4 &minus; 4k = 0, so k = 1. Then x&sup2; &minus; 2x + 1 = (x &minus; 1)&sup2; = 0, so x = 1 and y = 2. They touch at (1, 2). Check: 1&sup2; + 1 = 2 and 2 &times; 1 = 2.',
    },
  },

  'histograms-cumulative-frequency': {
    deeper: `<p>In a {term:histogram|histogram} it is the area of a bar, not its height, that shows the frequency. Frequency density is frequency &divide; class width, so a wide class is not made to look more important than a narrow one.</p>
<p>A cumulative frequency graph gives an estimate of the median and quartiles. It assumes the values in each class are spread evenly, which is rarely exactly true. So an answer read from the graph is an estimate, and you should say so.</p>
<p>Now imagine a histogram with more and more data and narrower and narrower bars. The tops of the bars start to look like a smooth curve, and the total area under it stays equal to the total frequency. Probabilities for measurements such as height are found from areas like this. That idea is behind the normal distribution, which you meet at A level.</p>`,
    next: {},
    also: [],
    alevel: [
      { id: 'definite-integrals', why: 'area under a curve is found by adding up thin strips, much like the bars of a histogram.' },
    ],
    subjects: [
      { subject: 'Health', note: 'Child growth charts use percentile lines, which come from cumulative frequency in a large group of children.' },
      { subject: 'Geography', note: 'A population pyramid is a histogram of ages, laid on its side and split into male and female.' },
      { subject: 'Economics', note: 'Incomes usually have a long tail of high earners, so the mean is above the median.' },
    ],
    puzzle: {
      q: 'A histogram has three bars. For 0 &lt; x &le; 10 the frequency density is 2. For 10 &lt; x &le; 30 the frequency density is 1.5. For 30 &lt; x &le; 60 the frequency density is 0.5. Find the total frequency, and estimate how many values are 20 or less.',
      a: 'Frequency = frequency density &times; class width. The three classes have 2 &times; 10 = 20, 1.5 &times; 20 = 30 and 0.5 &times; 30 = 15 values, so the total is 65. For the number 20 or less, take all 20 from the first class, plus half of the second class, because 10 to 20 is half of its width: 1.5 &times; 10 = 15. The estimate is 20 + 15 = 35.',
    },
  },

  'three-d-pythagoras-trig': {
    deeper: `<p>Every question on this page is a flat triangle in disguise. At A level you will give each corner coordinates instead. If A is (0, 0, 0) and G is (12, 4, 3), the length AG is &radic;(12&sup2; + 4&sup2; + 3&sup2;) = &radic;169 = 13, with no triangle drawn at all. This is Pythagoras in three dimensions as a distance formula.</p>
<p>The angle between two lines also gets a formula. It comes from the scalar product of two vectors, and it replaces the cosine rule you used for triangle ACF.</p>
<p>The slope angle of a wedge is really the angle between two planes. At GCSE you find it along the line of steepest slope, which is at right angles to the place where the two planes meet.</p>`,
    next: {},
    also: [],
    alevel: [
      { id: 'vectors-3d', why: 'points, lines and angles in 3D space, found with coordinates instead of drawn triangles.' },
    ],
    subjects: [
      { subject: 'Building', note: 'The pitch of a roof is the angle between a sloping face and the horizontal, found from the height and the half-span.' },
      { subject: 'Surveying', note: 'The height of a tower or a hill can be found from angles of elevation measured at two points on the ground, without climbing it.' },
      { subject: 'Computing', note: 'Games and design software store every corner of a model as three coordinates and use the three-dimensional distance formula for lengths.' },
    ],
    puzzle: {
      q: 'A cube has sides of 1 m. How much longer is its longest straight line (a space diagonal) than the longest straight line on one face? Give your answer in metres, to 2 decimal places.',
      a: 'A face diagonal is &radic;(1&sup2; + 1&sup2;) = &radic;2 = 1.414&hellip; m. The space diagonal is &radic;(1&sup2; + 1&sup2; + 1&sup2;) = &radic;3 = 1.732&hellip; m. The difference is 1.732&hellip; &minus; 1.414&hellip; = 0.318&hellip;, which is about 0.32 m.',
    },
  },

  proof: {
    deeper: `<p>Some famous statements look true for a very long time and then fail. The expression n&sup2; + n + 41 gives a prime for every n from 0 to 39, but n = 40 gives 1681 = 41&sup2;. Mathematicians therefore ask for a proof, however many examples agree.</p>
<p>A proof can also show that something cannot be done. The ancient Greeks proved that no fraction squares to exactly 2, which is why &radic;2 is irrational. The proof starts by supposing that such a fraction exists, and then shows that this leads to a contradiction. That method is called proof by contradiction, and you will meet it at A-level.</p>
<p>In geometry, Euclid built a whole subject from a few starting facts, and proved everything else from them, one step at a time. The proofs on this page work the same way: each line follows from an earlier one for a stated reason.</p>`,
    next: {},
    also: [
      { id: 'algebraic-fractions', why: 'to prove that two algebraic fractions are equal, you start on one side and simplify step by step.' },
      { id: 'sequences', why: 'the nth term of a sequence is a proof-style statement about every term at once.' },
    ],
    alevel: [
      { id: 'proof-methods', why: 'proof by deduction, proof by exhaustion and proof by contradiction, with the same habit of a reason for every line.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'Programmers test code with examples, but for software that must never fail, such as in aircraft, they use formal proofs that the code is correct for every input.' },
      { subject: 'Law', note: 'A legal argument is a chain of reasons from the evidence to a conclusion, and one weak link can break the whole case, as it can in a proof.' },
      { subject: 'Science', note: 'A scientist can disprove a theory with one experiment that disagrees with it, but no number of agreeing experiments proves it, which is the idea of a counter-example.' },
    ],
    puzzle: {
      q: 'Try 1 &times; 2 &times; 3 &times; 4 + 1 = 25 and 2 &times; 3 &times; 4 &times; 5 + 1 = 121. Both are square numbers. Is the product of four consecutive integers, plus 1, always a square?',
      a: 'Yes. Let the integers be n, n + 1, n + 2 and n + 3. Multiply the outer pair and the inner pair: n(n + 3) = n&sup2; + 3n and (n + 1)(n + 2) = n&sup2; + 3n + 2. Call n&sup2; + 3n = m. The product plus 1 is m(m + 2) + 1 = m&sup2; + 2m + 1 = (m + 1)&sup2;, a square.',
    },
  },

  'circle-equation': {
    deeper: `<p>Move the centre and the equation changes in a way you already know. A circle with centre (a, b) and radius r has equation (x &minus; a)&sup2; + (y &minus; b)&sup2; = r&sup2;. It is the same Pythagoras idea, measured from (a, b) instead of from O.</p>
<p>A line and a circle can meet twice, once or never. Put the line into the circle's equation and you get a quadratic. Two solutions mean two crossing points, one repeated solution means the line is a tangent, and no solution means it misses. For example, y = 6 &minus; x and x&sup2; + y&sup2; = 18 give x&sup2; + (6 &minus; x)&sup2; = 18, which simplifies to x&sup2; &minus; 6x + 9 = 0, or (x &minus; 3)&sup2; = 0. There is only one solution, x = 3, so the line touches the circle at (3, 3).</p>
<p>Look for whole numbers. The circle x&sup2; + y&sup2; = 25 passes through (3, 4) and (4, 3) because 3&sup2; + 4&sup2; = 5&sup2;, so Pythagorean triples turn up as points on circles with whole-number coordinates.</p>`,
    next: {},
    also: [
      { id: 'functions-graphs', why: 'a circle is a curve like the ones plotted from tables of values, but its equation has x and y both squared.' },
    ],
    alevel: [
      { id: 'circles', why: 'circles with any centre, and tangents and normals found with the same perpendicular-gradient idea.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'A game checks whether a shot hits a round target by working out x&sup2; + y&sup2; for the hit point and comparing it with r&sup2;.' },
      { subject: 'Radar and sonar', note: 'A radar that sees 50 kilometres picks out every position with x&sup2; + y&sup2; no bigger than 50&sup2; = 2500.' },
      { subject: 'Engineering', note: 'A wheel rolling on level ground touches it at one point, and the ground is the tangent to the wheel at that point, at right angles to the radius.' },
    ],
    puzzle: {
      q: 'How many points with whole-number coordinates (positive, negative or zero) are on the circle x&sup2; + y&sup2; = 25?',
      a: 'Look for two square numbers that add to 25: 0 + 25 and 9 + 16. Using 0 + 25 gives (5, 0), (&minus;5, 0), (0, 5) and (0, &minus;5): 4 points. Using 9 + 16 gives (&plusmn;3, &plusmn;4) and (&plusmn;4, &plusmn;3): 8 points. That is 12 points in all.',
    },
  },

  'rates-of-change': {
    deeper: `<p>The idea of a tangent as the limit of chords is the start of calculus. If the distance is s = t&sup2;, the chord from t = 3 to t = 3 + h has gradient 6 + h, and as h shrinks to 0 the gradient becomes exactly 6. Doing this for any t gives the gradient 2t, so the speed at time t is 2t metres per second. That rule is found by differentiating, which you meet at A-level.</p>
<p>The area under a curve has a matching idea. Trapezia with narrower and narrower strips give estimates that close in on one number, the exact area. For v = 8t &minus; t&sup2; between 0 and 8 seconds, 2 strips give 64 m, 4 strips give 80 m and 8 strips give 84 m, closing in on 85.33&hellip; m. Finding that exact number is called integration.</p>
<p>The two ideas are linked. Speed is the gradient of distance, and distance is the area under speed. Going from distance to speed and going from speed to distance undo each other, which is one of the most useful facts in all of mathematics.</p>`,
    next: {
      differentiation: 'a rule that gives the gradient of a curve at any point, without drawing the tangent.',
    },
    also: [],
    alevel: [
      { id: 'differentiation-basics', why: 'the gradient of a tangent found exactly, as the limit of chord gradients.' },
      { id: 'definite-integrals', why: 'the area under a curve found exactly, as the limit of sums of thin strips.' },
      { id: 'trapezium-rule', why: 'the estimate of an area with trapezia, written as a formula.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'the gradient of a distance-time graph is speed, the gradient of a velocity-time graph is acceleration, and the area under a velocity-time graph is the distance travelled.' },
      { subject: 'Economics', note: 'the gradient of a cost curve at a point shows how fast the cost is rising at that level of output.' },
      { subject: 'Medicine', note: 'the area under a graph of the concentration of a drug in the blood against time is used to measure how much of the drug the body has been exposed to.' },
    ],
    puzzle: {
      q: 'A car&rsquo;s speed rises steadily from 0 to 20 m/s in 10 seconds. How far does it travel? How far would it travel in 10 seconds at a steady 10 m/s?',
      a: 'The distance is the area of a triangle: {frac:1/2} &times; 10 &times; 20 = 100 m. At a steady 10 m/s the distance is 10 &times; 10 = 100 m. They are the same, because when the speed changes steadily the average speed is halfway between the start and end speeds, (0 + 20) &divide; 2 = 10 m/s.',
    },
  },
  differentiation: {
    deeper: `<p>If you differentiate a second time, you get the rate at which the gradient itself changes. For y = x&sup2; the gradient is 2x, and differentiating again gives 2. That is positive, so the gradient is always increasing, which is why the curve bends upwards into a U shape. At a turning point, a positive second result means a minimum and a negative one means a maximum.</p>
<p>The rule does not always give two turning points for a cubic. For y = x&sup3; the gradient is 3x&sup2;, which is 0 at x = 0. But it is positive on both sides, so the curve goes up, is level for a moment, and goes up again. A point like that is called a point of inflection.</p>
<p>You can also run the rule backwards: add 1 to the power, then divide by the new power. This is called integration, and it finds the area under a curve.</p>`,
    next: {},
    also: [
      { id: 'direct-inverse-proportion', why: 'the curve y = k/x of inverse proportion has a gradient you can now find.' },
    ],
    alevel: [
      { id: 'differentiation-basics', why: 'the rule proved from chords, and used with powers that are fractions.' },
      { id: 'differentiation-applications', why: 'tangents, normals and turning points, with the second derivative as a test.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'velocity and acceleration come from differentiating displacement.' },
      { subject: 'Business and economics', note: 'the greatest profit and the least cost are turning points.' },
      { subject: 'Biology and medicine', note: 'the rate at which a medicine leaves the blood is the gradient of a curve.' },
    ],
    puzzle: {
      q: 'Differentiate the area of a circle, &pi;r&sup2;, thinking of r as the letter that changes. Then differentiate the volume of a sphere, {frac:4/3}&pi;r&sup3;. What do you notice about the two answers?',
      a: 'The area gives 2&pi;r, the circumference of the circle. The volume gives 4&pi;r&sup2;, the surface area of the sphere. When the radius grows a little, the extra part is a thin ring or a thin skin, and its size is the edge multiplied by the small extra radius.',
    },
  },

  'conditional-probability': {
    deeper: `<p>The rule behind the tree diagram is P(A given B) = P(A and B) &divide; P(B). The order matters: P(A given B) is usually not the same as P(B given A). Most people mix these up without noticing.</p>
<p>Here is a famous example. A disease affects 1 person in 100. A test is correct 95% of the time, whether or not you have the disease. You test positive. What is the chance you have it? Many people say 95%, but it is only about 16%. In 2000 people, 20 are ill and 19 of them test positive. Of the 1980 healthy people, 5% (99 people) also test positive. So 19 of the 118 positive tests are for ill people, which is about 16%. A {term:frequency-tree|frequency tree} makes it clear.</p>
<p>Turning P(positive given ill) into P(ill given positive) is called Bayes' theorem, named after Thomas Bayes, an 18th-century minister and mathematician.</p>`,
    next: {},
    also: [],
    alevel: [
      { id: 'binomial-positive', why: 'the chance of exactly r successes in n repeated trials uses the numbers from a binomial expansion.' },
    ],
    subjects: [
      { subject: 'Medicine', note: 'Doctors must think about how common a condition is, as well as how accurate a test is, before they interpret a positive result.' },
      { subject: 'Computing', note: 'Some email spam filters use Bayes\' theorem: how likely is a message to be spam, given the words in it?' },
      { subject: 'Law', note: 'The prosecutor\'s fallacy is mixing up P(evidence given innocent) with P(innocent given evidence).' },
    ],
    puzzle: {
      q: 'A school has 1000 students. 40 of them play in the orchestra, and 30 of those 40 are in Year 10 or below. Of the 960 who do not play in the orchestra, 480 are in Year 10 or below. A student chosen at random is in Year 10 or below. What is the probability that they play in the orchestra?',
      a: 'Count the students in Year 10 or below: 30 + 480 = 510. Of those, 30 play in the orchestra, so the probability is 30 &divide; 510 = 1/17, which is about 0.059. Notice that P(Year 10 or below given orchestra) = 30/40 = 0.75 is a very different number. P(A given B) and P(B given A) are not the same.',
    },
  },

  averages: {
    deeper: `<p>The {term:mean|mean}, {term:median|median} and {term:mode|mode} answer different questions, and they can disagree. Think of the data as equal weights on a ruler: the mean is where the ruler balances. The median is the middle value, which hardly cares how extreme the biggest values are. In maths terms, the median is the value with the smallest total distance to all the data, and the mean is the one with the smallest total of squared distances.</p>
<p>That is why one huge {term:outlier|outlier} moves the mean a lot and the median very little. Imagine five salaries of &pound;30 000 and one of &pound;300 000. The mean is &pound;75 000, but the median is &pound;30 000. Neither is wrong, but each tells a different story, so ask which story you want.</p>
<p>An average does not say how spread out the data is. Two classes can both have a mean of 60% but one has everyone near 60% and the other has pupils at 20% and 100%. At A level, a number called the standard deviation measures spread.</p>`,
    next: {
      'histograms-cumulative-frequency': 'these charts show the whole spread of the data, not only the middle.',
    },
    also: [],
    alevel: [],
    subjects: [
      { subject: 'Sport', note: 'A cricketer\'s batting average is their total runs divided by the number of times they were out, not the number of innings.' },
      { subject: 'Geography', note: 'Climate figures are usually given as averages over many years, so one wet or dry year does not distort them.' },
      { subject: 'Economics', note: 'Reports of average income can mean the mean or the median, and the two can be very different.' },
    ],
    puzzle: {
      q: 'Five whole numbers have a mean of 6, a median of 5 and a mode of 4. Find a set of five that works, then find how many different sets there are.',
      a: 'Put them in order: a, b, c, d, e. The median is the middle one, so c = 5. The total is 5 &times; 6 = 30. For 4 to be the mode, it must appear at least twice, so a = b = 4. That leaves d + e = 30 &minus; 4 &minus; 4 &minus; 5 = 17. d and e are at least 5. But d cannot be 5, because then 5 would appear twice and tie with 4 as the mode. So d is at least 6. Also d and e cannot be equal, because 17 is odd, so d is less than e. The sets are 4, 4, 5, 6, 11 and 4, 4, 5, 7, 10 and 4, 4, 5, 8, 9. There are exactly 3.',
    },
  },
  surds: {
    deeper: `<p>A calculator shows &radic;2 as 1.41421356&hellip;, but that is only an approximation. &radic;2 itself is the exact number that gives 2 when you square it. This is why answers are often left as surds: no rounding has crept in.</p>
<p>Why is &radic;2 {term:irrational}? Suppose &radic;2 = a/b, a fraction in its simplest form. Squaring gives a&sup2; = 2b&sup2;, so a&sup2; is even, so a is even. Write a = 2c. Then 4c&sup2; = 2b&sup2;, so b&sup2; = 2c&sup2;, and b is even as well. But a and b were both even, so the fraction was not in its simplest form. That is a contradiction, so &radic;2 cannot be a fraction. This is called a proof by contradiction. Many people think the discovery goes back to followers of Pythagoras in ancient Greece, though the stories are hard to check.</p>
<p>Take care with the rules. &radic;a &times; &radic;b = &radic;(ab) always works, but &radic;a + &radic;b is not &radic;(a + b). For example, &radic;9 + &radic;16 = 3 + 4 = 7, but &radic;25 = 5.</p>`,
    next: {},
    also: [
      { id: 'pythagoras', why: 'the long side of a right-angled triangle is often a surd, such as the diagonal of a unit square, &radic;2.' },
      { id: 'quadratic-equations', why: 'the quadratic formula gives answers such as (3 + &radic;5) &divide; 2, which are exact.' },
      { id: 'trigonometry', why: 'exact values such as sin 60&deg; = &radic;3 &divide; 2 are surds.' },
    ],
    alevel: [
      { id: 'indices-surds', why: 'surds are written as fractional powers, and rationalising is used with more complicated denominators.' },
      { id: 'proof-contradiction', why: 'the proof that &radic;2 is irrational is the classic example of proof by contradiction.' },
    ],
    subjects: [
      { subject: 'Design', note: 'A4, A5 and the other A paper sizes all have sides in the ratio &radic;2 to 1, so folding a sheet in half gives a smaller sheet with the same shape.' },
      { subject: 'Physics', note: 'The time a pendulum takes for one swing depends on the square root of its length (for small swings). A string 4 times as long takes twice as long.' },
      { subject: 'Computing', note: 'A computer cannot store &radic;2 exactly, only a close decimal, so tiny rounding errors can build up in long calculations.' },
    ],
    puzzle: {
      q: 'The number (1 + &radic;5) &divide; 2 is about 1.618. Work out its square, and compare it with (1 + &radic;5) &divide; 2 + 1.',
      a: 'The square is (1 + &radic;5)&sup2; &divide; 4 = (1 + 2&radic;5 + 5) &divide; 4 = (6 + 2&radic;5) &divide; 4 = (3 + &radic;5) &divide; 2. Adding 1 to (1 + &radic;5) &divide; 2 gives (1 + &radic;5 + 2) &divide; 2 = (3 + &radic;5) &divide; 2. They are equal. This number is often called the golden ratio. Check with decimals: 1.618&sup2; = 2.618, and 1.618 + 1 = 2.618.',
    },
  },

  circles: {
    deeper: `<p>The number {term:pi|&pi;} is defined as the circumference divided by the diameter, and it is the same for every circle, large or small. It is {term:irrational}, so its decimal never ends and never repeats. The fraction 22/7 = 3.142857&hellip; and the decimal 3.14 are only approximations to &pi; = 3.14159&hellip;</p>
<p>Why is the area &pi;r&sup2;? Cut a circle into many thin sectors and lay them side by side, point up then point down. The shape is close to a rectangle. Its height is r, and its width is half of the circumference, which is &pi;r. The area is &pi;r &times; r. The thinner the slices, the closer the fit.</p>
<p>More than 2000 years ago, Archimedes trapped &pi; between 223/71 and 22/7 by fitting polygons with 96 sides inside and outside a circle. That is 3.1408&hellip; &lt; &pi; &lt; 3.1428&hellip;</p>`,
    next: {
      'constructions-loci': 'a circle is the locus of points at a fixed distance from a centre, and a pair of compasses draws it.',
      solids: 'cylinders, cones and spheres are built from circles, so their volumes and surface areas use &pi;.',
      'circle-theorems': 'rules about angles in a circle, built on the radius, the chord and the tangent.',
    },
    also: [
      { id: 'similarity', why: 'all circles are similar, which is why circumference &divide; diameter is the same for every circle.' },
      { id: 'sine-cosine-rules', why: 'in the sine rule, a &divide; sin A is the diameter of the circle through the three corners of the triangle.' },
    ],
    alevel: [
      { id: 'circles', why: 'the equation of a circle with any centre, (x &minus; a)&sup2; + (y &minus; b)&sup2; = r&sup2;.' },
      { id: 'radians', why: 'angles measured in radians make the arc length r&theta; and the sector area (1/2)r&sup2;&theta;.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'The Earth\'s circumference round the equator is about 40 000 km, so its radius is about 40 000 &divide; (2&pi;), roughly 6400 km.' },
      { subject: 'Engineering', note: 'A wheel with a diameter of 0.7 m moves forward by the length of its circumference, &pi; &times; 0.7 = 2.2 m (to 1 dp), for each full turn.' },
      { subject: 'Physics', note: 'A satellite on a circular orbit travels the circumference of the circle in one orbit, so speed = 2&pi;r &divide; time for one orbit.' },
    ],
    puzzle: {
      q: 'A circle fits exactly inside a square of side 10 cm, touching all four sides. What fraction of the square does the circle fill? Give your answer as a percentage to 1 decimal place.',
      a: 'The radius is 5 cm, so the circle has area &pi; &times; 5&sup2; = 25&pi; cm&sup2;. The square has area 100 cm&sup2;. The fraction is 25&pi; &divide; 100 = &pi; &divide; 4 = 0.7853&hellip;, which is 78.5% (1 dp). The side length of the square does not matter: the answer is always &pi; &divide; 4.',
    },
  },

  inequalities: {
    deeper: `<p>Multiplying or dividing both sides by a negative number flips the sign. This is because multiplying by &minus;1 reflects the number line, and that reverses the order: 3 &lt; 5, but &minus;3 &gt; &minus;5. So &minus;2x &lt; 6 gives x &gt; &minus;3.</p>
<p>One inequality in x and y shades one side of a line. Several inequalities together leave a region where they are all true. A business with limits on time, money and materials can describe its choices as a region like this, and when the thing you want to make as big or small as possible is a straight-line expression, the best plan is found at one of its corners. This is called linear programming.</p>
<p>Inequalities also prove things. For any positive numbers a and b, the mean (a + b) &divide; 2 is at least &radic;(ab). The reason is that (&radic;a &minus; &radic;b)&sup2; can never be negative. Expand it and you get a &minus; 2&radic;(ab) + b &ge; 0. For a = 1 and b = 9 the mean is 5 and &radic;(ab) = 3. The two are equal only when a = b.</p>`,
    next: {
      bounds: 'a rounded number lies in an interval, and the error interval is written as an inequality.',
    },
    also: [
      { id: 'iteration', why: 'to show a solution lies between two values, you show an expression is below 0 at one end and above 0 at the other.' },
    ],
    alevel: [
      { id: 'inequalities', why: 'inequalities with quadratics, with graphs and with more than one unknown.' },
      { id: 'modulus', why: '|x| &lt; 3 means &minus;3 &lt; x &lt; 3, a double inequality.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'Programs decide what to do by comparing values, such as "if score &ge; 50 then pass".' },
      { subject: 'Everyday life', note: 'A fairground sign saying "you must be at least 1.2 m tall" is the inequality h &ge; 1.2.' },
      { subject: 'Economics', note: 'A budget is an inequality: total spending &le; income. The choices that fit make a region.' },
    ],
    puzzle: {
      q: 'If a &lt; b, is 1/a always bigger than 1/b? Try a = 2 and b = 4. Then try a = &minus;2 and b = 3. Then try a = &minus;4 and b = &minus;2.',
      a: 'a = 2, b = 4: 1/a = 0.5 and 1/b = 0.25, so 1/a is bigger. a = &minus;2, b = 3: 1/a = &minus;0.5 and 1/b = 0.33&hellip;, so 1/a is smaller. a = &minus;4, b = &minus;2: 1/a = &minus;0.25 and 1/b = &minus;0.5, so 1/a is bigger. So the answer is no. 1/a is bigger than 1/b when a and b are both positive or both negative, but not when a is negative and b is positive.',
    },
  },

  'direct-inverse-proportion': {
    deeper: `<p>Direct proportion, y = kx, has a straight-line graph through the origin: double x and y doubles. Inverse proportion, y = k &divide; x, has a curved graph that never touches either axis: double x and y halves. A quick test on a table of values is that y &divide; x stays the same for direct proportion, and x &times; y stays the same for inverse proportion.</p>
<p>Proportion is not always to x itself. If y is proportional to x&sup2;, doubling x makes y four times bigger, as with the area of a square and its side. If y is proportional to 1 &divide; x&sup2;, doubling x makes y four times smaller. This is called an inverse square law. The brightness of a small lamp in open space follows one: twice as far away, a quarter as bright. So does the pull of gravity between two objects.</p>
<p>Check before you assume. Real things are often only roughly proportional. The mass of an animal grows faster than its height, so a person twice as tall is a good deal more than twice as heavy.</p>`,
    next: {},
    also: [
      { id: 'compound-measures', why: 'at a steady speed, distance is directly proportional to time, and the time for a journey is inversely proportional to the speed.' },
      { id: 'similarity', why: 'for similar shapes, lengths are directly proportional to each other, and areas are proportional to the square of a length.' },
      { id: 'functions-graphs', why: 'the graph of y = k &divide; x is the reciprocal graph.' },
    ],
    alevel: [
      { id: 'straight-lines', why: 'direct proportion is the straight line y = mx + c with c = 0.' },
      { id: 'exponentials-logs', why: 'a relationship such as y = ax&sup2; becomes a straight line if you plot log y against log x.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'For a fixed resistor, the current is directly proportional to the voltage: this is Ohm\'s law.' },
      { subject: 'Chemistry', note: 'For a fixed amount of gas at a steady temperature, the pressure is inversely proportional to the volume: this is Boyle\'s law.' },
      { subject: 'Everyday life', note: 'If 6 workers take 10 days to do a job, 12 workers take about 5 days, if they all work at the same rate and do not get in each other\'s way.' },
    ],
    puzzle: {
      q: 'The brightness of a lamp is inversely proportional to the square of the distance from it. At 2 m the brightness is 90 units. What is it at 6 m?',
      a: '6 m is 3 times as far as 2 m, so the brightness is divided by 3&sup2; = 9. 90 &divide; 9 = 10 units. With the rule B = k &divide; d&sup2;: 90 = k &divide; 4, so k = 360. At 6 m, B = 360 &divide; 36 = 10.',
    },
  },

  similarity: {
    deeper: `<p>When every length is multiplied by k, areas are multiplied by k&sup2; and volumes by k&sup3;. Make a giant ant 10 times bigger in every direction and its mass grows by about 1000 times, but the strength of its legs, which depends on their cross-section area, grows by only about 100 times. Animals that are much bigger need thicker legs, not simply larger copies.</p>
<p>Two triangles are similar if two pairs of angles match, because the third pair must then match too. This is the idea behind trigonometry: every right-angled triangle with a 30&deg; angle is similar to every other one, so opposite &divide; hypotenuse is always 1/2. That is why sin 30&deg; is a single number.</p>
<p>Take care with other shapes. Two triangles with the same angles are similar, but two rectangles with the same angles are not: a 1 by 2 rectangle and a 1 by 3 rectangle are both full of right angles, but they have different shapes. A story told about the Greek thinker Thales is that he found the height of a pyramid by measuring its shadow when his own shadow was as long as he was tall.</p>`,
    next: {
      solids: 'similar solids have volumes in the ratio k&sup3;, and a frustum is a cone with a similar smaller cone cut off.',
      proof: 'congruent triangles, which are similar triangles with scale factor 1, are the main tool in geometry proofs.',
    },
    also: [
      { id: 'trigonometry', why: 'right-angled triangles with the same angles are similar, so sin, cos and tan depend only on the angle.' },
      { id: 'direct-inverse-proportion', why: 'matching lengths of similar shapes are directly proportional.' },
    ],
    alevel: [
      { id: 'trig-triangles', why: 'the sine and cosine rules and the area formula all use the fact that ratios of sides depend only on angles.' },
      { id: 'vectors-2d', why: 'multiplying a vector by a number scales its length and keeps its direction, like an enlargement from the origin.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'On a 1:50 000 map, 1 cm is 500 m. Areas scale by the square: 1 cm&sup2; on the map is 250 000 m&sup2;, which is 0.25 km&sup2;.' },
      { subject: 'Design', note: 'Model makers and architects build scale models. A model at 1:20 holds 8000 times less than the real thing, because 20&sup3; = 8000.' },
      { subject: 'Biology', note: 'A large animal has less surface compared with its volume than a small one, which affects how quickly it gains and loses heat.' },
    ],
    puzzle: {
      q: 'A model car is built at a scale of 1:20. Its windscreen has an area of 30 cm&sup2; and its fuel tank holds 5 cm&sup3;. Find the real windscreen area in m&sup2; and the real tank in litres.',
      a: 'The scale factor for lengths is 20. Areas scale by 20&sup2; = 400: 30 &times; 400 = 12 000 cm&sup2;, and 12 000 &divide; 10 000 = 1.2 m&sup2;. Volumes scale by 20&sup3; = 8000: 5 &times; 8000 = 40 000 cm&sup3;, and 40 000 &divide; 1000 = 40 litres.',
    },
  },

  transformations: {
    deeper: `<p>Reflections, rotations and translations keep the size and shape of a figure. Every one of them can be made from reflections alone. Reflecting in two parallel mirror lines gives a translation, twice the distance between the lines. Reflecting in two lines that cross gives a rotation about the crossing point, through twice the angle between the lines. In fact, any one of these moves can be made with at most three reflections.</p>
<p>The order can matter. Take the point (1, 0). Reflect it in the x-axis, then rotate it 90&deg; anticlockwise about the origin: it ends at (0, 1). Do it the other way round, rotate first and then reflect, and it ends at (0, &minus;1).</p>
<p>The symmetries of a shape are the transformations that move it exactly onto itself. A square has eight: four rotations (counting a turn of 0&deg;) and four reflections. Mathematicians study collections of symmetries like this, and the subject is called group theory.</p>`,
    next: {
      vectors: 'a translation is described by a column vector, and vectors give a way to add journeys.',
      'functions-graphs': 'translating, reflecting and stretching a graph changes its equation in a pattern, such as y = f(x) + 2.',
    },
    also: [
      { id: 'similarity', why: 'an enlargement makes a shape that is similar to the original.' },
    ],
    alevel: [
      { id: 'graph-transformations', why: 'translations, reflections and stretches of any graph, written with function notation.' },
      { id: 'vectors-2d', why: 'a translation is a vector added to every point.' },
    ],
    subjects: [
      { subject: 'Computing', note: 'In a game, each frame moves, turns and scales the pictures on screen, and the computer does this with transformations.' },
      { subject: 'Art', note: 'Patterns on wallpaper and tiles repeat by translating, reflecting and rotating. The artist M. C. Escher built many of his famous tessellations this way.' },
      { subject: 'Chemistry', note: 'Some molecules come in two forms that are mirror images of each other, like a left hand and a right hand, and they cannot be turned to match.' },
    ],
    puzzle: {
      q: 'The point P is (2, 1). (a) Reflect it in the x-axis, then rotate the image 90&deg; anticlockwise about the origin. (b) Start again, but rotate first and then reflect. Do you reach the same point?',
      a: '(a) The reflection in the x-axis takes (2, 1) to (2, &minus;1). Rotating 90&deg; anticlockwise takes (x, y) to (&minus;y, x), so (2, &minus;1) goes to (1, 2). (b) Rotating (2, 1) first gives (&minus;1, 2). The reflection then gives (&minus;1, &minus;2). The two answers, (1, 2) and (&minus;1, &minus;2), are different, so the order matters.',
    },
  },

  vectors: {
    deeper: `<p>A vector has both a size and a direction. You add two vectors by following one journey and then the other, and you scale one by multiplying it by a number. Two vectors are parallel if one is a multiple of the other: (2, 3) and (6, 9) are parallel. If AB and BC are parallel and share the point B, then A, B and C lie on one straight line. That is how vectors are used to prove it.</p>
<p>Vectors work in three dimensions too, by adding a third number. The vector (1, 2, 2) has length &radic;(1 + 4 + 4) = 3.</p>
<p>In science, speed has only a size but velocity is a vector. A car going round a track at a steady 30 miles per hour has a constant speed, but its velocity keeps changing because its direction does.</p>`,
    next: {},
    also: [
      { id: 'trigonometry', why: 'the angle a vector makes with the x-axis is found with tan<sup>&minus;1</sup>.' },
      { id: 'bearings', why: 'a distance on a bearing is a vector, with an east part d sin &theta; and a north part d cos &theta;.' },
    ],
    alevel: [
      { id: 'vectors-2d', why: 'position vectors, magnitude and direction, and using vectors to prove geometry results.' },
      { id: 'vectors-3d', why: 'vectors with three components, for points and lines in space.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'A boat that steers across a river at 3 m/s, in a current of 4 m/s, moves relative to the bank at 5 m/s.' },
      { subject: 'Aviation', note: 'A pilot adds the wind to the plane\'s own velocity through the air. The sum is the velocity over the ground.' },
      { subject: 'Computing', note: 'In a game, a character\'s position is updated each frame by adding its velocity vector. A list of numbers in a program is also often called a vector.' },
    ],
    puzzle: {
      q: 'A boat steers due north at 3 m/s across a river that flows due east at 4 m/s. Write its velocity as a column vector (east, north). How fast does it move, and where is it after 10 seconds?',
      a: 'The velocity is (4, 3), the current plus the boat\'s own steering. Its speed is &radic;(4&sup2; + 3&sup2;) = &radic;25 = 5 m/s. After 10 seconds it has moved 10 &times; (4, 3) = (40, 30): 40 m east and 30 m north. That is 50 m from where it started, which is 10 &times; 5.',
    },
  },

  'constructions-loci': {
    deeper: `<p>The ancient Greeks made constructions with an unmarked ruler and a pair of compasses, and nothing else. Some things cannot be done this way. Cutting any angle into three equal parts is impossible in general. For example, a 60&deg; angle cannot be split into three 20&deg; angles this way. So are doubling a cube and making a square with the same area as a circle. These were proved impossible in the 1800s.</p>
<p>Why does the perpendicular bisector construction work? Arcs with the same radius from both ends meet at two points, and the two ends and these two points make a rhombus. The diagonals of a rhombus cross at right angles and cut each other in half. The points on the line are the same distance from both ends, which is exactly what the {term:locus|locus} of points the same distance from A and B means.</p>
<p>Other loci give famous curves. Fix two pins in a board, loop a string round them and pull it tight with a pencil: the pencil draws an ellipse, the locus of points where the two distances add up to the same total.</p>`,
    next: {},
    also: [
      { id: 'circle-theorems', why: 'the centre of the circle through three points is where the perpendicular bisectors of two of the chords meet.' },
      { id: 'bearings', why: 'a scale drawing with bearings uses constructions to find where paths cross.' },
    ],
    alevel: [
      { id: 'circles', why: 'a circle is the locus of points at a fixed distance from a point, and its equation says so.' },
      { id: 'straight-lines', why: 'the perpendicular bisector of two points has an equation that you can work out.' },
    ],
    subjects: [
      { subject: 'Astronomy', note: 'The planets travel in ellipses, with the Sun at one of the two special points, called foci, of each ellipse.' },
      { subject: 'Navigation', note: 'A GPS receiver finds where it is from its distances to several satellites. Each distance puts it on a sphere around that satellite.' },
      { subject: 'Planning', note: 'The area a mobile phone mast covers is a locus: all the points within a certain distance of it.' },
    ],
    puzzle: {
      q: 'Two points A and B are 10 cm apart. Is there a point that is 5 cm from both? Is there one that is 4 cm from both? How many points are 6 cm from both, and how far from the line AB are they?',
      a: 'A point 5 cm from both must be the midpoint of AB: exactly one. 4 cm from both is impossible, because 4 + 4 = 8 is less than 10, so the two circles never meet. 6 cm from both: the circles cross at two points, on the perpendicular bisector, one each side of AB. Each is &radic;(6&sup2; &minus; 5&sup2;) = &radic;11 = 3.3 cm (1 dp) from the line AB.',
    },
  },

  'compound-measures': {
    deeper: `<p>A compound measure is a rate made from two units: speed is distance per time, density is mass per volume, pressure is force per area. Checking the units is a good way to catch a mistake, because a formula that gives metres when you wanted seconds must be wrong. To change units, 1 m/s = 3.6 km/h, because 3600 seconds make an hour and 1000 metres make a kilometre.</p>
<p>Speed shows up in graphs. The gradient of a distance&ndash;time graph is the speed, and the area under a speed&ndash;time graph is the distance travelled. The speed shown on a car's speedometer is the average speed over a very short time, and shrinking that time towards zero is the idea behind calculus.</p>
<p>Density tells you whether something floats. Fresh water has a density of about 1 g/cm&sup3;, so a material with a lower density floats on it. Pressure explains why a high heel can dent a floor that a flat shoe cannot: the same force is spread over a much smaller area.</p>`,
    next: {
      'rates-of-change': 'speed is a rate of change, and a distance-time graph and a velocity-time graph show how it changes.',
    },
    also: [
      { id: 'direct-inverse-proportion', why: 'at a steady speed, distance is directly proportional to time, and time is inversely proportional to speed.' },
    ],
    alevel: [
      { id: 'differentiation-basics', why: 'the speed at one instant is the gradient of the distance&ndash;time graph at that point.' },
      { id: 'definite-integrals', why: 'the distance travelled is the area under the speed&ndash;time graph.' },
      { id: 'differentiation-applications', why: 'rates of change, such as speed or the rate a tank fills, are found from gradients.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'Speed, density and pressure all appear in physics, along with others such as acceleration, which is a change in speed per unit of time.' },
      { subject: 'Geography', note: 'Population density is the number of people per square kilometre, and it is used to compare crowded and empty places.' },
      { subject: 'Everyday life', note: 'Fuel use is often given in litres per 100 km. A smaller number means a car uses less fuel for the same journey.' },
    ],
    puzzle: {
      q: 'A car is travelling at 30 m/s. The limit is 70 miles per hour. Is the car over the limit? Use 1 mile = 1.609 km.',
      a: '30 m/s = 30 &times; 3.6 = 108 km/h. In miles per hour that is 108 &divide; 1.609 = 67.1 mph (1 dp). The car is under the limit, but not by much.',
    },
  },

  bearings: {
    deeper: `<p>Bearings are measured clockwise from north, and written with three figures, so that 045&deg; cannot be confused with anything else. Pilots use the same idea. Runways are numbered by their magnetic compass direction, rounded to the nearest 10&deg; with the last zero left off. A runway marked 27 points along a bearing of about 270&deg;, which is west.</p>
<p>The back bearing is the original bearing plus or minus 180&deg;. It works because the north lines at the two places are parallel, and so the angles between them add to 180&deg;.</p>
<p>A real compass needle points to magnetic north, which is in a different place from the geographic North Pole. The difference, called magnetic variation, depends on where you are and slowly changes over the years, so navigators correct for it.</p>
<p>On a flat map, a straight line looks like the shortest route. On the curved Earth, the shortest route between two faraway places, called a great circle, often looks curved on a flat map. This is why many flights from London to New York pass well north of a straight line on the map. For short distances, the flat-map methods in this course work very well.</p>`,
    next: {
      'sine-cosine-rules': 'a bearing problem often gives a triangle that has no right angle, and the sine and cosine rules solve it.',
    },
    also: [
      { id: 'vectors', why: 'a distance on a bearing is a vector, with an east part d sin &theta; and a north part d cos &theta;.' },
      { id: 'compound-measures', why: 'speed &times; time gives the distance to travel along a bearing.' },
    ],
    alevel: [
      { id: 'trig-triangles', why: 'bearing problems are solved with the sine rule, the cosine rule and the area formula.' },
      { id: 'vectors-2d', why: 'a journey on a bearing is a vector, and a journey in several legs is a sum of vectors.' },
    ],
    subjects: [
      { subject: 'Geography', note: 'In orienteering you set a compass to a bearing and follow it from one point to the next.' },
      { subject: 'Aviation', note: 'Pilots fly on headings given as three-figure bearings, and air traffic controllers call them out the same way.' },
      { subject: 'Computing', note: 'A phone\'s compass and map app give your direction as an angle clockwise from north.' },
    ],
    puzzle: {
      q: 'A ship sails 10 km on a bearing of 090&deg;, then 10 km on a bearing of 180&deg;. On what bearing, and for what distance, must it sail to go straight back to the start?',
      a: 'Bearing 090&deg; is east and 180&deg; is south. So the ship ends 10 km east and 10 km south of the start. To return it must go 10 km west and 10 km north: north-west, a bearing of 315&deg;. The distance is &radic;(10&sup2; + 10&sup2;) = &radic;200 = 14.1 km (1 dp).',
    },
  },
};
