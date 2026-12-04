// "I want to know more" panel for Equations with unknowns on both sides (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Not every equation has exactly one solution. Look at {nb:x + 3 = x + 5}. Take x from both sides and you get {nb:3 = 5}, which is false. No number can make it true, so there is no solution.</p>
<p>Now look at {nb:2(x + 1) = 2x + 2}. Expand the bracket and both sides are the same, {nb:2x + 2}. Every number makes it true, so there are endless solutions. This kind of equation is called an identity.</p>
<p>So when the letters cancel, look at what is left. If it is false, there is no solution. If it is true, every number works.</p>`,
  next: {
    'y8-angle-reasoning': 'angle facts, such as angles on a straight line, give equations with a letter on one or both sides.',
    'y8-forming-equations': 'a word problem can be turned into an equation of this kind, and then solved.',
    'y8-formulae-subject': 'changing the subject of a formula uses the same balance method, with letters in place of numbers.',
    'y8-inequalities': 'an {term:inequality} is solved with the same balance steps, with a sign such as &lt; in place of the equals sign.',
    'y9-complex-equations': 'harder equations with fractions and brackets use these steps again and again.',
    'y9-simultaneous': 'two equations that share two unknowns are solved together, and each step uses the balance method.',
  },
  gcse: [
    { id: 'solving-equations', why: 'brackets, letters on both sides and fractions together, then building an equation from a problem.' },
  ],
  subjects: [
    { subject: 'Business studies', note: 'The point where the cost of making something equals the money from selling it is called break-even. Finding it means solving an equation with the unknown on both sides.' },
    { subject: 'Science', note: 'Two cars set off at different times and speeds. Write each distance as an expression and set them equal, and you find when one car catches the other.' },
    { subject: 'Everyday life', note: 'Comparing two mobile phone deals, each with a fixed charge and a price per minute, is an equation with a letter on both sides.' },
  ],
  puzzle: {
    q: 'In the equation {nb:ax + 7 = 3x + 15}, a stands for a number that can be positive, zero or negative, but has no decimal part. Try a = 4, then a = 5, then a = 6. For which values of a is the solution x a whole number (positive or negative)? Is there a value of a that gives no solution?',
    hint: 'Collect the x terms on one side, then take 7 from both sides. You get a number multiplied by x equal to another number. What do you divide by?',
    a: 'Collecting the letters and the numbers gives {nb:(a &minus; 3)x = 8}, so {nb:x = 8 &divide; (a &minus; 3)}. For a = 4 this gives x = 8, for a = 5 it gives x = 4, and for a = 6 it gives {frac:8/3}, which is not whole. The solution is whole when {nb:a &minus; 3} divides exactly into 8. So {nb:a &minus; 3} can be 1, 2, 4 or 8, giving a = 4, 5, 7 or 11, or it can be negative: {nb:&minus;1}, {nb:&minus;2}, {nb:&minus;4} or {nb:&minus;8}, giving a = 2, 1, {nb:&minus;1} or {nb:&minus;5}. That makes 8 values. When a = 3 the x terms cancel and the equation says {nb:7 = 15}, which is false, so there is no solution.',
  },
};
