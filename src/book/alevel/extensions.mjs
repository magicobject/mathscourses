// "I want to know more": the optional extension panel on an A-level topic page (it is titled "Beyond the specification").
// Plan: docs/extension-plan.md. Nothing in a panel is needed for the exam.
//
// One entry per topic id. The build (scripts/build-alevel.mjs) expands `{know-more}` on the topic's page from the
// entry, and fails on an unknown topic, a field the A-level profile does not allow, an unknown link target, or a page
// and entry that do not match. ENFORCE_COVERAGE is on (3 Dec 2026, all 47 topics done): a live topic with no panel
// fails the build.
//
//   deeper:     HTML paragraphs, one level beyond the A-level specification. {term:...} shorthands work.
//   next:       { topicId: 'why it builds on this' } for A-level topics this one unlocks (checked against the topic graph).
//   further:    [{ name, why }] topics from Further Maths, as plain text (no links: that course is not in this course).
//   university: [{ name, why }] where it appears in a degree, as plain text.
//   subjects:   [{ subject, note }] where else it turns up. Every claim must be checkable.
//   puzzle:     { q, a } one thing to try, with a worked answer behind a button. Not question markup.
//   gcse:       optional [{ id, why }] back-links to the GCSE topics this builds on (the GCSE course is public, so these link).
//
// No links to other websites: panels stay inside mathscourses.uk (decision, 29 Nov 2026).
// Every panel goes through the maths accuracy gate (someone other than its author checks it).

export const ENFORCE_COVERAGE = true;

