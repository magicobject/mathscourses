// The cross-number puzzle's page (scripts/build-games.mjs reads this file; the script is public/js/cross-number.mjs).
export default {
  id: 'cross-number',
  order: 3,
  title: 'Cross-number puzzle',
  pageTitle: 'Cross-number Puzzle: A Crossword Made of Sums | Maths Courses',
  summary: 'A crossword where every answer is a number and every clue is a sum. Three levels, a new grid every time.',
  description: 'A free cross-number puzzle for the classroom: a crossword where every clue is a calculation and every answer is a number. Check, hints and a printable sheet.',
  lead: 'A crossword where every answer is a number. Work out each clue, then write the digits in the grid so across and down answers fit together.',
  howTo: 'Click a square and type a digit. Use the arrow keys to move about. Use Check to see if you are right so far, and Hint if you are stuck.',
  teacher: `<h3>The maths</h3>
        <p>Each clue is a calculation with exactly one answer, so a grid can be finished from the clues alone, and the crossing squares check the answers against each other. If two answers disagree at a crossing, one of the calculations is wrong, which is a built-in way to check work.</p>
        <h3>Levels</h3>
        <p>Easy has a 5 by 5 grid with sums, differences, products, doubles and halves. Medium has a 6 by 6 grid and adds squares, cubes, division, percentages and primes. Hard has a 7 by 7 grid and adds two-step calculations, triangular numbers, highest common factors and lowest common multiples. Clues that suit only certain numbers (such as squares and primes) appear whenever an answer is one.</p>
        <h3>Talk about it</h3>
        <p>Which clue did you do first, and why? How do the crossing digits help you spot a mistake? How would you check &ldquo;the prime number between 60 and 65&rdquo; without a list of primes?</p>`,
};