export const EXTENSIONS = {
  // ---------- Year 1, batch 1 (the first 11 Year 1 topics, in topic-graph order) ----------

  'proof-methods': {
    deeper: `<p>Checking cases is not proof, and the best-known warning is a formula. {m:n^2+n+41} gives a prime for every whole number from {m:n=0} up to {m:n=39}: forty primes in a row. Then {m:n=40} gives {m:1681}, which is {m:41^2}. A pattern that holds forty times can still fail on the forty-first.</p>
<p>Exhaustion can still be a real proof when the list of cases is finite. The four colour theorem (any map can be coloured with four colours so that regions sharing a border differ) was proved in 1976 by reducing the problem to a large but finite list of cases and checking them by computer. Mathematicians argued for a while about whether a proof nobody can read in one sitting counts; most now accept it.</p>
<p>The words &ldquo;for all&rdquo; and &ldquo;there exists&rdquo; matter. To disprove a &ldquo;for all&rdquo; statement, one counterexample is enough. To prove a &ldquo;there exists&rdquo; statement, one example is enough. Mixing the two up is one of the commonest mistakes in proof.</p>`,
    next: {
      'proof-contradiction': 'assume the opposite of what you want, and show that it leads to something impossible. It uses the same logic of &ldquo;implies&rdquo; and &ldquo;if and only if&rdquo; that you have practised here.',
    },
    further: [
      { name: 'Proof by induction', why: 'proving a statement for every positive whole number, by showing it holds for the first one and passes from each number to the next.' },
    ],
    university: [
      { name: 'Introduction to proof and logic', why: 'the first-year course that makes &ldquo;for all&rdquo;, &ldquo;there exists&rdquo; and how to negate a statement precise.' },
    ],
    subjects: [
      { subject: 'Computer science', note: 'Showing that a program is correct uses the same moves: state what is true at the start, then show that every step keeps it true.' },
      { subject: 'Philosophy', note: 'Logic classes study valid arguments, and mistaking a statement for its converse is a classic fault there as well as in maths.' },
    ],
    puzzle: [
      {
        q: `<p>Show that the product of four consecutive whole numbers, plus 1, is always a perfect square. Try {m:1*2*3*4+1} first, then prove it for the numbers {m:n}, {m:n+1}, {m:n+2} and {m:n+3}.</p>`,
        hint: 'Multiply the outer pair together and the inner pair together, and compare what you get.',
        a: `Check: {m:1*2*3*4+1=25=5^2}. In general, {m:n(n+3)=n^2+3n} and {m:(n+1)(n+2)=n^2+3n+2}. Let {m:m=n^2+3n}. Then the product plus 1 is {m:m(m+2)+1=m^2+2m+1=(m+1)^2}, which is {m:(n^2+3n+1)^2}: a perfect square, for every whole number {m:n}.`,
      },
      {
        q: `<p>Using the {m:n^2+n+41} pattern above: why is the formula not prime when {m:n=41}, even without calculating it? Explain, and say why {m:n=40} is the smallest positive whole number that fails.</p>`,
        a: `When {m:n=41}, every term has a factor of 41: {m:41^2+41+41=41(41+1+1)=41*43}, so it is not prime. That explains why the formula must fail somewhere by {m:n=41}. The first failure is earlier: {m:40^2+40+41=1681=41*41}. For {m:n} from 1 to 39 the values are all prime (a calculator or a short program confirms this, and it is the case-by-case checking that exhaustion allows), so 40 is the smallest positive whole number that fails.`,
      },
    ],
  },

  'proof-logic': {
    deeper: `<p>Mathematicians write these words as signs. The upside-down A, &forall;, means &ldquo;for all&rdquo;, and the backwards E, &exist;, means &ldquo;there exists&rdquo;. The sign &not; means &ldquo;not&rdquo;. With them, a long sentence becomes a short line, and the rules for negating it become rules for moving signs: &not;&forall; becomes &exist;&not;, and &not;&exist; becomes &forall;&not;.</p>
<p>The rule that an &ldquo;if A, then B&rdquo; statement is true whenever A is false can look strange. It is the only choice that keeps &ldquo;for every positive integer n, if n is a multiple of 4, then n is even&rdquo; true: the numbers that are not multiples of 4 must not count against it.</p>
<p>Some statements need three or more of these words in a row, and their order matters each time. The statement that a sequence gets as close as you like to a limit is written with &ldquo;for every&rdquo;, then &ldquo;there exists&rdquo;, then &ldquo;for every&rdquo; again. Reading such a line slowly, one word at a time, is a skill of its own.</p>`,
    university: [
      { name: 'Logic and sets', why: 'the first-year course that writes statements with the signs for &ldquo;for all&rdquo; and &ldquo;there exists&rdquo;, and proves things about them.' },
      { name: 'Analysis', why: 'the definition of a limit uses &ldquo;for every&rdquo; and &ldquo;there exists&rdquo; in a fixed order, and its negation is how you show a sequence does not have a limit.' },
    ],
    subjects: [
      { subject: 'Computer science', note: 'Every &ldquo;if&rdquo; in a program, and every search condition joined with AND, OR and NOT, uses the same rules. Negating a condition with AND turns it into OR.' },
      { subject: 'Law', note: 'A rule that says a person qualifies &ldquo;only if&rdquo; a condition holds states a necessary condition, not a sufficient one.' },
    ],
    puzzle: [
      {
        q: `<p>Four cards each have a whole number on one side and a colour on the other. You can see 3, 8, red and blue. Which cards must you turn over to test the rule &ldquo;if a card shows an even number, then its other side is red&rdquo;?</p>`,
        hint: 'The rule is broken only by a card that has an even number and is not red.',
        a: `Turn over the 8 and the blue card. The 8 could have a colour that is not red on its back. The blue card could have an even number on its back. The 3 cannot break the rule, because the rule says nothing about odd numbers. The red card cannot break it either: an odd number behind red does not matter, because the rule never says that red needs an even number. That would be the converse.`,
      },
    ],
  },

  'indices-surds': {
    deeper: `<p>The index laws are not arbitrary. Once you insist that {m:a^m*a^n=a^(m+n)} always works, the definitions are forced: {m:a^0} must be 1, {m:a^(-n)} must be {m:frac(1, a^n)}, and {m:a^(1/2)} must be a square root of {m:a}. The rules came first, and the meanings of zero, negative and fractional indices followed.</p>
<p>Surds can hide inside each other. For example {m:sqrt(3+2*sqrt(2))=1+sqrt(2)}, because {m:(1+sqrt(2))^2=3+2*sqrt(2)}. Not every nested root simplifies, but when it does you find it by squaring a guess of the form {m:a+b*sqrt(2)} and matching the two parts.</p>
<p>What would {m:2^(sqrt(2))} mean? You cannot multiply 2 by itself &ldquo;root two times&rdquo;. The usual answer is to take rational powers such as 2<sup>1.4</sup>, 2<sup>1.41</sup>, 2<sup>1.414</sup> that get closer and closer, and use the number they approach. That idea is made precise in university analysis.</p>`,
    gcse: [
      { id: 'indices', why: 'the index laws, now with fractional and negative powers.' },
      { id: 'surds', why: 'simplifying and rationalising, now with brackets and conjugates.' },
    ],
    next: {
      quadratics: 'the quadratic formula and completing the square produce surds, and you need to simplify them exactly.',
      'binomial-positive': 'expanding a bracket such as {m:(1+sqrt(2))^4} uses the index laws and surd arithmetic together.',
      'series-geometric': 'the terms {m:ar^(n-1)} are powers, and the sum formulas rely on the index laws.',
      'exponentials-logs': 'the log laws are the index laws read the other way round.',
      'differentiation-basics': 'writing roots and reciprocals as powers lets one rule handle them all.',
    },
    further: [
      { name: 'Complex numbers', why: 'a new number {m:i} with {m:i^2=-1} lets you take the square root of a negative number, in the same spirit as surds extend the whole numbers.' },
    ],
    university: [
      { name: 'Number systems', why: 'numbers of the form {m:a+b*sqrt(2)} with whole-number {m:a} and {m:b} can be added, subtracted and multiplied without leaving the set; with rational {m:a} and {m:b} you can divide as well, once you rationalise the denominator. Degrees in pure maths study this kind of structure.' },
      { name: 'Analysis', why: 'defines {m:a^x} for any real {m:x} carefully, and proves that the index laws still hold.' },
    ],
    subjects: [
      { subject: 'Paper sizes', note: 'A4, A3 and so on have sides in the ratio {m:sqrt(2)} to 1, so folding a sheet in half gives a smaller sheet of exactly the same shape.' },
      { subject: 'Music', note: 'In equal temperament each semitone multiplies the frequency by {m:2^(1/12)}, so twelve semitones double it: one octave.' },
      { subject: 'Computing', note: 'Computers store most irrational numbers, and many fractions, as rounded binary approximations. That is why 0.1 + 0.2 shows as 0.30000000000000004 in many programming languages.' },
    ],
    puzzle: [
      {
        q: `<p>Find whole numbers {m:a} and {m:b} so that {m:sqrt(17+12*sqrt(2))=a+b*sqrt(2)}.</p>`,
        hint: 'Square the right-hand side, then match the whole-number part and the {m:sqrt(2)} part.',
        a: `Squaring gives {m:(a+b*sqrt(2))^2=a^2+2b^2+2ab*sqrt(2)}. Matching parts: {m:a^2+2b^2=17} and {m:2ab=12}, so {m:ab=6}. Try the factor pairs of 6: {m:a=3,~b=2} gives {m:9+8=17}. So {m:sqrt(17+12*sqrt(2))=3+2*sqrt(2)}.`,
      },
      {
        q: `<p>Without a calculator, which is bigger: {m:sqrt(2)} or {m:root(3, 3)} (the cube root of 3)?</p>`,
        hint: 'Raise both to the same power so that neither has a root left.',
        a: `Raise both to the power 6, which is a multiple of both 2 and 3. {m:(sqrt(2))^6=2^3=8} and {m:(root(3, 3))^6=3^2=9}. Both numbers are positive, so the one with the larger sixth power is larger: {m:root(3, 3)} is bigger.`,
      },
    ],
  },

  quadratics: {
    deeper: `<p>If a quadratic {m:ax^2+bx+c=0} has roots {m:alpha} and {m:beta}, then {m:alpha+beta=-frac(b, a)} and {m:alpha beta=frac(c, a)}. These come from comparing {m:ax^2+bx+c} with {m:a(x-alpha)(x-beta)}. They let you answer questions about the roots without finding them, and they stay true when the roots are not real (the discriminant is negative), as you will see with complex numbers.</p>
<p>Completing the square is where the quadratic formula comes from: do it on {m:ax^2+bx+c=0} with letters instead of numbers and the formula drops out. Historians think that clay tablets from Babylon nearly four thousand years old contain methods equivalent to solving quadratics, though not written with letters.</p>
<p>There are formulas for cubic and quartic equations, but they are long. For fifth-degree equations there is no formula using only {m:+}, {m:-}, {m:*}, division and roots that solves every one. This is the Abel&ndash;Ruffini theorem, from the early nineteenth century. Particular quintics can still be solved; it is the general formula that cannot exist.</p>`,
    gcse: [
      { id: 'quadratic-equations', why: 'factorising and the formula, which now get completing the square and the discriminant.' },
    ],
    next: {
      simultaneous: 'a line and a curve meet where a quadratic holds, and the discriminant counts the meeting points.',
      inequalities: 'the sign of a quadratic between and outside its roots decides the solution set.',
      polynomials: 'the factor theorem is the quadratic idea of &ldquo;root means factor&rdquo; for higher powers.',
      circles: 'a circle is a quadratic in two variables, and completing the square reads off its centre.',
      'trig-identities': 'many trig equations are quadratics in {m:sin x}, {m:cos x} or {m:tan x}.',
      'exponentials-logs': 'an equation such as {m:4^x-3*2^x+2=0} is a quadratic in {m:2^x}.',
    },
    further: [
      { name: 'Complex numbers', why: 'every quadratic with real coefficients has two roots once complex numbers are allowed, and when the discriminant is negative they are a conjugate pair.' },
      { name: 'Roots of polynomial equations', why: 'the sum and product of roots of a quadratic extend to cubics and quartics.' },
    ],
    university: [
      { name: 'Linear algebra', why: 'the eigenvalues of a 2 by 2 matrix are the roots of a quadratic, and the discriminant tells you what kind they are.' },
      { name: 'Galois theory', why: 'explains exactly why the general quintic has no formula, by studying the symmetries of the roots.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'The height of a thrown object, {m:h=ut-frac(1, 2)*g*t^2}, is a quadratic in time, so it reaches the same height on the way up and on the way down.' },
      { subject: 'Engineering', note: 'A satellite dish or torch reflector is a paraboloid: turn a parabola about its axis. Its quadratic shape sends rays parallel to its axis to one point.' },
      { subject: 'Economics', note: 'A simple model of profit against price is a quadratic, so the best price is at its maximum. Real markets are more complicated than the model.' },
    ],
    puzzle: {
      q: `<p>The roots of {m:x^2-5x+3=0} are {m:alpha} and {m:beta}. Without finding {m:alpha} or {m:beta}, find {m:alpha^2+beta^2}, and write down a quadratic equation whose roots are {m:alpha^2} and {m:beta^2}.</p>`,
      a: `The sum is {m:alpha+beta=5} and the product is {m:alpha beta=3}. Then {m:alpha^2+beta^2=(alpha+beta)^2-2alpha beta=25-6=19}. The new roots have sum 19 and product {m:alpha^2*beta^2=(alpha beta)^2=9}. A quadratic with sum of roots 19 and product 9 is {m:x^2-19x+9=0}.`,
    },
  },

  simultaneous: {
    deeper: `<p>Two lines meet at one point, never (they are parallel) or everywhere (they are the same line). A line and a parabola can meet twice, once (the line is a tangent) or not at all, and the discriminant tells you which. Two curves of degree two (conics, such as ellipses or parabolas turned at an angle) can meet in up to four points, but two parabolas of the form {m:y=ax^2+bx+c} meet at most twice.</p>
<p>Some pairs of equations look hard but are quadratics in disguise. If you are told {m:x+y} and {m:xy}, then {m:x} and {m:y} are the two roots of {m:t^2-(x+y)t+xy=0}. Equations that stay the same when {m:x} and {m:y} swap are called symmetric, and they often yield to this idea.</p>
<p>Elimination is the first step of a general method. Applied to three equations in three unknowns, or a hundred in a hundred, the same idea (subtract a multiple of one equation from another to remove an unknown) is what computers do, and it is called Gaussian elimination.</p>`,
    gcse: [
      { id: 'simultaneous-equations', why: 'elimination and substitution, now with a quadratic as one of the equations.' },
    ],
    further: [
      { name: 'Matrices', why: 'a system of linear equations can be written as one matrix equation, and the determinant says whether there is exactly one solution.' },
      { name: 'Vectors: lines and planes', why: 'three equations in three unknowns describe three planes, which can meet at a point, along a line, or not at all.' },
    ],
    university: [
      { name: 'Linear algebra', why: 'treats solving linear systems of any size, including when there is no solution or infinitely many, using Gaussian elimination and rank.' },
    ],
    subjects: [
      { subject: 'Economics', note: 'A simple supply curve and demand curve meet at the equilibrium price: that is a pair of simultaneous equations.' },
      { subject: 'Chemistry', note: 'Balancing a complicated chemical equation can be done by writing one equation for each element and solving the unknown coefficients together.' },
      { subject: 'Computer graphics', note: 'Finding where a ray of light meets a surface is solving simultaneous equations, millions of times a second.' },
    ],
    puzzle: {
      q: `<p>Find every solution of {m:x^2+y^2=10} and {m:xy=3}.</p>`,
      hint: 'Look at {m:(x+y)^2} and {m:(x-y)^2}.',
      a: `{m:(x+y)^2=x^2+y^2+2xy=10+6=16}, so {m:x+y=4} or {m:x+y=-4}. With {m:xy=3}, {m:x} and {m:y} are the roots of {m:t^2-4t+3=0}, that is {m:t=1} and {m:t=3}, or of {m:t^2+4t+3=0}, that is {m:t=-1} and {m:t=-3}. The four solutions are {m:(1, 3)}, {m:(3, 1)}, {m:(-1, -3)} and {m:(-3, -1)}. Check {m:(1, 3)}: {m:1+9=10} and {m:1*3=3}.`,
    },
  },

  inequalities: {
    deeper: `<p>One of the most useful inequalities has a short proof. For positive numbers {m:a} and {m:b}, {m:frac(a+b, 2)>=sqrt(ab)}: the mean of two numbers is at least their geometric mean, with equality only when {m:a=b}. The proof starts from the fact that a square is never negative: {m:(sqrt(a)-sqrt(b))^2>=0}. It is called the AM&ndash;GM inequality, and it extends to any number of positive numbers.</p>
<p>It turns optimisation problems into inequalities. For {m:x>0}, {m:x+frac(1, x)>=2}, with equality at {m:x=1}, so you know the smallest value without calculus.</p>
<p>Solution sets can be several separate intervals joined with &ldquo;or&rdquo;. A good habit is to sketch the graph first: the inequality {m:f(x)>0} is the question &ldquo;where is the graph above the axis?&rdquo;.</p>`,
    gcse: [
      { id: 'inequalities', why: 'linear inequalities and shading regions; now with quadratics and interval notation.' },
    ],
    next: {
      modulus: '{m:abs(x-a)<d} says that {m:x} is within distance {m:d} of {m:a}; you solve it with the interval ideas from here.',
    },
    further: [
      { name: 'Complex numbers: loci and regions', why: 'inequalities such as |z - 2| &le; 3 describe a disc in the complex plane.' },
    ],
    university: [
      { name: 'Analysis', why: 'the exact definition of a limit is a statement made of inequalities, and much of the course is about estimating how big or small things can be.' },
      { name: 'Optimisation', why: 'a feasible region cut out by linear inequalities, and a function to make as large or small as possible on it, is a standard problem in operational research.' },
    ],
    subjects: [
      { subject: 'Engineering', note: 'A tolerance such as &ldquo;5.00 mm, give or take 0.02&rdquo; is the inequality |x - 5| &le; 0.02.' },
      { subject: 'Economics', note: 'A budget limit is an inequality, and the set of affordable choices is a region on a graph.' },
      { subject: 'Statistics', note: 'A confidence interval is a range of values written as an inequality, which is why interval notation matters there.' },
    ],
    puzzle: [
      {
        q: `<p>Show that for every positive {m:x}, {m:x+frac(4, x)>=4}. When does equality hold?</p>`,
        hint: 'Start from {m:(x-2)^2>=0}.',
        a: `{m:(x-2)^2>=0}, so {m:x^2-4x+4>=0}, so {m:x^2+4>=4x}. Dividing by {m:x}, which is positive, keeps the direction: {m:x+frac(4, x)>=4}. Equality needs {m:(x-2)^2=0}, so it holds only at {m:x=2}.`,
      },
      {
        q: `<p>Prove that {m:a^2+b^2+c^2>=ab+bc+ca} for all real numbers {m:a}, {m:b} and {m:c}.</p>`,
        hint: 'Think about {m:(a-b)^2}, {m:(b-c)^2} and {m:(c-a)^2}.',
        a: `Add the three squares: {m:(a-b)^2+(b-c)^2+(c-a)^2=2a^2+2b^2+2c^2-2ab-2bc-2ca}. Each square is at least 0, so the sum is at least 0, and dividing by 2 gives {m:a^2+b^2+c^2-ab-bc-ca>=0}. Equality needs all three squares to be 0, that is {m:a=b=c}.`,
      },
    ],
  },

  polynomials: {
    deeper: `<p>The factor theorem has a sharper cousin for whole-number coefficients. If a fraction {m:frac(p, q)} in lowest terms is a root of a<sub>n</sub>x<sup>n</sup> + ... + a<sub>0</sub> with whole-number coefficients, then {m:p} divides a<sub>0</sub> and {m:q} divides a<sub>n</sub>. That gives a short list of candidates to test, instead of guessing. It does not say that any of them works.</p>
<p>A polynomial of degree {m:n} has at most {m:n} real roots. If complex numbers are allowed, it has exactly {m:n}, counting repeated roots as many times as they repeat; this is called the fundamental theorem of algebra, and it is a theorem you meet at university. It explains why a cubic with real coefficients always has at least one real root: the other two roots can only be real, or a complex pair.</p>
<p>Polynomials are determined by few facts. Through any {m:n+1} points with different {m:x}-values there is exactly one polynomial of degree at most {m:n}, so a quadratic is fixed by three points.</p>`,
    gcse: [
      { id: 'quadratic-equations', why: 'factorising a quadratic, which the factor theorem extends to any degree.' },
    ],
    next: {
      'graphs-polynomials': 'roots and factors tell you exactly where a polynomial graph crosses or touches the axis.',
      'algebraic-fractions': 'dividing one polynomial by another, with a remainder, is how an improper algebraic fraction is split up.',
    },
    further: [
      { name: 'Roots of polynomials', why: 'the sums and products of the roots of a cubic or quartic in terms of its coefficients, a step beyond the quadratic case.' },
      { name: 'Complex numbers', why: 'a polynomial with real coefficients has its non-real roots in conjugate pairs.' },
    ],
    university: [
      { name: 'Abstract algebra', why: 'polynomial division works like long division of whole numbers, and the same ideas are used to study polynomials over many number systems.' },
      { name: 'Numerical analysis', why: 'fitting a polynomial through given data points, and understanding how good the fit is.' },
    ],
    subjects: [
      { subject: 'Computer science', note: 'Error-correcting codes of the Reed&ndash;Solomon type, used in QR codes and on discs, are built from polynomials over a finite set of numbers.' },
      { subject: 'Design and engineering', note: 'B&eacute;zier curves, which are polynomial curves (often cubic), draw smooth shapes in fonts and vector graphics.' },
      { subject: 'Physics', note: 'Complicated functions are often replaced by a polynomial close to them near a chosen point, which is the idea behind Taylor series.' },
    ],
    puzzle: [
      {
        q: `<p>A polynomial {m:p(x)} leaves remainder 3 when divided by {m:(x-1)} and remainder 5 when divided by {m:(x-2)}. What is the remainder when it is divided by {m:(x-1)(x-2)}?</p>`,
        hint: 'The remainder on dividing by a quadratic has the form {m:ax+b}.',
        a: `Write {m:p(x)=(x-1)(x-2)q(x)+ax+b}. The remainder theorem gives {m:p(1)=3} and {m:p(2)=5}. Putting in {m:x=1} and {m:x=2} makes the first part vanish: {m:a+b=3} and {m:2a+b=5}. So {m:a=2} and {m:b=1}, and the remainder is {m:2x+1}.`,
      },
      {
        q: `<p>Use the idea about {m:frac(p, q)} above to list the possible rational roots of {m:2x^3-3x^2-3x+2=0}, then find all its roots.</p>`,
        a: `{m:p} divides 2 and {m:q} divides 2, so the candidates are &plusmn;1, &plusmn;2 and &plusmn;{m:frac(1, 2)}. Testing: {m:x=2} gives {m:16-12-6+2=0}. So {m:(x-2)} is a factor, and dividing gives {m:2x^2+x-1=(2x-1)(x+1)}. The roots are {m:x=2}, {m:x=frac(1, 2)} and {m:x=-1}.`,
      },
    ],
  },

  'graphs-polynomials': {
    deeper: `<p>A polynomial of degree {m:n} has at most {m:n-1} turning points. A cubic has at most two, a quartic at most three. When a root is repeated an odd number of times the graph crosses the axis there (flattening out if it is repeated three times or more, as in {m:(x-1)^3}); repeated an even number of times, as in {m:(x-1)^2}, it touches the axis and turns back.</p>
<p>Because a polynomial has no breaks or jumps, a cubic that goes from below the axis to above it must cross it somewhere. This idea, called the intermediate value theorem, is what you use to prove a root exists even before you can find it.</p>
<p>Reciprocal graphs hide a subtle shape. The graph of {m:y=x+frac(1, x)} has the line {m:x=0} as a vertical asymptote and, for large {m:x}, comes closer and closer to the line {m:y=x}: an oblique asymptote. Sketching graphs of fractions with these features is a skill in Further Mathematics.</p>`,
    gcse: [
      { id: 'functions-graphs', why: 'sketching and reading cubic and reciprocal graphs, now with roots and factors in a systematic method.' },
    ],
    next: {
      'graph-transformations': 'once you can sketch a polynomial, a translation or stretch moves the sketch rather than starting again.',
    },
    further: [
      { name: 'Rational functions', why: 'sketching {m:frac(f(x), g(x))} with vertical, horizontal and oblique asymptotes.' },
      { name: 'Roots of polynomials', why: 'what the sums and products of roots say about the sketch.' },
    ],
    university: [
      { name: 'Analysis', why: 'proves the intermediate value theorem, and studies what &ldquo;no breaks&rdquo; (continuity) means exactly.' },
      { name: 'Algebraic geometry', why: 'the study of curves and surfaces defined by polynomial equations, which begins from sketches like these.' },
    ],
    subjects: [
      { subject: 'Economics', note: 'Textbook cost models often use a cubic total cost curve, which gives the familiar U-shaped average cost.' },
      { subject: 'Engineering', note: 'The sag of a simple loaded beam is described by a polynomial in the distance along it; for a beam fixed at one end with a load on the other, it is a cubic.' },
      { subject: 'Physics', note: 'Inverse-square laws, such as the brightness of a light or the pull of gravity, give reciprocal-type graphs.' },
    ],
    puzzle: {
      q: `<p>For which values of {m:k} does {m:x^3-3x+k=0} have three different real roots? Use the identities {m:x^3-3x+2=(x-1)^2(x+2)} and {m:x^3-3x-2=(x+1)^2(x-2)} to sketch {m:y=x^3-3x}.</p>`,
      hint: 'Where does {m:y=x^3-3x} touch the lines {m:y=-2} and {m:y=2}?',
      a: `From the first identity, {m:x^3-3x=-2} has a double root at {m:x=1}, so the graph touches {m:y=-2} there and stays above it nearby, so the graph has a local minimum point {m:(1, -2)}. From the second, it touches {m:y=2} at {m:x=-1}, a local maximum point {m:(-1, 2)}. The equation {m:x^3-3x+k=0} says {m:x^3-3x=-k}, so we need the horizontal line {m:y=-k} to cut the curve three times. That happens when {m:-2<-k<2}, that is {m:-2<k<2}. At {m:k=2} or {m:k=-2} two of the roots coincide.`,
    },
  },

  'graph-transformations': {
    deeper: `<p>The order of transformations matters. To sketch {m:y=f(2x+4)}, notice that {m:2x+4=2(x+2)}: stretch {m:y=f(x)} horizontally by scale factor {m:frac(1, 2)} to get {m:f(2x)}, then translate by 2 to the left. The order matters because the size of the translation changes: translate first and you need 4 to the left and then stretch by scale factor {m:frac(1, 2)}; stretch first and you need only 2 to the left. Translating by 2 and then stretching gives {m:f(2x+2)}, which is a different graph.</p>
<p>Some functions are even, with {m:f(-x)=f(x)}: the graph reflects onto itself in the {m:y}-axis. Others are odd, with {m:f(-x)=-f(x)}: the graph looks the same turned by half a turn about the origin. Every function can be split into an even part and an odd part, {m:frac(f(x)+f(-x), 2)} and {m:frac(f(x)-f(-x), 2)}, which is the starting point of Fourier analysis.</p>
<p>Transformations explain why all parabolas are the same shape. Every curve {m:y=ax^2+bx+c} is {m:y=x^2} stretched, reflected if {m:a} is negative, and moved; and parabolas of different sizes are similar (enlargements of each other). The same is not true of ellipses: a long thin one and a nearly round one are not similar, so they are different shapes, not simply different sizes.</p>`,
    gcse: [
      { id: 'functions-graphs', why: 'the first look at moving graphs, now written with function notation.' },
    ],
    next: {
      functions: 'a transformation of a graph is a composite function, and reflecting in {m:y=x} gives the inverse function.',
      'differentiation-basics': 'translating a curve slides its gradient with it, and stretching scales the gradients.',
    },
    further: [
      { name: 'Matrices and transformations', why: 'stretches, reflections and rotations of the plane can each be written as a matrix.' },
      { name: 'Complex numbers', why: 'multiplying by a complex number stretches and rotates the plane at once.' },
    ],
    university: [
      { name: 'Fourier analysis', why: 'builds complicated waves from stretched and shifted copies of sine curves, and splits functions into even and odd parts.' },
      { name: 'Group theory', why: 'studies the symmetries of shapes and functions, such as reflections and half turns.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'Amplitude, frequency and phase of a wave are a stretch up, a stretch across and a translation of a sine graph.' },
      { subject: 'Music technology', note: 'Changing the volume of a sound scales its wave graph vertically; changing the pitch scales it horizontally.' },
      { subject: 'Computer graphics', note: 'Moving, scaling and flipping a sprite on screen are translations, stretches and reflections of its coordinates.' },
    ],
    puzzle: [
      {
        q: `<p>Describe a sequence of transformations that takes {m:y=x^2} to {m:y=2x^2-8x+5}.</p>`,
        hint: 'Complete the square first.',
        a: `{m:2x^2-8x+5=2(x-2)^2-3}. Start with {m:y=x^2}, stretch vertically with scale factor 2 to get {m:y=2x^2}, then translate by 2 to the right and 3 down: {m:y=2(x-2)^2-3}.`,
      },
      {
        q: `<p>Write {m:f(x)=(x+1)^3} as the sum of an even function and an odd function.</p>`,
        a: `{m:f(x)=x^3+3x^2+3x+1} and {m:f(-x)=-x^3+3x^2-3x+1}. The even part is {m:frac(f(x)+f(-x), 2)=3x^2+1} and the odd part is {m:frac(f(x)-f(-x), 2)=x^3+3x}. Adding them gives {m:f(x)} again.`,
      },
    ],
  },

  'straight-lines': {
    deeper: `<p>For a line {m:ax+by+c=0} the distance from a point {m:(x_0, y_0)} to the line is {m:frac(abs(a*x_0+b*y_0+c), sqrt(a^2+b^2))}. It comes from finding the foot of the perpendicular, and it is quicker than doing that by hand each time.</p>
<p>Two lines with gradients {m:m_1} and {m:m_2} are perpendicular exactly when {m:m_1*m_2=-1}, as long as neither is vertical. A vertical line has no gradient, which is one reason the general form {m:ax+by+c=0} is useful.</p>
<p>When data is roughly a straight line, which line is &ldquo;best&rdquo;? A standard choice is the line that makes the sum of the squares of the vertical gaps as small as possible, called the least-squares line. This is the idea behind the regression line you meet in Statistics.</p>`,
    gcse: [
      { id: 'coordinates-graphs', why: 'gradient and {m:y=mx+c}, now with general form and perpendicular bisectors.' },
    ],
    next: {
      simultaneous: 'two lines meet where their equations are solved together.',
      inequalities: 'a line splits the plane in two, and one side is an inequality.',
      circles: 'a tangent to a circle is perpendicular to the radius, so its gradient comes from the negative reciprocal.',
      'exp-modelling': 'taking logarithms turns {m:y=ab^x} into a straight line, so you can read the model from a gradient and an intercept.',
      'differentiation-applications': 'a tangent is a straight line whose gradient comes from calculus.',
    },
    further: [
      { name: 'Vector equations of lines and planes', why: 'lines in three dimensions have no single gradient, so they are written as a point plus a multiple of a direction; the shortest distance from a point to a line or plane is also covered.' },
    ],
    university: [
      { name: 'Linear algebra', why: 'lines and planes are the solutions of linear equations, and the subject extends this to any number of dimensions.' },
      { name: 'Statistics', why: 'least-squares regression, and how to say how well a line fits.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'On a distance&ndash;time graph for steady motion, the gradient is the speed and the intercept is the starting position.' },
      { subject: 'Economics', note: 'A simple cost model has a fixed cost (the intercept) plus a cost per item (the gradient).' },
      { subject: 'Geography', note: 'Road signs give slope as a percentage, which is a gradient written as a hundredth: a gradient of 0.1 is a 10% slope.' },
    ],
    puzzle: [
      {
        q: `<p>The triangle has corners {m:A(0, 0)}, {m:B(6, 0)} and {m:C(2, 4)}. Find the point equally far from all three corners, and the distance.</p>`,
        hint: 'It lies on the perpendicular bisector of each side. You need only two of them.',
        a: `The perpendicular bisector of {m:AB} is {m:x=3}. {m:AC} has midpoint {m:(1, 2)} and gradient 2, so its bisector has gradient {m:-frac(1, 2)}: {m:y-2=-frac(1, 2)(x-1)}. At {m:x=3} this gives {m:y=1}. So the point is {m:(3, 1)}. Check with {m:BC}: its midpoint is {m:(4, 2)}, gradient {m:-1}, so its bisector is {m:y=x-2}, which passes through {m:(3, 1)}. The distance to {m:A} is {m:sqrt(9+1)=sqrt(10)}, and to {m:B} and {m:C} it is also {m:sqrt(10)}.`,
      },
      {
        q: `<p>Find the shortest distance from the origin to the line {m:3x+4y=10}, and the point of the line where it is reached.</p>`,
        a: `The shortest distance is along the perpendicular. The line has gradient {m:-frac(3, 4)}, so the perpendicular through the origin has gradient {m:frac(4, 3)}: {m:y=frac(4, 3)x}. Substituting into {m:3x+4y=10} gives {m:3x+frac(16, 3)x=10}, so {m:frac(25, 3)x=10}, {m:x=frac(6, 5)} and {m:y=frac(8, 5)}. The distance is {m:sqrt(frac(36, 25)+frac(64, 25))=2}. The formula gives the same: {m:frac(10, sqrt(9+16))=2}.`,
      },
    ],
  },

  circles: {
    deeper: `<p>The tangent to {m:x^2+y^2=r^2} at the point {m:(x_1, y_1)} on it has the neat equation {m:x*x_1+y*y_1=r^2}. It follows from the fact that the tangent is perpendicular to the radius.</p>
<p>If two circles meet at two points, subtracting one equation from the other cancels the {m:x^2} and {m:y^2} terms and leaves a straight line: the line through the two meeting points. That is why you can find where circles meet by treating the difference as a line.</p>
<p>A circle can also be described as a locus. The points {m:P} with {m:PA=k*PB} (where {m:k} is a positive number other than 1) form a circle, known as a circle of Apollonius, after the ancient Greek geometer. When {m:k=1} the locus is a straight line instead: the perpendicular bisector of {m:AB}.</p>`,
    gcse: [
      { id: 'circles', why: 'arcs, sectors and the circle as a shape, which now has an equation.' },
      { id: 'circle-theorems', why: 'the tangent&ndash;radius and angle-in-a-semicircle facts, used here to find centres.' },
    ],
    next: {
      parametric: 'a circle is the simplest parametric curve, {m:x=r*cos(t)} and {m:y=r*sin(t)}, and eliminating {m:t} gives back the equation of the circle.',
    },
    further: [
      { name: 'Polar coordinates', why: 'a circle centred on the origin is the simplest polar curve, {m:r=a}, and circles through the origin have equations such as {m:r=2a*cos(theta)}.' },
      { name: 'Complex numbers: loci', why: '|z - a| = r is a circle in the complex plane, and the same distance idea gives lines and other regions.' },
    ],
    university: [
      { name: 'Conic sections', why: 'the circle is one of a family of curves (ellipse, parabola, hyperbola) cut from a cone; degrees study them with the same coordinate methods.' },
      { name: 'Differential geometry', why: 'curvature measures how fast a curve bends; a circle has the same curvature at every point, and the circle that best fits a curve at a point is used to define it.' },
    ],
    subjects: [
      { subject: 'GPS and navigation', note: 'A receiver that knows its distance from a satellite lies on a sphere around it; with several satellites the position is where the spheres meet, the three-dimensional version of finding where circles intersect. (In practice a fourth satellite is used too, to correct the receiver\'s clock.)' },
      { subject: 'Physics', note: 'An object moving at constant speed in a circle of radius {m:r} stays on {m:x^2+y^2=r^2}, and its velocity is along the tangent.' },
    ],
    puzzle: {
      q: `<p>Points {m:A(0, 0)} and {m:B(3, 0)} are given. Show that the points {m:P(x, y)} with {m:PA=2PB} lie on a circle, and find its centre and radius.</p>`,
      hint: 'Square both sides first, to get rid of the square roots.',
      a: `{m:PA^2=x^2+y^2} and {m:PB^2=(x-3)^2+y^2}. Then {m:PA=2PB} means {m:x^2+y^2=4((x-3)^2+y^2)=4x^2-24x+36+4y^2}. Rearranging, {m:3x^2+3y^2-24x+36=0}, so {m:x^2+y^2-8x+12=0}. Completing the square, {m:(x-4)^2+y^2=4}. The centre is {m:(4, 0)} and the radius is 2. Check at {m:(6, 0)}: {m:PA=6} and {m:PB=3}, and at {m:(2, 0)}: {m:PA=2} and {m:PB=1}.`,
    },
  },

  'binomial-positive': {
    deeper: `<p>Putting {m:x=1} in {m:(1+x)^n} shows that the numbers in row {m:n} of Pascal's triangle add up to {m:2^n}. Putting {m:x=-1} (for {m:n>=1}) shows that the numbers with alternating signs add up to 0. Small substitutions give big results.</p>
<p>The coefficient nCr counts the ways to choose {m:r} things from {m:n}. When you expand (1 + x)(1 + x) ... (1 + x), each bracket gives either 1 or {m:x}, and the {m:x^r} terms come from choosing {m:r} of the {m:n} brackets to give {m:x}. That is why binomial coefficients appear in counting, and in probability.</p>
<p>The triangle was written about by Pascal in the seventeenth century, but historians have found it in earlier Chinese, Indian and Persian sources, so many people discovered it. If you colour its odd numbers, a pattern of triangles within triangles (the Sierpi&#324;ski triangle) appears.</p>`,
    gcse: [
      { id: 'algebra-basics', why: 'expanding a double bracket, which is the {m:n=2} case.' },
    ],
    next: {
      'binomial-general': 'removing the &ldquo;whole number&rdquo; condition on {m:n} gives an infinite series, which is valid only when {m:x} is small enough ({m:abs(x)<1}).',
    },
    further: [
      { name: 'Complex numbers and de Moivre\'s theorem', why: 'expanding {m:(cos(theta)+i*sin(theta))^n} with the binomial theorem gives formulas for {m:cos(3theta)}, {m:cos(4theta)} and so on.' },
      { name: 'Proof by induction', why: 'a standard way to prove the binomial theorem for every whole number {m:n}.' },
    ],
    university: [
      { name: 'Combinatorics', why: 'counting arrangements and choices, with generating functions built from polynomials like these.' },
      { name: 'Probability', why: 'the probability of exactly {m:r} successes in {m:n} independent trials with success chance {m:p} is nCr &times; {m:p^r*(1-p)^(n-r)}, a term of {m:(p+(1-p))^n}.' },
    ],
    subjects: [
      { subject: 'Statistics', note: 'The binomial distribution, in A-level Statistics, is built from these coefficients.' },
      { subject: 'Computer science', note: 'The number of shortest routes along a grid, moving only right or up, is a binomial coefficient: a route is a choice of which steps go up.' },
      { subject: 'Genetics', note: 'In a simple model, the chance that exactly {m:r} of {m:n} offspring show a trait uses the same coefficients.' },
    ],
    puzzle: [
      {
        q: `<p>Why do the digits of {m:11^4=14641} match row 4 of Pascal's triangle, and why does {m:11^5} not look like row 5 (1, 5, 10, 10, 5, 1)? Find {m:11^5} from the triangle.</p>`,
        hint: 'Write 11 as {m:10+1}.',
        a: `{m:11^n=(10+1)^n}, so the terms are the row {m:n} coefficients times powers of 10. For {m:n=4}: {m:1*10^4+4*10^3+6*10^2+4*10+1=14641}, and each coefficient is a single digit. For {m:n=5}, {m:1*10^5+5*10^4+10*10^3+10*10^2+5*10+1} has coefficients of 10, which carry into the next place. Adding up gives {m:161051}.`,
      },
      {
        q: `<p>Find the sum of the numbers in row 10 of Pascal's triangle (10C0 up to 10C10), and the sum when the signs alternate, 10C0 - 10C1 + 10C2 - ... + 10C10.</p>`,
        hint: 'Put a convenient value of {m:x} into {m:(1+x)^10}.',
        a: `With {m:x=1}, {m:(1+x)^10=2^10=1024}, and the expansion is the sum of the row, so it is 1024. With {m:x=-1}, {m:(1+x)^10=0}, and the expansion is the alternating sum, so it is 0.`,
      },
    ],
  },
  'trig-triangles': {
    deeper: `<p>The sine rule hides a third length. For any triangle, {m:frac(a, sin A)} is equal to {m:2R}, where {m:R} is the radius of the circle through all three corners (the circumcircle). The ratio in the sine rule is the width of that circle.</p>
<p>The cosine rule is Pythagoras with a correction. When the angle is {m:90deg}, {m:cos C = 0} and the correction vanishes. Otherwise the {m:-2ab cos C} term makes the third side shorter or longer, depending on the angle.</p>
<p>These rules are for flat triangles. On a sphere, such as the Earth&rsquo;s surface, the angles of a triangle add up to more than {m:180deg}, so different rules are needed. This matters for long flights and ship routes.</p>`,
    next: {
      'trig-graphs': 'sine and cosine, met here for angles up to 180 degrees, are extended to any angle and drawn as graphs.',
    },
    further: [
      { name: 'Vector (cross) product', why: 'the area of a triangle comes out as half the size of a cross product of two of its sides.' },
    ],
    university: [
      { name: 'Geometry', why: 'triangles on a sphere and on other curved surfaces, where the angle sum is not 180 degrees.' },
    ],
    subjects: [
      { subject: 'Geography and surveying', note: 'triangulation finds a distance you cannot measure directly: measure one baseline and two angles, then use the sine rule.' },
      { subject: 'Physics', note: 'the size of the resultant of two forces at an angle can be found with the cosine rule.' },
    ],
    gcse: [
      { id: 'bearings', why: 'bearings set up many of the triangles you solve with these rules.' },
    ],
    puzzle: {
      q: `A triangle has sides {m:a = 13}, {m:b = 14} and {m:c = 15}. Find the cosine of the angle {m:A} opposite the side of length 13. Then find the area of the triangle, and the radius {m:R} of its circumcircle.`,
      hint: `Use the cosine rule for the angle, then {m:sin A = sqrt(1 - cos^2 A)}. For {m:R}, use {m:frac(a, sin A) = 2R}.`,
      a: `The cosine rule gives {m:cos A = frac(14^2 + 15^2 - 13^2, 2*14*15) = frac(252, 420) = frac(3, 5)}.</p><p>So {m:sin A = frac(4, 5)}, because the angle is acute and {m:(frac(3, 5))^2 + (frac(4, 5))^2 = 1}. The area is {m:frac(1, 2)*14*15*frac(4, 5) = 84}.</p><p>The sine rule gives {m:2R = frac(13, frac(4, 5)) = frac(65, 4)}, so {m:R = frac(65, 8) = 8.125}.`,
    },
  },

  'trig-graphs': {
    deeper: `<p>Sine and cosine are defined for every angle by the unit circle: for an angle {m:theta}, the point on the circle has coordinates {m:(cos theta, sin theta)}. The graphs are the height and the width of that point as it goes round. That is why they repeat every {m:360deg}.</p>
<p>The cosine graph is the sine graph moved {m:90deg} to the left, so {m:cos x = sin(x + 90deg)}. They are one shape in two positions.</p>
<p>Many exact values need more than the standard triangles. For example {m:sin 18deg = frac(sqrt(5) - 1, 4)}, a value linked to the regular pentagon.</p>
<p>Repeating waves can be built by adding sine waves of different frequencies. For a well-behaved repeating curve this is a Fourier series, and it is how sound and images are analysed and compressed.</p>`,
    next: {
      'graph-transformations': 'stretching and shifting a sine wave is a transformation, used to fit a wave to data such as tides.',
      'trig-identities': 'the unit-circle picture gives the identity {m:sin^2 x + cos^2 x = 1}.',
      radians: 'measuring angles by arc length makes these graphs fit the calculus of Year 2.',
    },
    further: [
      { name: 'Hyperbolic functions', why: 'cosh and sinh are built from exponentials and satisfy an identity that echoes sin squared plus cos squared equals one.' },
      { name: 'Complex numbers', why: 'sine and cosine appear together as the two parts of one complex number on the unit circle.' },
    ],
    university: [
      { name: 'Fourier analysis', why: 'breaks a signal into sine waves, the basis of audio and image compression.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'simple harmonic motion, such as a mass on a spring, has a displacement-time graph that is a sine or cosine wave.' },
      { subject: 'Music and sound', note: 'a pure note is a sine wave; its frequency sets the pitch and its amplitude sets the loudness.' },
    ],
    gcse: [
      { id: 'trigonometry', why: 'the first sine, cosine and tangent graphs are drawn there from the same ratios.' },
    ],
    puzzle: {
      q: `How many solutions has {m:sin(x deg) = frac(x, 100)} for {m:x >= 0}? Do not solve it exactly: use a sketch, and think about the gradients near {m:x = 0} and the values at {m:x = 90} and {m:x = 100}.`,
      hint: `Sketch the wave and the straight line {m:y = frac(x, 100)} on one pair of axes. The line reaches {m:y = 1} at {m:x = 100}.`,
      a: `There are two solutions. One is {m:x = 0}. Near the origin the wave climbs faster than the line: it rises by about 0.01745 for each degree and the line by 0.01, so the wave is above the line for small positive {m:x}. At {m:x = 90} the wave is 1 and the line is 0.9, so the wave is still above. At {m:x = 100} the wave is about 0.985 and the line is 1, so the line has overtaken it. The graphs cross once between 90 and 100, at about {m:x = 98.8}. After that the line is above 1, which the wave never reaches, so there are no more crossings.`,
    },
  },

  'trig-identities': {
    deeper: `<p>An identity is true for every angle, so one angle that fails disproves it. Passing a few angles does not prove one, but it is a quick check before you spend time on a proof. Angles such as {m:0deg}, {m:45deg} and {m:90deg} are the easiest to test.</p>
<p>The identity {m:sin^2 x + cos^2 x = 1} is Pythagoras on the unit circle: the point {m:(cos x, sin x)} is always one unit from the origin. Divide it by {m:cos^2 x} and you get {m:1 + tan^2 x = sec^2 x}, a second identity at no extra cost.</p>
<p>All of these identities can be gathered into one. Euler&rsquo;s formula, {m:e^(ix) = cos x + i sin x}, where {m:i} is the square root of {m:-1}, gives the addition and double-angle formulae by multiplying powers of {m:e}.</p>`,
    next: {
      parametric: 'the identity turns {m:x = cos t, y = sin t} into the equation of a circle, {m:x^2 + y^2 = 1}.',
      'trig-reciprocal-inverse': 'dividing the identity by {m:cos^2 x} gives {m:1 + tan^2 x = sec^2 x}, and a similar step gives one for cosec.',
    },
    further: [
      { name: 'Complex numbers and de Moivre\'s theorem', why: 'Euler\'s formula gives multiple-angle identities, such as the one for cos 3x.' },
    ],
    university: [
      { name: 'Complex analysis', why: 'sine, cosine and the exponential are treated as one family of functions.' },
    ],
    subjects: [
      { subject: 'Computer graphics', note: 'rotating a point about the origin uses sine and cosine, and the identity is why the distance from the origin does not change.' },
      { subject: 'Physics', note: 'a point moving steadily round a circle has coordinates that are a cosine and a sine of time, so its distance from the centre stays constant.' },
    ],
    puzzle: {
      q: `Show that {m:sin^6 x + cos^6 x + 3 sin^2 x cos^2 x} has the same value for every {m:x}, and find that value.`,
      hint: `Write {m:a = sin^2 x} and {m:b = cos^2 x}, so {m:a + b = 1}. Expand {m:(a + b)^3}.`,
      a: `With {m:a = sin^2 x} and {m:b = cos^2 x} the expression is {m:a^3 + b^3 + 3ab}. Now {m:(a + b)^3 = a^3 + b^3 + 3ab(a + b)}. Since {m:a + b = 1}, this says {m:1 = a^3 + b^3 + 3ab}. So the expression equals 1 for every {m:x}.`,
    },
  },

  'exponentials-logs': {
    deeper: `<p>The number {m:e} is about 2.71828. It can be found as the value that {m:(1 + frac(1, n))^n} gets closer to as {m:n} grows: interest added in smaller and smaller steps settles down to a limit instead of growing without end. It is irrational, and a proof was found in the 1700s.</p>
<p>Logarithms turn multiplication into addition: {m:log(ab) = log a + log b}. They are usually credited to John Napier in the early 1600s, and for several centuries afterwards, with tables and then slide rules, they were used to do long multiplications by hand.</p>
<p>The base {m:e} is special because the graph of {m:y = e^x} has gradient equal to its own height at every point. You will meet this in Year 2.</p>
<p>The change-of-base rule {m:log_a b = frac(ln b, ln a)} means that one logarithm button is enough to find a logarithm to any base.</p>`,
    next: {
      'exp-modelling': 'growth and decay by a fixed percentage are exponentials, and logs are how you solve for the time.',
      'differentiation-standard': '{m:e^x} differentiates to itself and {m:ln x} to {m:frac(1, x)}, which is why {m:e} is the natural base.',
    },
    further: [
      { name: 'Hyperbolic functions', why: 'cosh x and sinh x are built from e to the x and e to the minus x.' },
      { name: 'Complex numbers', why: 'raising e to an imaginary power gives sine and cosine, so exponentials and trigonometry are linked.' },
    ],
    university: [
      { name: 'Analysis', why: 'e to the x is defined by the infinite sum 1 + x + x squared over 2 factorial + x cubed over 3 factorial + and so on.' },
      { name: 'Information theory', why: 'the number of bits needed to label N equally likely options is about the logarithm to base 2 of N (rounded up to a whole number).' },
    ],
    subjects: [
      { subject: 'Chemistry', note: 'pH is minus the logarithm to base 10 of the hydrogen-ion concentration, so each step of 1 in pH is a factor of 10.' },
      { subject: 'Physics', note: 'the decibel scale is logarithmic: 10 more decibels means 10 times the sound intensity.' },
      { subject: 'Computer science', note: 'a binary search of a sorted list of N items needs about log base 2 of N steps.' },
    ],
    gcse: [
      { id: 'indices', why: 'the laws of indices are where the laws of logarithms come from.' },
    ],
    puzzle: {
      q: `How many digits does {m:2^100} have, and what are its first four digits? Use {m:log_10 2 = 0.30102999566} (to 11 decimal places) and a calculator, and do not expand the power.`,
      hint: `The number of digits of {m:N} is the whole-number part of {m:log_10 N}, plus 1. The leading digits come from the fractional part.`,
      a: `{m:log_10(2^100) = 100*log_10 2 = 30.102999566}. The whole-number part is 30, so the number has 31 digits. The fractional part, 0.102999566, gives the leading digits: {m:10^0.102999566} is about 1.2677, so the first four digits are 1267. (With only 5 decimal places of {m:log_10 2} you could be sure of the first two digits, 12, but not four.) A computer confirms that 2 to the power 100 begins 1267650600 and has 31 digits.`,
    },
  },

  'exp-modelling': {
    deeper: `<p>A model of exponential growth cannot go on for ever: no population can double for ever in a finite space. A more realistic model is logistic growth, where the growth rate shrinks as the population nears a limit {m:M}, so the curve is S-shaped. Its rate of change is {m:frac(dP, dt) = kP(1 - frac(P, M))}. It looks exponential at first and then levels off.</p>
<p>The time to double has a neat form. If a quantity grows as {m:e^(kt)}, it doubles when {m:kt = ln 2}, so the doubling time is {m:frac(ln 2, k)}. For a small percentage growth rate this gives the rule of thumb that doubling takes about 70 divided by the percentage, in years.</p>
<p>A straight line on a graph of {m:ln y} against {m:t} means exponential growth. A straight line on {m:ln y} against {m:ln x} means a power law, {m:y = ax^n}.</p>`,
    next: {
      'differential-equations': 'the model {m:frac(dP, dt) = kP} is solved there, instead of being assumed.',
    },
    further: [
      { name: 'Differential equations', why: 'second-order equations model springs and oscillations, where growth and wave behaviour combine.' },
    ],
    university: [
      { name: 'Mathematical biology', why: 'population models such as logistic growth, and models of how diseases spread.' },
      { name: 'Differential equations', why: 'how models of change are built, solved and tested against data.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'radioactive decay follows an exponential law, which is why each isotope has a half-life.' },
      { subject: 'Chemistry', note: 'the concentration in a first-order reaction decays exponentially.' },
      { subject: 'Finance', note: 'compound interest at a fixed rate is exponential growth.' },
    ],
    puzzle: {
      q: `A population grows by 3% a year. Find the exact time, in years, for it to double, and compare it with the rule of thumb {m:frac(70, 3)}. In which whole year does it first pass double its starting size?`,
      hint: `The population after {m:t} years is {m:P_0 * 1.03^t}. Set this equal to {m:2 P_0} and take logarithms.`,
      a: `Solve {m:1.03^t = 2}. Taking logarithms, {m:t = frac(ln 2, ln 1.03) = 23.45} years to 2 decimal places. The rule of thumb gives {m:frac(70, 3) = 23.33}, which is close. After 23 years the population is {m:1.03^23 = 1.974} times the start, which is under double. After 24 years it is {m:1.03^24 = 2.033} times the start. So it first passes double during the 24th year.`,
    },
  },

  'differentiation-basics': {
    deeper: `<p>The gradient at a point is a limit: the value the gradient of a chord gets closer to as the chord shrinks. Not every curve has one. The graph of {m:y = abs(x)} has a sharp corner at the origin. The chords on the right of it have gradient 1 and those on the left have gradient {m:-1}, so there is no single limit and no gradient there.</p>
<p>A curve can be continuous, with no break, and still have no gradient anywhere. In the 1800s Karl Weierstrass published such a function, which was a shock to mathematicians who had expected smooth curves to be the norm.</p>
<p>Calculus was developed in the later 1600s by Isaac Newton and Gottfried Leibniz, and historians generally agree they worked independently. The notation {m:frac(dy, dx)} comes from Leibniz.</p>
<p>For {m:y = x^n} with {m:n} a positive whole number, first principles uses the binomial expansion: {m:(x + h)^n = x^n + n x^(n-1) h} plus further terms, and every further term has a factor {m:h^2}. That is why the limit is {m:n x^(n-1)}.</p>`,
    next: {
      'differentiation-applications': 'the gradient is used to find tangents, normals and the points where a curve turns.',
      'differentiation-standard': 'the same limit gives the gradient of {m:sin x}, {m:e^x} and {m:ln x}.',
      'integration-basics': 'integration is the reverse of this process.',
    },
    further: [
      { name: 'Maclaurin series', why: 'a function can be rebuilt from its derivatives at one point, by adding terms of increasing power.' },
    ],
    university: [
      { name: 'Real analysis', why: 'the limit is defined with complete care, using epsilon and delta, so that statements about gradients can be proved.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'velocity is the gradient of a displacement-time graph, and acceleration is the gradient of a velocity-time graph.' },
      { subject: 'Economics', note: 'marginal cost, the extra cost of one more item, is the gradient of the cost curve.' },
    ],
    puzzle: {
      q: `Use first principles to find the gradient of {m:f(x) = frac(1, x)} at the point where {m:x = 2}.`,
      hint: `Write the gradient of the chord as {m:frac(f(2 + h) - f(2), h)}, combine the fractions in the numerator, then let {m:h} get closer to 0.`,
      a: `The chord gradient is {m:frac(frac(1, 2 + h) - frac(1, 2), h)}. Over a common denominator, {m:frac(1, 2 + h) - frac(1, 2) = frac(2 - (2 + h), 2(2 + h)) = frac(-h, 2(2 + h))}.</p><p>Dividing by {m:h} gives {m:frac(-1, 2(2 + h))}. As {m:h} gets closer to 0 this gets closer to {m:frac(-1, 4)}. The gradient at {m:x = 2} is {m:-frac(1, 4)}. It is negative because the curve is falling there.`,
    },
  },

  'differentiation-applications': {
    deeper: `<p>The second-derivative test can fail. If {m:f'(x) = 0} and {m:f''(x) = 0}, the test says nothing. For {m:y = x^4} at the origin, {m:f''(0) = 0}, yet the point is a minimum. For {m:y = x^3} at the origin, {m:f''(0) = 0} and it is a point of inflection. In that case, check the sign of the gradient on each side of the point.</p>
<p>A stationary point is a local maximum or minimum, not always the largest or smallest value overall. On a limited range the greatest value can be at an end of the range, where the gradient is not zero.</p>
<p>The tangent is the best straight-line approximation to a curve near a point. Over a very small step, the curve and its tangent are almost the same, which is the idea behind approximating with a few terms of a series.</p>`,
    next: {
      'differentiation-standard': 'the same ideas of tangents, normals and turning points work for trigonometric, exponential and logarithmic curves.',
      'trapezium-rule': 'whether the trapezium rule over- or under-estimates depends on the curve bending up or down, which the second derivative tells you.',
    },
    further: [
      { name: 'Maclaurin series', why: 'the tangent line is the first approximation, and terms from higher derivatives make it closer.' },
    ],
    university: [
      { name: 'Multivariable calculus', why: 'the tangent line becomes a tangent plane, and a stationary point of a surface can also be a saddle.' },
      { name: 'Optimisation', why: 'finding the best design or plan under limits, using the same idea of a zero gradient.' },
    ],
    subjects: [
      { subject: 'Economics', note: 'profit is greatest where the extra revenue from one more item equals its extra cost.' },
      { subject: 'Physics', note: 'the greatest height of a thrown ball is where its vertical velocity, the gradient of height against time, is zero.' },
      { subject: 'Engineering', note: 'a container can be designed to use as little material as possible for a given volume.' },
    ],
    puzzle: {
      q: `A closed cylindrical can must hold a fixed volume {m:V}. Show that its surface area is smallest when its height equals its diameter. For {m:V = 330} cubic centimetres, find the radius and height to 1 decimal place.`,
      hint: `Use {m:V = pi r^2 h} to write {m:h} in terms of {m:r}, then write the surface area {m:S = 2 pi r^2 + 2 pi r h} in terms of {m:r} only.`,
      a: `Since {m:h = frac(V, pi r^2)}, the surface area is {m:S = 2 pi r^2 + frac(2V, r)}. Then {m:frac(dS, dr) = 4 pi r - frac(2V, r^2)}. Setting this to 0 gives {m:r^3 = frac(V, 2 pi)}.</p><p>Then {m:h = frac(V, pi r^2) = frac(2 pi r^3, pi r^2) = 2r}, so the height is twice the radius, which is the diameter. The second derivative is {m:frac(d^2S, dr^2) = 4 pi + frac(4V, r^3)}, which is positive, so this is a minimum.</p><p>For {m:V = 330}, {m:r = root(3, frac(330, 2 pi)) = 3.7} cm and {m:h = 7.5} cm, to 1 decimal place.`,
    },
  },

  'integration-basics': {
    deeper: `<p>The rule {m:int() x^n dx = frac(x^(n+1), n+1) + c} fails for {m:n = -1}, because it would divide by zero. The function that integrates to {m:frac(1, x)} is the natural logarithm, met in Integrating standard functions.</p>
<p>Not every function has an integral you can write with the functions you know. The curve {m:y = e^(-x^2)}, the shape of the normal distribution used in statistics, is a famous case: it is a good, smooth function, but its integral cannot be written with polynomials, exponentials, logarithms or trigonometric functions. Numerical methods are used to find areas under it.</p>
<p>The {m:+ c} is a whole family of curves, all with the same gradient at each value of {m:x}, one for each vertical shift. Extra information about one point on the curve picks out one member of the family.</p>`,
    next: {
      'definite-integrals': 'putting limits on an integral removes the {m:c} and gives an area.',
      'integration-standard': 'the same reverse process, with trigonometric, exponential and logarithmic functions.',
    },
    further: [
      { name: 'Reduction formulae', why: 'a repeated integral of a pattern such as x to the n times e to the x is found by building a rule that steps down one power at a time.' },
    ],
    university: [
      { name: 'Real analysis', why: 'integration is defined carefully as a limit of sums, and the link between integrating and differentiating is proved.' },
      { name: 'Differential equations', why: 'solving one often means integrating, with a constant fixed by what is known at a starting point.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'velocity is found by integrating acceleration, and the constant is the starting velocity.' },
      { subject: 'Economics', note: 'total cost comes from integrating marginal cost, and the constant is the fixed cost.' },
    ],
    puzzle: {
      q: `Anna integrates {m:(x + 1)^2} by expanding it first, and gets {m:frac(x^3, 3) + x^2 + x + c}. Ben thinks of the answer as {m:frac((x + 1)^3, 3) + d}. Check that Ben&rsquo;s answer has the right gradient, and find how {m:c} and {m:d} are related.`,
      hint: `Expand {m:(x + 1)^3} and divide by 3. Then compare with Anna&rsquo;s answer.`,
      a: `Expanding, {m:(x + 1)^3 = x^3 + 3x^2 + 3x + 1}, so Ben&rsquo;s answer is {m:frac(x^3, 3) + x^2 + x + frac(1, 3) + d}. Differentiating gives {m:x^2 + 2x + 1 = (x + 1)^2}, so it has the right gradient.</p><p>The two answers agree when {m:c = d + frac(1, 3)}. Both are correct: they are two members of the same family, a vertical shift apart, because each constant is arbitrary until a point on the curve is given.`,
    },
  },

  'definite-integrals': {
    deeper: `<p>A definite integral counts area above the axis as positive and area below it as negative. So {m:int(0, 2pi) sin x dx = 0}: the two halves of one wave cancel. To find the total area between a curve and the axis, split the integral where the curve crosses the axis.</p>
<p>The idea of finding an area by adding up many thin strips is very old. Archimedes, in the 200s BC, found the area of a parabolic segment by exhausting it with triangles, nearly two thousand years before calculus was developed. His result: a segment of a parabola, cut off by a chord, has area four thirds of the triangle with the chord as its base and its apex at the point where the tangent is parallel to the chord. This is stated for parabolas only, not for other curves.</p>
<p>The link between area and reverse differentiation, the fundamental theorem of calculus, is what makes this method work: the rate at which the area grows as the right-hand limit moves is the height of the curve.</p>`,
    next: {
      'area-between-curves': 'the area between two curves is one integral minus another.',
      'integration-standard': 'the same method of limits works once you can integrate more functions.',
      parametric: 'an area under a curve given by a parameter is found by changing the variable in a definite integral.',
      'trapezium-rule': 'when a curve cannot be integrated, strips of straight-edged trapezia give an estimate of the same area.',
    },
    further: [
      { name: 'Volumes of revolution', why: 'spinning a curve about an axis makes a solid, and its volume is found with a definite integral.' },
      { name: 'Improper integrals', why: 'an integral with an infinite limit can still have a finite value.' },
    ],
    university: [
      { name: 'Real analysis', why: 'the Riemann integral defines area as a limit of sums, and later courses extend it to wider kinds of function.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'the area under a velocity-time graph is the distance travelled, and the area under a force-distance graph is the work done.' },
      { subject: 'Statistics', note: 'for a continuous random variable, the probability of a range is the area under its density curve over that range.' },
    ],
    puzzle: {
      q: `The curve {m:y = x^2} and the straight line {m:y = x} meet at {m:(0, 0)} and {m:(1, 1)}. Find the area of the region between them. Then find the area of the triangle with corners at those two points and at the point {m:(frac(1, 2), frac(1, 4))} on the curve, and compare the two areas.`,
      hint: `The line is above the curve between 0 and 1, so integrate {m:x - x^2}. For the triangle, the vertical gap between the line and the curve at {m:x = frac(1, 2)} is a good base.`,
      a: `The area is {m:int(0, 1) (x - x^2) dx = frac(1, 2) - frac(1, 3) = frac(1, 6)}.</p><p>At {m:x = frac(1, 2)} the line is at height {m:frac(1, 2)} and the curve at {m:frac(1, 4)}, a vertical gap of {m:frac(1, 4)}. Use that gap as a base. The corners of the triangle are spread over a horizontal width of 1, so the triangle has area {m:frac(1, 2)*frac(1, 4)*1 = frac(1, 8)}.</p><p>The segment is {m:frac(frac(1, 6), frac(1, 8)) = frac(4, 3)} times the triangle, as Archimedes found. The gradient of {m:y = x^2} at {m:x = frac(1, 2)} is 1, which is the gradient of the chord, so this is the point his rule uses.`,
    },
  },

  'vectors-2d': {
    deeper: `<p>A vector does not need coordinates or arrows. Mathematicians call anything a vector if you can add two of them and scale one by a number, and the usual rules hold. Arrows in a plane, forces, velocities and even polynomials all fit.</p>
<p>A position vector depends on where you place the origin, but the vector between two points does not. That is why {m:vec(AB) = b - a} works wherever the origin is.</p>
<p>The scalar (dot) product, met in Further Maths, multiplies two vectors to give a number: the size of one vector, times the size of the other, times the cosine of the angle {m:theta} between them. It is 0 when the vectors are at right angles. For example, for the vectors with components 3, 4 and -4, 3, multiply the matching components and add: {m:3*(-4) + 4*3 = 0}, so they are at right angles.</p>`,
    next: {
      'vectors-3d': 'the same ideas with one more component, so a vector can describe a position in space.',
    },
    further: [
      { name: 'Scalar (dot) product', why: 'gives the angle between two vectors and a test for perpendicular lines.' },
      { name: 'Vector product and equations of planes', why: 'extends vectors to describing flat surfaces in three dimensions.' },
    ],
    university: [
      { name: 'Linear algebra', why: 'vectors with any number of components, and the matrices that transform them, are the central objects of the subject.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'forces and velocities add as vectors, so the resultant of two forces is found by adding them.' },
      { subject: 'Navigation', note: 'a boat steering across a current moves along the sum of its own velocity and the current&rsquo;s.' },
      { subject: 'Computer graphics', note: 'positions, movements and directions on a screen are stored as vectors.' },
    ],
    gcse: [
      { id: 'vectors', why: 'column vectors, vector journeys and vector proofs begin there.' },
    ],
    puzzle: {
      q: `{m:A}, {m:B}, {m:C} and {m:D} are the corners of any four-sided shape, with position vectors {m:a}, {m:b}, {m:c} and {m:d}. {m:P}, {m:Q}, {m:R} and {m:S} are the midpoints of {m:AB}, {m:BC}, {m:CD} and {m:DA}. Prove that {m:PQRS} is a parallelogram.`,
      hint: `Write the position vector of each midpoint, for example {m:p = frac(1, 2)(a + b)}. Then find {m:vec(PQ)} and {m:vec(SR)}.`,
      a: `The midpoints have position vectors {m:p = frac(1, 2)(a + b)}, {m:q = frac(1, 2)(b + c)}, {m:r = frac(1, 2)(c + d)} and {m:s = frac(1, 2)(d + a)}.</p><p>Then {m:vec(PQ) = q - p = frac(1, 2)(c - a)} and {m:vec(SR) = r - s = frac(1, 2)(c - a)}. These are equal, so {m:PQ} and {m:SR} are parallel and the same length. A four-sided shape with one pair of opposite sides equal and parallel is a parallelogram. The proof never used the shape of {m:ABCD}, so it holds for any four-sided shape, even one with an angle bigger than 180 degrees.`,
    },
  },

  'proof-contradiction': {
    deeper: `<p>A proof by contradiction does not build the answer. It shows that the opposite cannot be true, so it can prove that something exists or is impossible without saying how to find it.</p>
<p>The proof that there are infinitely many primes is more than two thousand years old and is credited to Euclid. Multiply any list of primes together and add 1. The result leaves remainder 1 when divided by each prime in the list, so it has a prime factor that is not on the list. Be careful about what this shows. The new number is not always prime itself: {m:2*3*5*7*11*13 + 1 = 30031 = 59*509}. What is guaranteed is a new prime factor.</p>
<p>The same method as for {m:sqrt(2)} shows that {m:sqrt(n)} is irrational whenever the whole number {m:n} is not a perfect square. A contradiction proof only works if the assumption you start from is exactly the opposite of the claim, so take care when you write the opposite.</p>`,
    further: [
      { name: 'Proof by induction', why: 'a different method for statements about every whole number, and a good partner for contradiction in number theory.' },
    ],
    university: [
      { name: 'Number theory', why: 'many results about primes and whole numbers are first proved by contradiction.' },
      { name: 'Logic and set theory', why: 'the rules for negating a statement, which this method depends on, are studied carefully.' },
    ],
    subjects: [
      { subject: 'Computer science', note: 'Alan Turing used an argument of this kind to show that no single program can decide, for every program, whether it will ever stop.' },
      { subject: 'Philosophy', note: 'arguments that assume a claim and show it leads to an absurd conclusion go back to ancient Greek thinkers.' },
    ],
    puzzle: {
      q: `Prove that {m:log_2 3} is irrational. (Here {m:log_2 3} is the number {m:x} for which {m:2^x = 3}.)`,
      hint: `Assume {m:log_2 3 = frac(p, q)} for positive whole numbers {m:p} and {m:q}. Write that as a power, then raise both sides to the power {m:q}. Look at whether each side is odd or even.`,
      a: `Assume {m:log_2 3 = frac(p, q)}, where {m:p} and {m:q} are positive whole numbers. This means {m:2^(p/q) = 3}.</p><p>Raise both sides to the power {m:q}: {m:2^p = 3^q}.</p><p>The left side is even, because {m:p >= 1}. The right side is a product of 3s, so it is odd. A number cannot be both even and odd, so the assumption is false. Therefore {m:log_2 3} is irrational.`,
    },
  },

  functions: {
    deeper: `<p>A function is three things together: a rule, a set of allowed inputs (the domain) and a set the outputs belong to. Change the domain and you can change the function, even when the rule is the same. That is why {m:f(x) = x^2} has no inverse on all the real numbers, but does have one on {m:x >= 0}.</p>
<p>Composing functions is not commutative: {m:fg} and {m:gf} are usually different. It is associative, so {m:f(gh)} and {m:(fg)h} are the same function. For that reason a long chain of functions needs no brackets to say which pair is done first.</p>
<p>A function has an inverse exactly when it is one-to-one and every member of the set of outputs is actually reached. The graph of the inverse is the reflection in {m:y = x}. Where the graph of {m:y = f(x)} meets the line {m:y = x}, the input is unchanged by {m:f}. Such a point is a fixed point, and the same idea returns when you meet iteration.</p>`,
    next: {
      modulus: 'the modulus function is a function with a corner, and its domain and range need the care you learn here.',
      parametric: 'a parametric curve is a pair of functions of one input, the parameter.',
      sequences: 'a sequence is a function whose domain is the positive whole numbers.',
      'trig-reciprocal-inverse': 'the inverse trigonometric functions exist only after the domain is restricted.',
      'roots-change-of-sign': 'the change-of-sign test needs a function that is continuous, with no jump or break.',
    },
    further: [
      { name: 'Hyperbolic functions', why: 'new functions built from the exponential function, with their own inverses and identities.' },
    ],
    university: [
      { name: 'Analysis', why: 'what it means for a function to be continuous, or to have a limit, is defined precisely.' },
      { name: 'Abstract algebra', why: 'invertible functions under composition give one of the first examples of a group.' },
    ],
    subjects: [
      { subject: 'Computer science', note: 'a function in a program takes an input and returns an output, and chains of them are composed in the same way.' },
      { subject: 'Economics', note: 'a demand function gives the quantity bought at each price, and its inverse gives the price that produces a given demand.' },
    ],
    gcse: [
      { id: 'functions-graphs', why: 'function notation, composite functions and inverse functions begin there.' },
    ],
    puzzle: {
      q: `A function is self-inverse if {m:f(f(x)) = x} for every {m:x}. Find all the linear functions {m:f(x) = ax + b} that are self-inverse.`,
      hint: `Work out {m:f(f(x))}, collect the terms in {m:x} and the constant terms, and compare them with {m:x}.`,
      a: `{m:f(f(x)) = a(ax + b) + b = a^2 x + ab + b}. For this to equal {m:x} for every {m:x}, you need {m:a^2 = 1} and {m:ab + b = 0}.</p><p>If {m:a = 1}, the second condition gives {m:b = 0}, so {m:f(x) = x}. If {m:a = -1}, the second condition holds for every {m:b}, so {m:f(x) = b - x} is self-inverse for any {m:b}. The graph of each is a line of gradient {m:-1}, which is symmetric about the line {m:y = x}.`,
    },
  },

  modulus: {
    deeper: `<p>The modulus is best thought of as distance. {m:abs(x - a)} is the distance between {m:x} and {m:a} on the number line, so {m:abs(x - 3) < 2} says &ldquo;within 2 of 3&rdquo;. Many modulus problems become easy to see once you draw the number line.</p>
<p>Two rules are worth knowing. First, {m:abs(a*b) = abs(a)*abs(b)}. Second, the triangle inequality: {m:abs(a + b) <= abs(a) + abs(b)}. The two sides are equal when {m:a} and {m:b} have the same sign (or one of them is 0), and the left side is smaller otherwise. For example, {m:abs(3 + (-5)) = 2}, which is less than {m:3 + 5 = 8}.</p>
<p>Take care with square roots: {m:sqrt(x^2) = abs(x)}, not {m:x}. For {m:x = -4}, the square root of 16 is 4. At university, the exact definition of a limit uses a statement of the form &ldquo;the distance between two numbers is less than a small positive number&rdquo;, which is a modulus inequality.</p>`,
    further: [
      { name: 'Complex numbers', why: 'the modulus of a complex number is its distance from zero in a plane, so the same word and idea carry over.' },
    ],
    university: [
      { name: 'Analysis', why: 'limits and continuity are defined with inequalities of the form distance less than a small number.' },
      { name: 'Metric spaces', why: 'distance is defined on any set that follows the same rules as the modulus, including the triangle inequality.' },
    ],
    subjects: [
      { subject: 'Engineering', note: 'a part is acceptable if its length is within a tolerance of the target, which is a modulus inequality.' },
      { subject: 'Science practicals', note: 'the size of an error is the distance between a measured value and the true one, whichever side it falls on.' },
    ],
    gcse: [
      { id: 'bounds', why: 'a measurement given as 5 plus or minus 0.5 is a statement about distance from 5.' },
    ],
    puzzle: {
      q: `Solve {m:abs(x - 1) + abs(x - 4) = 3}. Then solve {m:abs(x - 1) + abs(x - 4) = 5}. Think of {m:x} as a point on the number line.`,
      hint: `{m:abs(x - 1)} is the distance from {m:x} to 1, and {m:abs(x - 4)} is the distance from {m:x} to 4. The points 1 and 4 are 3 apart.`,
      a: `The two distances add up to the distance from 1 to 4 (which is 3) exactly when {m:x} is between 1 and 4, including the ends. So the first equation is true for every {m:x} with {m:1 <= x <= 4}. It has infinitely many solutions.</p><p>For the sum to be 5, the point must be outside that gap. To the right of 4: {m:(x - 1) + (x - 4) = 5} gives {m:x = 5}. To the left of 1: {m:(1 - x) + (4 - x) = 5} gives {m:x = 0}. Check: {m:abs(5 - 1) + abs(5 - 4) = 4 + 1 = 5}. So {m:x = 0} or {m:x = 5}.`,
    },
  },

  'algebraic-fractions': {
    deeper: `<p>Polynomials behave like whole numbers. You can divide one by another and get a quotient and a remainder, and you can ask for their highest common factor. Partial fractions are the algebraic counterpart of writing {m:frac(7, 12)} as {m:frac(1, 3) + frac(1, 4)}: a fraction split into simpler pieces with simpler denominators.</p>
<p>The splitting has a use beyond integration. For example {m:frac(1, n(n + 1)) = frac(1, n) - frac(1, n + 1)}. When you add these up for {m:n = 1, 2, 3} and so on, nearly every term cancels with its neighbour. This is a telescoping sum, and it turns a long calculation into a short one.</p>
<p>Be careful with cancelling. {m:frac(x^2 - 1, x - 1)} simplifies to {m:x + 1}, but only for {m:x != 1}: the original expression is not defined at {m:x = 1}, and the simplified one is. A graph shows this as a single missing point.</p>`,
    next: {
      'binomial-general': 'a fraction with two different brackets in its denominator is split into partial fractions so that each piece can be expanded as a series.',
      'integration-fractions': 'each partial fraction can be integrated separately, often giving logarithms.',
    },
    further: [
      { name: 'Method of differences', why: 'telescoping sums, as in the puzzle below, are used to add up long series in closed form.' },
    ],
    university: [
      { name: 'Abstract algebra', why: 'the division of polynomials with a remainder is studied as a property of a whole class of algebraic structures.' },
      { name: 'Differential equations', why: 'partial fractions are often used to invert Laplace transforms.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'two resistors in parallel combine as {m:frac(1, R) = frac(1, R_1) + frac(1, R_2)}, an algebraic fraction sum.' },
      { subject: 'Optics', note: 'the thin lens equation adds the reciprocals of two distances in the same way.' },
    ],
    gcse: [
      { id: 'algebraic-fractions', why: 'adding, simplifying and solving with algebraic fractions begins there.' },
    ],
    puzzle: {
      q: `Show that {m:frac(1, n(n + 1)) = frac(1, n) - frac(1, n + 1)}. Then find {m:frac(1, 1*2) + frac(1, 2*3) + frac(1, 3*4) + "..." + frac(1, N(N + 1))} in terms of {m:N}.`,
      hint: `Put the right side over the common denominator {m:n(n + 1)}. Then write out the first few terms of the sum using the split form and see what cancels.`,
      a: `{m:frac(1, n) - frac(1, n + 1) = frac((n + 1) - n, n(n + 1)) = frac(1, n(n + 1))}, as required.</p><p>So the sum is {m:(frac(1, 1) - frac(1, 2)) + (frac(1, 2) - frac(1, 3)) + "..." + (frac(1, N) - frac(1, N + 1))}. Each {m:-frac(1, k)} cancels the {m:+frac(1, k)} that follows it, leaving {m:1 - frac(1, N + 1) = frac(N, N + 1)}.</p><p>Check with {m:N = 3}: {m:frac(1, 2) + frac(1, 6) + frac(1, 12) = frac(9, 12) = frac(3, 4)}, and {m:frac(3, 4)} is {m:frac(N, N + 1)} for {m:N = 3}. As {m:N} grows, the total gets closer to 1.`,
    },
  },

  parametric: {
    deeper: `<p>Some curves are not the graph of a function, because they loop back on themselves or go up and down at the same {m:x}. A circle is one. A parameter lets you describe such a curve as a path: a point moving as {m:t} changes, with an {m:x} and a {m:y} each given by a function of {m:t}.</p>
<p>The same curve can have many sets of parametric equations. They differ in how fast the point moves along the curve and in which way it goes. So the equations tell you more than the shape: they describe a particular journey along it.</p>
<p>A famous example is the cycloid, the path of a point on the rim of a wheel of radius 1 rolling along a straight line. It is given by {m:x = t - sin t}, {m:y = 1 - cos t}, where {m:t} is the angle the wheel has turned through, in radians. It has no simple equation of the form {m:y = f(x)}, yet the parametric form is short.</p>
<p>Drawing programs often use Bezier curves, which are given by polynomial parametric equations. A curve with four control points has cubic equations. Animations in games move objects along curves in a similar way.</p>`,
    next: {
      'differentiation-implicit-param': 'the gradient of a parametric curve is found by dividing the rate of change of {m:y} by the rate of change of {m:x}, without eliminating the parameter.',
    },
    further: [
      { name: 'Polar coordinates', why: 'another way to describe a curve by a distance and an angle, with its own equations and areas.' },
    ],
    university: [
      { name: 'Vector calculus', why: 'a curve in space is a vector that depends on a parameter, and its derivative is the velocity.' },
      { name: 'Differential geometry', why: 'the length and curvature of a path are defined from its parametric equations.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'when air resistance is ignored, a projectile has {m:x} proportional to time and {m:y} a quadratic in time, so its path is a parabola.' },
      { subject: 'Computer graphics', note: 'curves in fonts, logos and animation paths are stored as parametric equations with a few control points.' },
    ],
    puzzle: {
      q: `A point on the rim of a wheel of radius 1 has position {m:x = t - sin t}, {m:y = 1 - cos t} for {m:t >= 0}. Find the values of {m:t} between 0 and {m:4pi} (including the ends) at which the point touches the {m:x}-axis, and find the {m:x}-coordinate each time. What does the answer tell you about the wheel?`,
      hint: `The point is on the {m:x}-axis when {m:y = 0}. Solve {m:cos t = 1}.`,
      a: `{m:y = 0} means {m:cos t = 1}, so {m:t = 0}, {m:2pi} or {m:4pi}. At those values {m:sin t = 0}, so {m:x = t}, which gives {m:x = 0}, {m:2pi} and {m:4pi}.</p><p>The touching points are {m:2pi} apart. That is the length of the circumference of a wheel of radius 1: each time the wheel turns once, it moves forward by that length, and the rim point touches the ground again. The highest point is at {m:t = pi}, where {m:y = 2}, the diameter of the wheel.`,
    },
  },

  sequences: {
    deeper: `<p>A sequence is a function with the positive whole numbers as its domain. A recurrence relation gives each term from the one before, so the whole sequence depends on the rule and the starting value.</p>
<p>If a sequence settles towards a limit {m:L}, then {m:L} must be a fixed point of the rule: for {m:u_(n+1) = f(u_n)}, it satisfies {m:L = f(L)}. This turns &ldquo;where does it end up?&rdquo; into an equation, and you can solve it without calculating many terms. It does not tell you whether the sequence really does settle, so you also need to check.</p>
<p>Simple rules can behave in surprising ways. The rule {m:u_(n+1) = r*u_n*(1 - u_n)} is used as a model of a population. For some values of {m:r} the terms settle to one value, for others they swing between two or more values, and for some they never settle into a pattern. The Collatz rule (halve an even number, triple an odd number and add 1) is a recurrence that, as far as is known, nobody has proved always reaches 1.</p>`,
    next: {
      'series-arithmetic': 'a sequence with a constant difference between terms, and the sum of its terms.',
      'series-geometric': 'a sequence with a constant ratio, whose sum may settle to a limit.',
      iteration: 'a recurrence used on purpose to home in on the solution of an equation.',
    },
    further: [
      { name: 'Proof by induction', why: 'a standard way to prove a formula for the nth term of a sequence defined by a recurrence.' },
      { name: 'Second-order recurrence relations', why: 'each term depends on the two before it, as in the Fibonacci sequence.' },
    ],
    university: [
      { name: 'Analysis', why: 'what it means for a sequence to converge is defined exactly, and results are proved from that definition.' },
      { name: 'Dynamical systems', why: 'repeating a rule many times, and what happens in the long run, is the central question.' },
    ],
    subjects: [
      { subject: 'Biology', note: 'population models give next year&rsquo;s number from this year&rsquo;s, as a recurrence relation. Real populations are more complicated than the model.' },
      { subject: 'Computer science', note: 'a recursive function that calls itself is a recurrence relation in code.' },
    ],
    gcse: [
      { id: 'sequences', why: 'term-to-term and position-to-term rules begin there.' },
    ],
    puzzle: {
      q: `A sequence is defined by {m:u_1 = 1} and {m:u_(n+1) = frac(u_n, 2) + frac(1, u_n)}. Find {m:u_2}, {m:u_3} and {m:u_4} as fractions. If the terms settle to a positive limit {m:L}, find {m:L}.`,
      hint: `For the limit, replace both {m:u_(n+1)} and {m:u_n} by {m:L} and solve the equation.`,
      a: `{m:u_2 = frac(1, 2) + 1 = frac(3, 2)}. {m:u_3 = frac(3, 4) + frac(2, 3) = frac(17, 12)}. {m:u_4 = frac(17, 24) + frac(12, 17) = frac(577, 408)}.</p><p>If the terms settle to {m:L}, then {m:L = frac(L, 2) + frac(1, L)}. Multiply by {m:2L}: {m:2L^2 = L^2 + 2}, so {m:L^2 = 2}, and the positive solution is {m:L = sqrt(2)}.</p><p>The terms agree: {m:frac(577, 408)} is about 1.41422, which is very close to {m:sqrt(2) = 1.41421"..."}. This rule is the Newton-Raphson method applied to {m:x^2 - 2 = 0}, which you meet in the iteration topic.`,
    },
  },

  'series-arithmetic': {
    deeper: `<p>A story often told about the young Gauss is that he added the whole numbers from 1 to 100 at speed by pairing the first with the last, the second with the second last, and so on, getting 50 pairs that each make 101. That is the idea behind the formula. In words, the sum is the number of terms times the average of the first and last terms.</p>
<p>Arithmetic sums are linked to shapes. The sum of the first {m:n} odd numbers is {m:n^2}, so squares can be built by adding odd-shaped layers. Triangular numbers, 1, 3, 6, 10 and so on, are the sums {m:1 + 2 + 3 + "..." + n}.</p>
<p>A surprising pattern appears when you add up cubes: {m:1^3 + 2^3 + 3^3 + "..." + n^3 = (1 + 2 + 3 + "..." + n)^2}. For {m:n = 4}, {m:1 + 8 + 27 + 64 = 100 = 10^2}. This is true for every {m:n}, and it can be proved by induction.</p>`,
    further: [
      { name: 'Sums of squares and cubes', why: 'formulae for adding the squares and the cubes of the first n whole numbers extend the idea of adding the numbers themselves.' },
      { name: 'Method of differences', why: 'a method for adding series where each term can be written as a difference of two similar expressions.' },
    ],
    university: [
      { name: 'Number theory', why: 'questions about which numbers are sums of consecutive whole numbers depend on the factors of the number.' },
      { name: 'Analysis', why: 'adding up infinitely many terms needs a careful definition of when the sum exists.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'an object that starts from rest and has a steady acceleration travels distances in successive equal times in the ratio 1 : 3 : 5 : 7, so the distances form an arithmetic sequence.' },
      { subject: 'Computer science', note: 'a loop that does 1 step, then 2, then 3, up to {m:n}, does about {m:frac(n^2, 2)} steps in total, which is why such loops are slow for large {m:n}.' },
    ],
    gcse: [
      { id: 'sequences', why: 'linear sequences and their nth term begin there.' },
    ],
    puzzle: {
      q: `In how many ways can 45 be written as the sum of two or more consecutive positive whole numbers? For example, {m:22 + 23 = 45}. Use the sum formula to set up an equation, then list every way.`,
      hint: `If the sum has {m:n} terms and the first is {m:a}, then {m:frac(n, 2)(2a + n - 1) = 45}. Multiply by 2 and think about the factor pairs of 90.`,
      a: `The sum formula gives {m:n(2a + n - 1) = 90}, with {m:n >= 2} and {m:a >= 1}. The factor pairs of 90 are 1 and 90, 2 and 45, 3 and 30, 5 and 18, 6 and 15, 9 and 10. Since {m:a >= 1}, the factor {m:2a + n - 1} is bigger than {m:n}, so {m:n} is the smaller number in each pair. The pair with {m:n = 1} is a single term, which does not count.</p><p>{m:n = 2}: {m:2a + 1 = 45}, so {m:a = 22} (22 + 23). {m:n = 3}: {m:2a + 2 = 30}, so {m:a = 14} (14, 15, 16). {m:n = 5}: {m:2a + 4 = 18}, so {m:a = 7} (7 to 11). {m:n = 6}: {m:2a + 5 = 15}, so {m:a = 5} (5 to 10). {m:n = 9}: {m:2a + 8 = 10}, so {m:a = 1} (1 to 9).</p><p>So there are 5 ways. This matches a known result: the number of ways, including the single term 45, is the number of odd factors of 45, which are 1, 3, 5, 9, 15 and 45.`,
    },
  },

  'series-geometric': {
    deeper: `<p>The idea that infinitely many positive pieces can add up to a finite total puzzled people for a very long time. A puzzle attributed to the Greek thinker Zeno asks how anyone can cross a room, since they must first cover half the distance, then half of what is left, and so on. The distances form the geometric series {m:frac(1, 2) + frac(1, 4) + frac(1, 8) + "..."}, which has sum 1.</p>
<p>A geometric series with first term other than 0 only settles to a total when {m:abs(r) < 1}. For other series, the terms getting smaller is not enough. The harmonic series {m:1 + frac(1, 2) + frac(1, 3) + frac(1, 4) + "..."} has terms that shrink to 0, yet its sum grows without limit, very slowly: it takes more than 12 000 terms to pass 10.</p>
<p>The same idea gives {m:0.999"..." = 1}. Written as a geometric series, {m:0.9 + 0.09 + 0.009 + "..."} has {m:a = 0.9} and {m:r = 0.1}, so its sum is {m:frac(0.9, 1 - 0.1) = 1}. The two ways of writing the number are different names for the same number.</p>`,
    further: [
      { name: 'Maclaurin series', why: 'functions such as the exponential and sine functions written as infinite series of powers of x.' },
    ],
    university: [
      { name: 'Analysis', why: 'the exact meaning of an infinite sum is built on limits, and series are tested for convergence.' },
      { name: 'Probability', why: 'the chance that the first success comes on the nth try is a geometric sequence, and the total of all chances is 1.' },
    ],
    subjects: [
      { subject: 'Finance', note: 'a loan or savings plan with regular payments and a fixed interest rate is a geometric series.' },
      { subject: 'Computer science', note: 'in binary, the number with all ones after the point is {m:frac(1, 2) + frac(1, 4) + frac(1, 8) + "..."}, which also equals 1.' },
    ],
    gcse: [
      { id: 'percentage-change', why: 'repeated percentage change and compound interest are geometric sequences.' },
    ],
    puzzle: {
      q: `A ball is dropped from a height of 10 m. Each time it hits the ground it bounces back up to {m:frac(3, 5)} of the height it fell from. Ignoring air resistance and treating the ball as a point, find the total distance it travels before it comes to rest.`,
      hint: `The ball falls 10 m first. After that it travels up and then down by the same distance each time. The first bounce height is 6 m.`,
      a: `The bounce heights are 6, 3.6, 2.16 and so on. This is geometric with {m:a = 6} and {m:r = frac(3, 5)}. Its sum to infinity is {m:frac(6, 1 - frac(3, 5)) = 15}.</p><p>Each bounce height is travelled twice, up and then down, so the distance after the first fall is {m:2*15 = 30}. Add the first fall of 10 m: the total is 40 m.</p><p>The model has infinitely many bounces in a finite distance. A real ball stops after a limited number of bounces, but the total of 40 m is a good description of the idealised motion.`,
    },
  },

  'binomial-general': {
    deeper: `<p>The expansion of {m:(1 + x)^n} for any number {m:n} is credited to Newton. When {m:n} is a positive whole number, the series stops, and you have the finite expansion from Year 1. For any other {m:n} it goes on for ever, and it is guaranteed to give the right value when {m:abs(x) < 1}. At the ends of that range the answer depends on {m:n}.</p>
<p>For example, taking {m:n = -1} gives {m:frac(1, 1 + x) = 1 - x + x^2 - x^3 + "..."}. This is a geometric series with first term 1 and common ratio {m:-x}, so it has a sum only when {m:abs(x) < 1}. That is where the condition comes from in this case.</p>
<p>The expansion is a way to approximate awkward expressions by polynomials when {m:x} is small. In the theory of relativity, the factor {m:(1 - frac(v^2, c^2))^(-1/2)} is close to {m:1 + frac(v^2, 2c^2)} at speeds {m:v} much smaller than the speed of light {m:c}. Multiplying by {m:mc^2} gives {m:mc^2 + frac(1, 2)mv^2}, which contains the familiar formula for kinetic energy.</p>`,
    further: [
      { name: 'Maclaurin series', why: 'a general method for writing functions as infinite series of powers, of which the binomial series is one case.' },
    ],
    university: [
      { name: 'Analysis', why: 'the range of x for which a power series gives the right value, its radius of convergence, is studied carefully.' },
      { name: 'Combinatorics', why: 'sequences of numbers can be packed into the coefficients of a series, called a generating function.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'the approximation above shows that the relativistic formula for energy agrees with {m:frac(1, 2)mv^2} at everyday speeds.' },
      { subject: 'Engineering', note: 'formulae with a root or a reciprocal are approximated by the first few terms when a quantity is small, which makes them easier to work with.' },
    ],
    puzzle: {
      q: `The expansion of {m:(1 + x)^(1/2)} is {m:1 + frac(1, 2)x - frac(1, 8)x^2 + "..."} for {m:abs(x) < 1}. Write {m:sqrt(2)} as {m:frac(3, 2)(1 - frac(1, 9))^(1/2)} and use the first three terms of the expansion to estimate it. Why is this better than putting {m:x = 1} in the expansion of {m:sqrt(1 + x)}?`,
      hint: `Use {m:x = -frac(1, 9)}. The value {m:x = 1} is on the edge of the allowed range, {m:abs(x) < 1}.`,
      a: `With {m:x = -frac(1, 9)}: {m:1 - frac(1, 18) - frac(1, 8)*frac(1, 81) = 1 - frac(1, 18) - frac(1, 648) = frac(611, 648)}. Multiplying by {m:frac(3, 2)}: {m:sqrt(2)} is about {m:frac(611, 432) = 1.4144} to 4 decimal places. The true value is 1.4142 to 4 decimal places.</p><p>The condition {m:abs(x) < 1} does not include {m:x = 1}, so the expansion is not guaranteed to work there. (For this particular series it does in fact settle on {m:sqrt(2)} at {m:x = 1}, but very slowly, because the terms shrink slowly.) A small {m:x} such as {m:-frac(1, 9)} makes each term much smaller than the last, so only a few terms are needed.`,
    },
  },

  // Year 2, topics 10-18
  radians: {
    deeper: `<p>A radian is the angle at which the arc is exactly as long as the radius, so an angle in radians is arc length divided by radius: a ratio of two lengths. That is why radians have no unit to carry around, and why {m:s = r theta} and {m:A = frac(1, 2)r^2 theta} are so clean. Degrees are a human choice (360 is easy to divide), while radians come from the circle itself.</p>
<p>The calculus is only tidy in radians. The rule {m:frac(d, dx)(sin x) = cos x} holds when {m:x} is in radians. In degrees the derivative of {m:sin x} picks up an awkward factor of {m:frac(pi, 180)}, which is a sign that degrees are the wrong unit for calculus.</p>
<p>For a small angle in radians, {m:sin theta} and {m:tan theta} are both close to {m:theta}. For {m:theta = 0.1}, {m:sin theta} is about 0.0998, which agrees with 0.1 to three decimal places. This is the small-angle approximation, used for pendulums and for measuring tiny angles in astronomy.</p>`,
    next: {
      'differentiation-standard': 'the derivatives of sine and cosine take their simple form only because the angle is measured in radians.',
    },
    further: [
      { name: 'Complex numbers and Euler&rsquo;s formula', why: 'sine and cosine of a radian angle appear as the two parts of one complex exponential.' },
      { name: 'Maclaurin series', why: 'sine and cosine can be written as endless sums of powers of the angle, valid when it is in radians.' },
    ],
    university: [
      { name: 'Analysis', why: 'sine and cosine are often defined by power series, so the angle is in radians from the start.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'angular speed is measured in radians per second, and a point at distance {m:r} from the centre moves at speed {m:r omega}.' },
      { subject: 'Engineering', note: 'the speed of a rotating shaft or wheel is given as an angle per unit time, with radians giving simple formulae.' },
      { subject: 'Astronomy', note: 'very small angles between stars are tiny numbers of radians, so the small-angle approximation turns a distance and an angle into a size.' },
    ],
    gcse: [
      { id: 'circles', why: 'arc lengths and sector areas begin there, using degrees.' },
    ],
    puzzle: {
      q: `A sector of a circle has radius {m:r} and angle {m:theta} radians. Its perimeter (the arc and the two straight edges) is fixed at {m:P}. Show that the area is largest when the arc length equals {m:2r}. What is the angle then, and what is the largest area in terms of {m:P}?`,
      hint: `The perimeter is {m:P = 2r + r theta}. Write the area {m:frac(1, 2)r^2 theta} using {m:r} only, and find its greatest value.`,
      a: `From {m:P = 2r + r theta} we get {m:r theta = P - 2r}. The area is {m:frac(1, 2)r^2 theta = frac(1, 2)r(P - 2r) = frac(1, 2)(P r - 2r^2)}.</p><p>This is a quadratic in {m:r} with a negative {m:r^2} coefficient, so it has a greatest value, at {m:r = frac(P, 4)}. Then the arc is {m:r theta = P - 2r = frac(P, 2) = 2r}, as required. The angle is {m:theta = 2} radians, which is about {m:115deg}. The largest area is {m:frac(1, 2)*frac(P, 4)*frac(P, 2) = frac(P^2, 16)}.`,
    },
  },

  'trig-reciprocal-inverse': {
    deeper: `<p>The &ldquo;co&rdquo; in cosine, cosecant and cotangent is usually explained as short for &ldquo;complement&rdquo;: the cosine of an angle is the sine of its complement, {m:cos x = sin(90deg - x)}. The same pattern links tangent with cotangent and secant with cosecant.</p>
<p>The inverse functions only exist because their domains are restricted. Sine is not one-to-one, so {m:arcsin} is defined to return an angle between {m:-90deg} and {m:90deg}. Other angles with the same sine exist, but the restriction picks one agreed answer. Calculators follow this agreement, which is why they return one value for an equation that has many solutions.</p>
<p>For any {m:x} from {m:-1} to {m:1}, {m:arcsin(x) + arccos(x) = 90deg}. This holds because the angle whose sine is {m:x} and the angle whose cosine is {m:x} are complements of each other.</p>`,
    next: {
      'trig-compound': 'the addition formulae let you add, combine and compare angles, including inverse-function angles as in the puzzle below.',
    },
    further: [
      { name: 'Hyperbolic functions', why: 'cosh and sinh have inverses and reciprocals, with identities that mirror the ones in this topic.' },
    ],
    university: [
      { name: 'Complex analysis', why: 'inverse trigonometric functions of complex numbers have many values, so a choice like the restriction used here has to be made again.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'the angle at which a ramp, a ladder or a light ray sits is found by an inverse function, such as {m:arctan} of a ratio of lengths.' },
      { subject: 'Surveying and navigation', note: 'inverse functions turn measured lengths into bearings and angles of elevation.' },
      { subject: 'Computing', note: 'programming languages have a function that returns the angle of a point from its two coordinates, built on the inverse tangent.' },
    ],
    gcse: [
      { id: 'trigonometry', why: 'using the inverse of sine, cosine or tangent to find an angle begins there.' },
    ],
    puzzle: {
      q: `Find the exact value of {m:arctan(frac(1, 2)) + arctan(frac(1, 3))}, in radians.`,
      hint: `Let the two angles be {m:A} and {m:B}. You know {m:tan A} and {m:tan B}. The formula for {m:tan(A + B)} is in the next topic, or you can look it up.`,
      a: `Let {m:A = arctan(frac(1, 2))} and {m:B = arctan(frac(1, 3))}. Then {m:tan(A + B) = frac(tan A + tan B, 1 - tan A tan B) = frac(frac(1, 2) + frac(1, 3), 1 - frac(1, 6)) = frac(frac(5, 6), frac(5, 6)) = 1}.</p><p>Both angles are between 0 and {m:frac(pi, 4)}, so the sum is between 0 and {m:frac(pi, 2)}. The only angle in that range with tangent 1 is {m:frac(pi, 4)}, so the sum is {m:frac(pi, 4)}.`,
    },
  },

  'trig-compound': {
    deeper: `<p>The addition formulae say what happens when you turn by one angle and then by another. Turning through {m:A} and then through {m:B} is the same as turning through {m:A + B}. The formulae for {m:cos(A + B)} and {m:sin(A + B)} give the coordinates of the point you reach, worked out from the two separate turns.</p>
<p>With complex numbers (Further Maths), both formulae come from one line: {m:(cos A + i sin A)(cos B + i sin B) = cos(A + B) + i sin(A + B)}. Multiply out the left side and compare real and imaginary parts.</p>
<p>Two sound waves of nearly equal frequency, added together, give {m:sin a + sin b = 2 sin(frac(a + b, 2)) cos(frac(a - b, 2))}. The first factor is a wave at the average frequency, and the second changes slowly, which is heard as a pulsing loudness called beats.</p>
<p>Ancient astronomers such as Ptolemy built tables of chord lengths for astronomy, and the results they used are usually described as equivalent to the sine of a sum or difference.</p>`,
    next: {
      'differentiation-standard': 'the derivative of {m:sin x} is found from the addition formula for {m:sin(x + h)}, with {m:h} getting small.',
    },
    further: [
      { name: 'Complex numbers and de Moivre&rsquo;s theorem', why: 'a power of a complex number on the unit circle gives multiple-angle formulae in one step.' },
    ],
    university: [
      { name: 'Fourier analysis', why: 'products and sums of sine waves are rewritten using these formulae, so a signal can be split into pure frequencies.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'two waves of the same frequency but different phase add to one wave of the same frequency, with a new amplitude and phase. That is the R-form.' },
      { subject: 'Music', note: 'tuning two strings or tuning forks of nearly equal pitch gives beats, which fade as the pitches match.' },
      { subject: 'Electronics', note: 'an alternating current is a sine wave, and adding signals with different phases uses the R-form.' },
    ],
    gcse: [
      { id: 'trigonometry', why: 'the ratios used here for sums of angles are first met for single angles there.' },
    ],
    puzzle: {
      q: `Find the exact values of {m:tan 15deg} and {m:tan 75deg}. Show that their product is 1, and explain why that has to be true.`,
      hint: `Write {m:15deg = 45deg - 30deg} and {m:75deg = 45deg + 30deg}, then use the addition formula for {m:tan}. Remember {m:tan 30deg = frac(1, sqrt(3))}.`,
      a: `{m:tan 15deg = tan(45deg - 30deg) = frac(1 - frac(1, sqrt(3)), 1 + frac(1, sqrt(3))) = frac(sqrt(3) - 1, sqrt(3) + 1)}. Multiplying the numerator and the denominator by {m:sqrt(3) - 1} gives {m:frac((sqrt(3) - 1)^2, 2) = frac(4 - 2 sqrt(3), 2) = 2 - sqrt(3)}.</p><p>In the same way, {m:tan 75deg = frac(1 + frac(1, sqrt(3)), 1 - frac(1, sqrt(3))) = 2 + sqrt(3)}.</p><p>The product is {m:(2 - sqrt(3))(2 + sqrt(3)) = 4 - 3 = 1}. This has to happen because {m:75deg = 90deg - 15deg}, and {m:tan(90deg - x) = frac(1, tan x)}.`,
    },
  },

  'differentiation-standard': {
    deeper: `<p>The number {m:e} is the base for which {m:frac(d, dx)(a^x) = a^x}: the gradient of the curve equals its height at every point. For any other base, {m:frac(d, dx)(a^x) = a^x ln a}, so the extra factor {m:ln a} is exactly 1 when {m:a = e}. That is the reason {m:e} appears in so many models.</p>
<p>The number {m:e} also arises from compound interest. If interest is added {m:n} times a year, one pound grows to {m:(1 + frac(1, n))^n} after a year. As {m:n} gets larger this settles towards {m:e}, which is about 2.718. Jacob Bernoulli is usually credited with first studying this limit in the late 1600s.</p>
<p>The derivative of {m:sin x} needs the fact that {m:frac(sin h, h)} gets close to 1 as {m:h} gets small. That is true only when {m:h} is in radians, which is the real reason the derivative is so simple in that unit.</p>
<p>The derivative of {m:ln x} is {m:frac(1, x)}. That is the one power of {m:x} that the power rule can never produce when you differentiate, which is why it is also the one power that the power rule cannot integrate.</p>`,
    next: {
      'differentiation-rules': 'the chain, product and quotient rules combine these standard derivatives to handle almost any function you will meet.',
      'integration-standard': 'reversing these derivatives gives the integrals of {m:e^x}, {m:frac(1, x)}, {m:sin x} and {m:cos x}.',
      iteration: 'Newton-Raphson uses a derivative to improve each guess for a root.',
    },
    further: [
      { name: 'Maclaurin series', why: 'e to the x, sine and cosine are written as sums of powers, and differentiating the sum term by term gives the derivative.' },
      { name: 'Hyperbolic functions', why: 'cosh and sinh differentiate into each other, much as sine and cosine do, without a minus sign.' },
    ],
    university: [
      { name: 'Differential equations', why: 'the fact that {m:e^(kx)} differentiates to a multiple of itself is the start of solving many equations.' },
    ],
    subjects: [
      { subject: 'Finance', note: 'continuous compound interest grows at a rate proportional to the balance, which is the exponential pattern whose gradient is a multiple of its height.' },
      { subject: 'Physics', note: 'radioactive decay removes atoms at a rate proportional to the number present, so the amount follows an exponential curve.' },
      { subject: 'Biology', note: 'a population with plenty of food grows at a rate proportional to its size, for a while at least.' },
    ],
    puzzle: {
      q: `Which is larger, {m:e^pi} or {m:pi^e}? Do not use a calculator.`,
      hint: `Compare {m:ln(x^(frac(1, x))) = frac(ln x, x)}. Differentiate {m:frac(ln x, x)} with the quotient rule (next topic) and find where it is zero. Use the sign of the gradient to see which side is larger.`,
      a: `Let {m:f(x) = frac(ln x, x)}. By the quotient rule {m:f'(x) = frac(1 - ln x, x^2)}. This is positive for {m:x < e} and negative for {m:x > e}, so {m:f} increases up to {m:x = e} and then decreases. So {m:f(e)} is the greatest value of {m:f} for {m:x > 0}, and it is greater than {m:f(pi)}, because {m:pi} is not {m:e}.</p><p>So {m:frac(ln e, e) > frac(ln pi, pi)}, which is {m:frac(1, e) > frac(ln pi, pi)}. Multiplying both sides by {m:e pi} gives {m:pi > e ln pi}, that is {m:ln(e^pi) > ln(pi^e)}. Since {m:ln} is increasing, {m:e^pi > pi^e}. A calculator confirms this: they are about 23.1 and 22.5.`,
    },
  },

  'differentiation-rules': {
    deeper: `<p>The chain rule says that rates multiply. If a car travels twice as fast as a bicycle, and the bicycle travels four times as fast as a walker, then the car travels eight times as fast as the walker. In symbols {m:frac(dy, dx) = frac(dy, du)*frac(du, dx)}. It is no accident that Leibniz&rsquo;s notation looks like fractions being cancelled: the notation was chosen to make such steps natural.</p>
<p>The product rule comes from thinking about small changes. If {m:u} changes by a small amount {m:Delta u} and {m:v} by {m:Delta v}, then {m:uv} changes by {m:u Delta v + v Delta u + Delta u Delta v}. The last piece is tiny compared with the others, and it disappears in the limit.</p>
<p>Differentiating a product several times gives binomial coefficients. For example, {m:(uv)'' = u''v + 2u'v' + u v''}. The pattern continues for any number of derivatives (Leibniz&rsquo;s rule), with the same numbers as Pascal&rsquo;s triangle.</p>`,
    next: {
      'differentiation-implicit-param': 'a term in {m:y} is differentiated with the chain rule, because {m:y} depends on {m:x}.',
      'curve-sketching': 'to find the second derivative of a function, you apply these rules twice.',
      'integration-substitution': 'substitution is the chain rule run backwards.',
      'integration-parts': 'integration by parts is the product rule run backwards.',
    },
    further: [
      { name: 'Higher derivatives and Maclaurin series', why: 'repeated use of the product and chain rules builds the coefficients of a series.' },
    ],
    university: [
      { name: 'Multivariable calculus', why: 'the chain rule extends to functions of several variables, where it combines several rates at once.' },
      { name: 'Machine learning', why: 'training a neural network applies the chain rule through many layers, in a method called backpropagation.' },
    ],
    subjects: [
      { subject: 'Economics', note: 'revenue is price times quantity, and both can change with output, so the product rule gives the marginal revenue.' },
      { subject: 'Physics', note: 'if a speed depends on position and position depends on time, the chain rule connects the rates of change.' },
      { subject: 'Computing', note: 'automatic differentiation in software applies the chain rule to compute gradients without algebra.' },
    ],
    puzzle: {
      q: `Find the tenth derivative of {m:x^2 e^x}. Look for a pattern after the first few derivatives rather than differentiating ten times.`,
      hint: `Differentiate {m:p(x) e^x}, where {m:p} is a polynomial, and see what happens to the polynomial each time.`,
      a: `By the product rule, {m:frac(d, dx)(p e^x) = (p + p') e^x}. So each derivative replaces the polynomial {m:p} by {m:p + p'}. Starting with {m:p = x^2}: after one derivative {m:x^2 + 2x}, after two {m:x^2 + 4x + 2}, after three {m:x^2 + 6x + 6}, and each time the coefficient of {m:x} goes up by 2 and the constant term increases by the previous coefficient of {m:x}.</p><p>After {m:n} derivatives the polynomial is {m:x^2 + 2n x + n(n - 1)}. This fits the three values above, and applying {m:p + p'} to it gives {m:x^2 + 2(n + 1)x + n(n - 1) + 2n = x^2 + 2(n + 1)x + (n + 1)n}, which has the same form with {m:n + 1}. So the pattern holds for every {m:n}. For {m:n = 10} the tenth derivative is {m:(x^2 + 20x + 90) e^x}.`,
    },
  },

  'differentiation-implicit-param': {
    deeper: `<p>A curve given by an equation in {m:x} and {m:y} does not have to be the graph of a function. The circle {m:x^2 + y^2 = 1} has two values of {m:y} for most values of {m:x}. Implicit differentiation works anyway, because near any one point the curve looks like the graph of a function. It does break down at a point where the tangent is vertical: there {m:frac(dy, dx)} does not exist, though {m:frac(dx, dy)} is 0.</p>
<p>A parametric curve records where a point is at each moment, so it also carries a direction of travel and a speed. The cycloid is the path of a point on the rim of a wheel rolling along a straight line, and it can be written as {m:x = t - sin t}, {m:y = 1 - cos t} for a wheel of radius 1. The point stops for an instant on the ground at the end of each arch, and the path there has a sharp point called a cusp.</p>
<p>Drawing programs and fonts store many of their curves in parametric form, with {m:x} and {m:y} each given by a formula in a parameter. Parametric form lets one curve loop back across itself, which a single formula {m:y = f(x)} cannot do.</p>`,
    further: [
      { name: 'Polar coordinates', why: 'another way of describing a curve, with the distance and angle from the origin.' },
      { name: 'Arc length and surface area', why: 'a parametric curve can have its length found by integrating its speed.' },
    ],
    university: [
      { name: 'Multivariable calculus', why: 'a curve defined by an equation is locally the graph of a function wherever the equation can be solved for one variable, and the implicit function theorem says exactly when this is guaranteed: roughly, where the gradient of the equation is not zero in the direction of that variable.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'a projectile has {m:x} and {m:y} both given as functions of time, and removing the time gives the shape of its path.' },
      { subject: 'Computer graphics', note: 'curves in fonts and drawing programs (Bezier curves) are parametric, so a curve can be moved and scaled by changing a few points.' },
      { subject: 'Engineering', note: 'the cycloid is the curve on which a rolling wheel&rsquo;s rim moves, and it appears in the design of gear teeth and rolling mechanisms.' },
    ],
    puzzle: {
      q: `For the cycloid {m:x = t - sin t}, {m:y = 1 - cos t}, show that {m:frac(dy, dx) = cot(frac(t, 2))} for {m:0 < t < 2 pi}. Find the gradient when {m:t = frac(2 pi, 3)}, and the point where the tangent is horizontal. What happens to the gradient as {m:t} gets close to 0 from above?`,
      hint: `Find {m:frac(dx, dt)} and {m:frac(dy, dt)}. Then use the double-angle formulae {m:sin t = 2 sin(frac(t, 2)) cos(frac(t, 2))} and {m:1 - cos t = 2 sin^2(frac(t, 2))}.`,
      a: `{m:frac(dx, dt) = 1 - cos t} and {m:frac(dy, dt) = sin t}, so {m:frac(dy, dx) = frac(sin t, 1 - cos t) = frac(2 sin(frac(t, 2)) cos(frac(t, 2)), 2 sin^2(frac(t, 2))) = cot(frac(t, 2))}. This is allowed because {m:sin(frac(t, 2))} is not 0 for {m:0 < t < 2 pi}.</p><p>When {m:t = frac(2 pi, 3)}, {m:frac(t, 2) = frac(pi, 3)} and the gradient is {m:cot(frac(pi, 3)) = frac(1, sqrt(3))}.</p><p>The gradient is 0 when {m:cot(frac(t, 2)) = 0}, so {m:frac(t, 2) = frac(pi, 2)}, which gives {m:t = pi}. The point is {m:(pi, 2)}, the highest point of the arch.</p><p>As {m:t} gets close to 0 from above, {m:frac(t, 2)} gets close to 0 and {m:cot(frac(t, 2))} grows without limit. The curve leaves the ground going almost straight up, which is the cusp.`,
    },
  },

  'curve-sketching': {
    deeper: `<p>A function is convex when a straight line (a chord) between any two points on its graph never goes below the graph. For a function that can be differentiated twice this is the same as {m:f''(x) >= 0} everywhere. A convex curve also lies above every one of its tangents, which is a useful way to get inequalities.</p>
<p>A point of inflection is where a curve crosses its own tangent, going from convex to concave or the other way. Having {m:f''(x) = 0} is not enough on its own: {m:x^4} has second derivative 0 at the origin and is convex on both sides, so there is no inflection there.</p>
<p>For a convex function, a point where the gradient is zero is the lowest point of the whole graph, not only a local minimum. This is one reason convex functions matter in optimisation: no search can get stuck in a hollow that is not the lowest.</p>`,
    further: [
      { name: 'Jensen&rsquo;s inequality', why: 'for a convex function, the average of the values of the function is at least the function of the average, and, applied to a suitable convex function, it gives the arithmetic mean-geometric mean inequality.' },
    ],
    university: [
      { name: 'Optimisation and convex analysis', why: 'convex functions are the ones for which a minimum can be found reliably, and they underlie many methods in economics and in machine learning.' },
    ],
    subjects: [
      { subject: 'Biology', note: 'in the logistic model of population growth, the curve has a point of inflection when the population is half of its limit, where it is growing fastest.' },
      { subject: 'Economics', note: 'a concave curve shows diminishing returns: each extra unit of effort gives less extra reward than the one before.' },
      { subject: 'Engineering', note: 'railway and road designers join a straight section to a bend using curves whose bend changes gradually, so the sideways force on passengers builds up smoothly.' },
    ],
    puzzle: {
      q: `Use the convexity of {m:e^x} to show that {m:e^x >= 1 + x} for every real {m:x}. Then put {m:x = frac(1, n)} to show that {m:(1 + frac(1, n))^n <= e} for every positive whole number {m:n}.`,
      hint: `Find the tangent to {m:y = e^x} at {m:x = 0}. What does convexity say about the curve and its tangents?`,
      a: `The second derivative of {m:e^x} is {m:e^x}, which is positive for every {m:x}, so the curve is convex and lies on or above each of its tangents. At {m:x = 0} the gradient is {m:e^0 = 1} and the point is {m:(0, 1)}, so the tangent is {m:y = 1 + x}. Therefore {m:e^x >= 1 + x} for every {m:x}.</p><p>Put {m:x = frac(1, n)}: {m:e^(frac(1, n)) >= 1 + frac(1, n)}. Both sides are positive, so raising both to the power {m:n} keeps the inequality: {m:e >= (1 + frac(1, n))^n}. This shows that the compound-interest amounts from the topic on differentiating standard functions never go above {m:e}.`,
    },
  },

  'area-between-curves': {
    deeper: `<p>Defining area as the limit of a sum is the idea behind the integral. In the 1800s mathematicians, among them Riemann, made this precise, and it showed that the area under a curve exists for a larger family of functions than the ones with a neat formula. Later work (Lebesgue&rsquo;s integral, studied at university) widened the family again.</p>
<p>Archimedes is known to have found the area of a segment of a parabola, the region between a parabola and a chord, using a method of exhaustion with no calculus. His result was that the area is {m:frac(4, 3)} of the area of the triangle with the chord as its base and its third corner at the point of the parabola where the tangent is parallel to the chord. Integration now gets the same answer in a few lines.</p>
<p>The area between two curves is the integral of the difference, {m:int(a, b) (f(x) - g(x)) dx}, and this only works as a single integral where one curve stays above the other. Where they cross, the integral gives a signed total in which the pieces partly cancel, so the area has to be split at the crossing points.</p>`,
    further: [
      { name: 'Volumes of revolution', why: 'spinning an area around an axis gives a solid, and its volume is found by a similar sum.' },
    ],
    university: [
      { name: 'Real analysis', why: 'asks exactly which functions have an area, and defines the Riemann and Lebesgue integrals.' },
      { name: 'Probability', why: 'the probability that a quantity lies in a range is the area under its probability density curve over that range.' },
    ],
    subjects: [
      { subject: 'Economics', note: 'consumer surplus is the area between the demand curve and the price line, a measure of how much more buyers would have paid.' },
      { subject: 'Medicine', note: 'the total exposure to a drug is measured by the area under the graph of its concentration in the blood against time.' },
      { subject: 'Physics', note: 'the work done by a force is the area under its force-distance graph, and the net work between two forces is the area between their curves.' },
    ],
    puzzle: {
      q: `Let {m:a < b}. The chord joining the points on {m:y = x^2} with {m:x = a} and {m:x = b} is a straight line. Show that the area between the chord and the parabola is {m:frac((b - a)^3, 6)}. Use it to find the area between the parabola and the chord from {m:x = -1} to {m:x = 3}.`,
      hint: `The line minus the parabola is a quadratic that is 0 at {m:x = a} and {m:x = b}, with a negative {m:x^2} coefficient. So it equals {m:-(x - a)(x - b)}.`,
      a: `On the chord the height of the line above the parabola is zero at {m:x = a} and {m:x = b}, and the difference is a quadratic with {m:x^2} coefficient {m:-1}. So the difference is {m:-(x - a)(x - b) = (x - a)(b - x)}, which is positive between {m:a} and {m:b}.</p><p>To integrate, shift to {m:u = x - a}, so that {m:b - x = (b - a) - u}. With {m:w = b - a} the area is {m:int(0, w) u(w - u) du}, which is {m:frac(w^3, 2) - frac(w^3, 3) = frac(w^3, 6)} when the antiderivative {m:frac(w u^2, 2) - frac(u^3, 3)} is evaluated from 0 to {m:w}.</p><p>For {m:a = -1} and {m:b = 3}, {m:b - a = 4}, so the area is {m:frac(4^3, 6) = frac(64, 6) = frac(32, 3)}.`,
    },
  },

  'integration-standard': {
    deeper: `<p>The power rule {m:int() x^n dx = frac(x^(n+1), n + 1)} fails for {m:n = -1}, because it would divide by 0. The integral of {m:frac(1, x)} is a new function, {m:ln x}. Some books define {m:ln x} as the area under {m:frac(1, t)} from {m:t = 1} to {m:t = x}, and then show that it has all the usual properties of a logarithm. The link between the area under {m:frac(1, x)} and logarithms was noticed in the 1600s, with de Saint-Vincent, a Flemish mathematician, usually credited with an early form of it.</p>
<p>The integral of {m:frac(1, x)} for a negative {m:x} is written {m:ln abs(x)}, because the logarithm itself is only defined for positive numbers. The modulus makes the formula work on both sides of 0.</p>
<p>Not every function that you can write down has an integral you can write using the standard functions. The curve {m:e^(-x^2)}, which is the shape of the bell curve in statistics, is a famous case: its antiderivative is not a combination of the functions on this page. The area under it still exists, and it is found numerically or by special methods.</p>`,
    next: {
      'integration-substitution': 'many integrals become one of these standard ones after a change of variable.',
      'integration-parts': 'a product of a power and an exponential or trigonometric function is split so that the integral reduces to a standard one.',
      'integration-fractions': 'splitting a fraction into partial fractions leaves terms of the form {m:frac(1, x - a)}, each of which integrates to a logarithm.',
    },
    further: [
      { name: 'Hyperbolic functions', why: 'standard integrals that involve square roots of {m:x^2 + 1} or {m:x^2 - 1} are written with inverse hyperbolic functions.' },
      { name: 'Reduction formulae', why: 'a family of integrals, such as powers of sine, is related by a formula that lowers the power step by step.' },
    ],
    university: [
      { name: 'Special functions', why: 'the error function, defined as an integral of {m:e^(-x^2)}, is a function that has no simpler name and is built into software.' },
    ],
    subjects: [
      { subject: 'Statistics', note: 'areas under the normal distribution curve have no formula in standard functions, so they are found from tables or software.' },
      { subject: 'Physics', note: 'a charging or discharging capacitor follows an exponential in time, and the charge that has flowed is an integral of the current.' },
      { subject: 'Chemistry', note: 'in a first-order reaction the rate is proportional to the amount present, and integrating gives an exponential decay.' },
    ],
    puzzle: {
      q: `Draw the curve {m:y = frac(1, x)} for {m:x} from 1 to {m:n + 1}, and add rectangles of width 1 whose upper left corner touches the curve. Use their areas to show that {m:sum(k=1, n) frac(1, k) > ln(n + 1)}. Why does this mean the sum can be made larger than any number?`,
      hint: `The rectangle from {m:x = k} to {m:x = k + 1} has height {m:frac(1, k)}, and the curve is below it. Compare with {m:int(1, n + 1) frac(1, x) dx}.`,
      a: `The rectangle from {m:x = k} to {m:x = k + 1} has area {m:frac(1, k)}. The curve {m:y = frac(1, x)} is falling, so on that strip it is at or below the upper edge of the rectangle, and the area under it on that strip is smaller than {m:frac(1, k)}.</p><p>Adding the strips for {m:k = 1} to {m:n}, the sum of the rectangles is greater than the area under the curve from 1 to {m:n + 1}. That area is {m:int(1, n + 1) frac(1, x) dx = ln(n + 1) - ln 1 = ln(n + 1)}. So {m:sum(k=1, n) frac(1, k) > ln(n + 1)}.</p><p>The logarithm grows without limit: {m:ln(n + 1)} is greater than any number {m:M} once {m:n + 1 > e^M}. So the sum is greater than {m:M} for large enough {m:n}, however big {m:M} is. For {m:M = 10} this bound needs {m:n} about 22 000, though the sum in fact reaches 10 earlier, at about 12 400 terms. It grows very slowly, but it never stops.`,
    },
  },

  'integration-substitution': {
    deeper: `<p>Substitution is the chain rule run backwards. If {m:F'(x) = f(x)}, the chain rule gives {m:frac(d, dx) F(g(x)) = f(g(x)) g'(x)}, so {m:int() f(g(x)) g'(x) dx = F(g(x)) + c}. Writing {m:u = g(x)} and {m:du = g'(x) dx} is a way of keeping track of this. The symbol {m:frac(du, dx)} is a single name for a derivative, not a fraction, but the notation is designed so that treating it like a fraction gives the right result.</p>
<p>A good substitution turns an integral you cannot do into one you can. The area of a quarter of a circle of radius 1 is {m:int(0, 1) sqrt(1 - x^2) dx}. The substitution {m:x = sin theta} changes it into {m:int(0, frac(pi, 2)) cos^2 theta dtheta}, because {m:cos theta} is not negative between 0 and {m:frac(pi, 2)}. The double-angle formula finishes the job and gives {m:frac(pi, 4)}, a quarter of the area {m:pi} of the whole circle.</p>
<p>Take care when the new variable is not one-to-one on the range. With {m:u = x^2} and {m:x} running from -1 to 1, both limits become 1, so the substitution cannot be used over that whole range in one go. Split the range at 0 and substitute on each half.</p>`,
    next: {
      'differential-equations': 'separating the variables often leaves an integral that needs a substitution.',
    },
    further: [
      { name: 'Trigonometric substitutions', why: 'a substitution such as x = sin theta removes a square root of the form sqrt(1 - x^2).' },
    ],
    university: [
      { name: 'Multivariable calculus', why: 'changing variables in a double or triple integral, for example to polar coordinates, scales the area or volume by a factor found from the derivatives of the change.' },
      { name: 'Probability', why: 'the area under the curve of e to the power of minus x squared, over the whole number line, is found by squaring it and changing to polar coordinates, and it gives the constant in the normal distribution.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'when acceleration is given in terms of position, the chain rule gives {m:a = v frac(dv, dx)}, which swaps time for distance as the variable.' },
      { subject: 'Statistics', note: 'every normal distribution is changed into the standard one by the substitution {m:z = frac(x - mu, sigma)}.' },
    ],
    puzzle: {
      q: `Let {m:I = int(0, frac(pi, 2)) frac(sin x, sin x + cos x) dx}. Use the substitution {m:u = frac(pi, 2) - x} to write {m:I} as a second integral. Then add the two forms of {m:I} together to find its exact value.`,
      hint: `When {m:x = 0}, {m:u = frac(pi, 2)}, and when {m:x = frac(pi, 2)}, {m:u = 0}. Also {m:sin(frac(pi, 2) - u) = cos u}, and {m:du = -dx}.`,
      a: `With {m:u = frac(pi, 2) - x}, {m:sin x} becomes {m:cos u}, {m:cos x} becomes {m:sin u}, and the minus sign in {m:du = -dx} turns the limits the right way round. So {m:I = int(0, frac(pi, 2)) frac(cos u, sin u + cos u) du}.</p><p>Both forms of {m:I} are integrals over the same range, so they add to {m:2I = int(0, frac(pi, 2)) frac(sin x + cos x, sin x + cos x) dx = int(0, frac(pi, 2)) 1 dx = frac(pi, 2)}. Hence {m:I = frac(pi, 4)}.`,
    },
  },

  'integration-parts': {
    deeper: `<p>Integration by parts is the product rule run backwards. Integrating {m:frac(d, dx)(uv) = u frac(dv, dx) + v frac(du, dx)} gives {m:uv = int() u frac(dv, dx) dx + int() v frac(du, dx) dx}, which rearranges to the formula. Each use of the formula trades one integral for another, so it only helps when the new integral is easier.</p>
<p>Some integrals come back to themselves. After two rounds of parts, {m:int() e^x sin x dx} appears again on the right-hand side, and the equation is solved for it like an unknown, as in the puzzle below.</p>
<p>Repeated use of parts gives a pattern. For {m:I_n = int(0, infinity) x^n e^(-x) dx}, one use of parts gives {m:I_n = n I_(n-1)} for {m:n >= 1}, and {m:I_0 = 1}. So for every whole number {m:n} from 0 upwards, {m:I_n = n!}. Putting a number that is not whole in place of {m:n} gives a way to define a factorial for it, called the Gamma function.</p>`,
    further: [
      { name: 'Reduction formulae', why: 'a rule that steps an integral with a power n down to the same integral with power n - 1, found by parts.' },
    ],
    university: [
      { name: 'Fourier series', why: 'the sizes of the sine and cosine waves that build up a repeating function are integrals, and many need parts.' },
      { name: 'The Gamma function', why: 'extends the factorial to numbers that are not whole, using the integral described above.' },
    ],
    subjects: [
      { subject: 'Statistics', note: 'for a waiting-time model with density {m:lambda e^(-lambda x)}, the mean waiting time is found by parts and comes out as {m:frac(1, lambda)}.' },
      { subject: 'Physics', note: 'a sound or other vibration can be split into sine waves, and the amount of each is an integral that often needs parts.' },
    ],
    puzzle: {
      q: `Find {m:int() e^x sin x dx}. Use parts twice, then notice that the original integral reappears.`,
      hint: `Let {m:I = int() e^x sin x dx}. Take {m:u = sin x} and {m:frac(dv, dx) = e^x}, then do the same again with {m:cos x}. You should get an equation containing {m:I}.`,
      a: `First, {m:I = e^x sin x - int() e^x cos x dx}. Using parts again, {m:int() e^x cos x dx = e^x cos x + int() e^x sin x dx = e^x cos x + I}.</p><p>So {m:I = e^x sin x - e^x cos x - I}, which gives {m:2I = e^x(sin x - cos x)}. Therefore {m:I = frac(1, 2) e^x(sin x - cos x) + c}.</p><p>Check by differentiating: the product rule gives {m:frac(1, 2) e^x * 2 sin x}, which is {m:e^x sin x}.`,
    },
  },

  'integration-fractions': {
    deeper: `<p>Each term of a partial-fraction split that has a single straight-line bracket in its denominator integrates to a logarithm (a repeated bracket such as {m:(x - 1)^2} gives a power instead). For example {m:frac(1, x^2 - 1) = frac(1, 2)(frac(1, x - 1) - frac(1, x + 1))}, so {m:int() frac(1, x^2 - 1) dx = frac(1, 2) ln abs(frac(x - 1, x + 1)) + c}. The modulus matters: the curve has a vertical asymptote at each bracket, and the answer must be valid on either side of it.</p>
<p>Every polynomial with real coefficients can be written as a product of straight-line and quadratic factors. Because of this, every fraction of two polynomials can be split into pieces of a few standard kinds. The integral of such a fraction is always built from simpler fractions, logarithms and inverse tangents.</p>
<p>Splitting a fraction is also a way to add up a list. A sum in which each term is a difference of two pieces that also appear in neighbouring terms, as in the puzzle below, cancels almost everything.</p>`,
    further: [
      { name: 'Quadratic factors and inverse tangent', why: 'a denominator such as x squared plus 4 cannot be split into straight-line brackets, and it integrates to an inverse tangent.' },
    ],
    university: [
      { name: 'Laplace transforms', why: 'partial fractions are the usual way to turn a transformed answer back into a function of time.' },
      { name: 'Calculus', why: 'the result that every fraction of polynomials can be integrated using a few standard pieces is proved and used.' },
    ],
    subjects: [
      { subject: 'Chemistry', note: 'for a reaction in which two substances combine, and the rate depends on both amounts, finding the amount left after a given time can need partial fractions.' },
      { subject: 'Engineering', note: 'the response of an electrical circuit or a control system is often split into simple pieces with partial fractions.' },
    ],
    gcse: [
      { id: 'algebraic-fractions', why: 'combining fractions over a common denominator is the reverse of splitting them.' },
    ],
    puzzle: {
      q: `Write {m:frac(1, n(n + 2))} as a difference of two fractions. Use this to find the sum of the first {m:N} terms of {m:frac(1, 1*3) + frac(1, 2*4) + frac(1, 3*5) + frac(1, 4*6)}, continued in the same pattern, and say what happens to the sum as {m:N} gets very large.`,
      hint: `Look for {m:frac(1, n(n + 2)) = frac(1, 2)(frac(1, n) - frac(1, n + 2))}. Write out the first few terms and see which ones cancel.`,
      a: `The split is {m:frac(1, n(n + 2)) = frac(1, 2)(frac(1, n) - frac(1, n + 2))}, which you can check by putting the right-hand side over a common denominator.</p><p>Add the terms for {m:n = 1} to {m:N}. Each {m:frac(1, n + 2)} cancels the {m:frac(1, n)} two terms later, so only {m:1}, {m:frac(1, 2)}, {m:-frac(1, N + 1)} and {m:-frac(1, N + 2)} survive inside the brackets. The sum is {m:frac(1, 2)(1 + frac(1, 2) - frac(1, N + 1) - frac(1, N + 2))}.</p><p>As {m:N} gets very large, the last two fractions get close to 0 and the sum gets close to {m:frac(1, 2) * frac(3, 2) = frac(3, 4)}.`,
    },
  },

  'differential-equations': {
    deeper: `<p>A first-order equation with one starting condition has a solution through that starting point, but is it the only one? Usually yes, and a theorem at university says when. It can fail: {m:frac(dy, dx) = 2 sqrt(y)} with {m:y = 0} at {m:x = 0} has the solution {m:y = 0} and also the solution {m:y = x^2} for {m:x >= 0}. Check the second: its gradient is {m:2x}, and {m:2 sqrt(y) = 2x} for {m:x >= 0}.</p>
<p>Most differential equations cannot be solved with a formula at all. Numerical methods follow the gradient step by step instead, and computers use them for weather and flight simulations.</p>
<p>Solutions can also stop existing. The model {m:frac(dy, dx) = ky} gives steady exponential growth, but a model where the growth rate itself gets bigger as {m:y} grows, such as the one in the puzzle, can reach infinity at a finite value of {m:x}. The model of limited growth, {m:frac(dy, dx) = ky(1 - frac(y, M))}, does the opposite: for a start between 0 and {m:M}, the curve flattens out near {m:M}.</p>`,
    further: [
      { name: 'First-order linear equations', why: 'an equation such as dy/dx + 2y = x cannot be separated, and is solved with an integrating factor.' },
      { name: 'Second-order equations', why: 'equations with a second derivative describe springs and circuits, and have solutions made from sines, cosines and exponentials.' },
    ],
    university: [
      { name: 'Differential equations', why: 'existence and uniqueness theorems say when a starting condition gives exactly one solution, and later courses study equations that cannot be solved exactly.' },
      { name: 'Dynamical systems', why: 'the long-term behaviour of a model is studied directly from the equation, without solving it.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'radioactive decay follows {m:frac(dN, dt) = -lambda N}, and a cooling object follows a similar equation, as a good model for small temperature differences.' },
      { subject: 'Biology', note: 'population models that grow and then level off, such as the limited-growth equation above, are first-order differential equations.' },
      { subject: 'Economics', note: 'money earning interest that is added continuously grows according to {m:frac(dA, dt) = rA}.' },
    ],
    puzzle: {
      q: `A model says {m:frac(dy, dx) = y^2}, with {m:y = 1} when {m:x = 0}. Solve it for {m:y}. Then say what happens to {m:y} as {m:x} gets closer to 1 from below. How is this different from {m:frac(dy, dx) = y}?`,
      hint: `Separate the variables: {m:int() frac(1, y^2) dy = int() 1 dx}. Use the starting condition to find the constant.`,
      a: `Separating gives {m:-frac(1, y) = x + c}. When {m:x = 0}, {m:y = 1}, so {m:c = -1}, and {m:-frac(1, y) = x - 1}. Therefore {m:y = frac(1, 1 - x)}.</p><p>As {m:x} gets closer to 1 from below, {m:1 - x} gets close to 0 and {m:y} grows without limit. The solution is only valid for {m:x < 1}.</p><p>For {m:frac(dy, dx) = y} with the same start, {m:y = e^x}, which is finite for every {m:x}. In {m:frac(dy, dx) = y^2} the growth rate itself grows faster as {m:y} gets bigger, which is what makes the solution run away.`,
    },
  },

  'roots-change-of-sign': {
    deeper: `<p>The change-of-sign test rests on the idea that a continuous curve has no gaps, so it cannot get from below the axis to above it without crossing. This is the intermediate value theorem. It depends on the number line having no gaps. Among the rational numbers alone it fails: {m:f(x) = x^2 - 2} has {m:f(1) = -1} and {m:f(2) = 2}, but its only roots, {m:sqrt(2)} and {m:-sqrt(2)}, are not rational, so among the rational numbers there is no root between 1 and 2.</p>
<p>The halving method is slow but sure. Each step halves the interval, so ten steps shrink it to about a thousandth of its original width, because {m:2^10 = 1024}. Computers use the same idea in binary search, which finds an item in a sorted list by halving the list each time.</p>
<p>The test can mislead. A change of sign does not always mean a root, as the graph of {m:frac(1, x)} between -1 and 1 shows, and a root does not always give a change of sign, as the graph of {m:x^2} at 0 shows. Both are met in the lessons.</p>`,
    further: [
      { name: 'Linear interpolation', why: 'on some specifications, the new estimate is placed according to the sizes of the two function values, closer to the one nearer zero, not at the midpoint.' },
    ],
    university: [
      { name: 'Real analysis', why: 'the intermediate value theorem is proved from the definition of the real numbers, and the proof is where the idea of no gaps becomes exact.' },
      { name: 'Numerical analysis', why: 'how many correct digits each step of a method gains, and why a method can be fast but fail.' },
    ],
    subjects: [
      { subject: 'Computer science', note: 'binary search on a sorted list uses the same halving idea as the halving method for a root.' },
      { subject: 'Physics', note: 'an equation such as {m:x = cos x}, which has no formula for its solution, can be solved by a sign change and halving; its solution is about 0.739 (in radians).' },
    ],
    gcse: [
      { id: 'iteration', why: 'showing that a solution lies in an interval, by testing both ends, is the same test.' },
    ],
    puzzle: {
      q: `Start the halving method for {m:f(x) = x^2 - 2} on the interval from 1 to 2. Do three halvings and say which interval the root lies in. How many halvings are needed before the interval is narrower than 0.001?`,
      hint: `Test the midpoint each time and keep the half where the sign changes. The width after {m:n} halvings is {m:frac(1, 2^n)}.`,
      a: `{m:f(1) = -1} and {m:f(2) = 2}. The midpoint 1.5 gives {m:f(1.5) = 0.25}, which is positive, so the root is in 1 to 1.5. The midpoint 1.25 gives {m:f(1.25) = -0.4375}, negative, so the root is in 1.25 to 1.5. The midpoint 1.375 gives {m:f(1.375) = -0.109375}, negative, so the root is in 1.375 to 1.5.</p><p>After {m:n} halvings the width is {m:frac(1, 2^n)}. For {m:n = 9} it is {m:frac(1, 512)}, about 0.00195, which is too wide. For {m:n = 10} it is {m:frac(1, 1024)}, about 0.00098, which is narrower than 0.001. So 10 halvings are needed.`,
    },
  },

  iteration: {
    deeper: `<p>Newton&ndash;Raphson, applied to {m:f(x) = x^2 - k}, gives the rule {m:x_(n+1) = frac(1, 2)(x_n + frac(k, x_n))}: the new estimate is the average of {m:x_n} and {m:frac(k, x_n)}. If {m:x_n} is too small, {m:frac(k, x_n)} is too big, and the average sits between them. For {m:k = 2} and a start of 1, the first estimates are 1.5, then about 1.4167, then 1.41422, then 1.4142136 (each rounded). Near a root where the method works well, the number of correct digits roughly doubles with each step once the estimate is close.</p>
<p>A rule can fail to settle at all. The rule {m:x_(n+1) = r x_n(1 - x_n)}, started between 0 and 1, is a simple model of a population. For {m:r = 2} it settles to one value (from most starting values). For {m:r = 3.2} it ends up swinging between two values, about 0.513 and 0.799 (from most starting values). For some larger values of {m:r} it never repeats. This is the beginning of the study of chaos.</p>
<p>Calculators and computers need a way to find answers such as square roots, and a method of this kind is a natural choice. The rule above is often called the Babylonian method, and also Heron&rsquo;s method, after the Greek writer who described it. Clay tablets show that Babylonian scribes found square roots very accurately more than 3,500 years ago, though how they did it is debated.</p>`,
    further: [
      { name: 'Taylor series', why: 'the tangent line that Newton-Raphson uses is the first step of an approximation by a series of powers.' },
      { name: 'Numerical methods', why: 'further methods include numerical solution of differential equations and other rules for integrals and roots.' },
    ],
    university: [
      { name: 'Numerical analysis', why: 'the speed of a method is measured by how fast the error shrinks, and a condition on the gradient of the rule says when a fixed-point iteration settles if it starts close enough.' },
      { name: 'Dynamical systems', why: 'repeating a rule many times, and what happens in the long run, including chaos, is a whole subject.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'finding where a planet is on its orbit uses Kepler&rsquo;s equation, {m:M = E - e sin E}, which has no formula for {m:E} and is solved by iteration.' },
      { subject: 'Biology', note: 'population models that use the same rule year after year, such as the one above, can settle, swing or look random.' },
    ],
    gcse: [
      { id: 'iteration', why: 'repeating a rule to home in on a solution is the starting point.' },
    ],
    puzzle: {
      q: `Use Newton&ndash;Raphson on {m:f(x) = x^2 - 10} to show that {m:x_(n+1) = frac(1, 2)(x_n + frac(10, x_n))}. Starting with {m:x_0 = 3}, find {m:x_1} and {m:x_2} as exact fractions, and work out how close {m:x_2^2} is to 10.`,
      hint: `Newton&ndash;Raphson gives {m:x_(n+1) = x_n - frac(f(x_n), f'(x_n))}, with {m:f'(x) = 2x}. For the closeness, find {m:x_2^2 - 10} as a fraction.`,
      a: `With {m:f'(x) = 2x}, {m:x_(n+1) = x_n - frac(x_n^2 - 10, 2 x_n) = frac(x_n^2 + 10, 2 x_n) = frac(1, 2)(x_n + frac(10, x_n))}.</p><p>With {m:x_0 = 3}, {m:x_1 = frac(1, 2)(3 + frac(10, 3)) = frac(19, 6)}. Then {m:x_2 = frac(1, 2)(frac(19, 6) + frac(60, 19)) = frac(721, 228)}.</p><p>Squaring the numerator and the denominator of {m:frac(721, 228)} gives 519841 and 51984, and {m:10 * 51984 = 519840}. So {m:x_2^2 = 10 + frac(1, 51984)}. After only two steps, the square is within about 0.00002 of 10.`,
    },
  },

  'trapezium-rule': {
    deeper: `<p>The trapezium rule gives the exact area when the curve is a straight line, and an error that depends on the curvature otherwise. When the curve bends upwards the straight tops lie above it and the rule is too big; when it bends downwards the rule is too small. For a smooth curve, halving the width of each strip makes the error about four times smaller.</p>
<p>Surprisingly, for a smooth curve that repeats, integrated over a whole period, the rule can be far more accurate than this. Take {m:int(0, 2 pi) cos^2 x dx}, whose exact value is {m:pi}. The rule with 3 strips, or with 4, gives exactly {m:pi}. The reason is that the errors cancel when the strips are spread evenly round a full cycle.</p>
<p>The rule fits a straight line to each strip. Simpson&rsquo;s rule fits a parabola, which follows the curve more closely, and it needs the number of strips to be even.</p>`,
    further: [
      { name: 'Simpson&rsquo;s rule', why: 'fits small parabolas, and is exact for a cubic curve.' },
    ],
    university: [
      { name: 'Numerical analysis', why: 'the way the error shrinks as the strips narrow, and methods that combine estimates to cancel the main part of the error.' },
    ],
    subjects: [
      { subject: 'Physics', note: 'from a table of measured speeds, the distance travelled is the area under the speed-time graph, estimated with trapezia.' },
      { subject: 'Geography', note: 'the area of a river&rsquo;s cross-section can be estimated from depths measured at equal spacing across the river.' },
      { subject: 'Computer science', note: 'software that finds an area under a curve with no formula often uses a rule of this kind, with many narrow strips.' },
    ],
    gcse: [
      { id: 'area-perimeter', why: 'the area of one trapezium is where the rule starts.' },
    ],
    puzzle: {
      q: `Use the trapezium rule with 4 strips to estimate {m:int(0, 2 pi) cos^2 x dx}, and compare it with the exact value {m:pi}. Then try 2 strips. What do you find?`,
      hint: `With 4 strips the width is {m:frac(pi, 2)}, and the values of {m:cos^2 x} are needed at {m:x = 0}, {m:frac(pi, 2)}, {m:pi}, {m:frac(3, 2) pi} and {m:2 pi}.`,
      a: `With 4 strips, {m:h = frac(pi, 2)}. The values of {m:cos^2 x} are 1, 0, 1, 0, 1. The rule gives {m:frac(pi, 4) * (1 + 1 + 2*1)}, which is {m:pi}, exactly right. (The two end values are 1 and 1, and the middle values 0, 1 and 0 add to 1.)</p><p>With 2 strips, {m:h = pi} and the values are 1, 1, 1, so the estimate is {m:frac(1, 2) * pi * (1 + 1 + 2*1) = 2 pi}, twice the true value. Too few strips cannot see the shape.</p><p>Why 4 strips work: {m:cos^2 x = frac(1, 2)(1 + cos 2x)}, and the rule gives the constant part exactly. With 3 strips or with 4, the values of {m:cos 2x} at the evenly spaced points add up to zero, so the wave part contributes nothing, as the exact integral of the wave over its whole cycle does.`,
    },
  },

  'vectors-3d': {
    deeper: `<p>Adding a third component changes little in the rules. Vectors add, scale and have a length found by Pythagoras twice, as {m:abs(vec(OP)) = sqrt(x^2 + y^2 + z^2)}. The same rules hold with four or more components, which cannot be drawn but can be calculated. A unit square has a diagonal of length {m:sqrt(2)}, a unit cube has a diagonal of length {m:sqrt(3)}, and in four dimensions the matching diagonal has length {m:sqrt(4) = 2}.</p>
<p>Something new happens in three dimensions. Two lines in a plane either meet or are parallel, but two lines in space can be neither. Such lines are called skew. For example, the line through {m:(0, 0, 0)} and {m:(1, 0, 0)} and the line through {m:(0, 0, 1)} and {m:(0, 1, 1)} never meet, because their {m:z}-values are always different, and they are not parallel, because their directions differ.</p>
<p>Three-dimensional space also has a handedness: a left glove does not fit a right hand. The vector product, met in Further Maths, follows a right-hand rule to decide which of two opposite directions it points in.</p>`,
    further: [
      { name: 'Scalar product', why: 'gives the angle between two vectors in space.' },
      { name: 'Vector product', why: 'gives a vector at right angles to two others, and the area of a parallelogram.' },
      { name: 'Lines and planes', why: 'vector equations describe lines and flat surfaces in space, and where they meet.' },
    ],
    university: [
      { name: 'Linear algebra', why: 'vectors with any number of components, and the matrices that act on them.' },
      { name: 'Geometry', why: 'the shapes of curved surfaces, and what straight and angle mean on them.' },
    ],
    subjects: [
      { subject: 'Computer graphics', note: 'every point in a 3D game or film is stored as three numbers, and movements are vector additions.' },
      { subject: 'Chemistry', note: 'the four hydrogen atoms of methane sit like four alternate corners of a cube, with the carbon atom at the centre, and the angle between two bonds is about 109.5 degrees.' },
      { subject: 'Physics', note: 'forces and velocities in space are added as three-component vectors.' },
    ],
    gcse: [
      { id: 'vectors', why: 'column vectors and vector journeys are the same ideas in two dimensions.' },
    ],
    puzzle: {
      q: `A cube has corners at {m:(0, 0, 0)} and {m:(1, 1, 1)} and the six others. One diagonal runs from {m:O(0, 0, 0)} to {m:(1, 1, 1)}, and another from {m:A(1, 0, 0)} to {m:(0, 1, 1)}. Show that they cross at the centre {m:C} of the cube, and find the acute angle between them.`,
      hint: `Find the midpoint of each diagonal. For the angle, look at the triangle {m:OCA}: find its three side lengths, then use the cosine rule for the angle at {m:C}.`,
      a: `The midpoint of the first diagonal is {m:(frac(1, 2), frac(1, 2), frac(1, 2))}, and so is the midpoint of the second. So the diagonals cross at {m:C(frac(1, 2), frac(1, 2), frac(1, 2))}.</p><p>In triangle {m:OCA}, {m:OC = sqrt(frac(1, 4) + frac(1, 4) + frac(1, 4)) = frac(sqrt(3), 2)}. By the same working {m:CA = frac(sqrt(3), 2)}, and {m:OA = 1}.</p><p>Let {m:theta} be the angle at {m:C}. The cosine rule gives {m:cos theta = frac(frac(3, 4) + frac(3, 4) - 1, 2 * frac(3, 4)) = frac(1, 3)}, so {m:theta} is about 70.5 degrees. This is the acute angle between the diagonals; the other angle between the lines is 109.5 degrees, the same as the bond angle in methane.`,
    },
  },
};
