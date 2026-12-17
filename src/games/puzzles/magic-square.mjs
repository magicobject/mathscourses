// The magic square puzzle's page (scripts/build-games.mjs reads this file; the script is public/js/magic-square.mjs).
export default {
  id: 'magic-square',
  order: 1,
  title: 'Magic square puzzle',
  pageTitle: 'Magic Square Puzzle: Make Every Line Add Up | Maths Courses',
  summary: 'Fill in a 3 by 3 square so every row, column and diagonal adds up to the same total. Three levels, a new puzzle every time.',
  description: 'A free magic square puzzle for the classroom: fill in the missing numbers so every row, column and diagonal has the same total. Check, hints and a printable sheet.',
  lead: 'Fill in the empty cells so that every row, column and diagonal adds up to the same total. A new square every time, at three levels.',
  howTo: 'Type a number in each empty cell. Use Check to see if you are right so far, and Hint if you are stuck.',
  teacher: `<h3>The maths</h3>
        <p>A magic square makes pupils add and subtract in a reason-it-out way. The total of a 3 by 3 magic square is three times the middle number, and the middle number is the average of the numbers in any opposite pair, so one pair and a given total unlock the rest.</p>
        <h3>Levels</h3>
        <p>Easy gives five numbers, small ones, and says the total. Medium gives four numbers and keeps the total hidden. Hard gives three numbers and larger ones. Every puzzle has exactly one solution.</p>
        <h3>Talk about it</h3>
        <p>How does the middle number connect to the total? Which cells would you work out first, and why? If you add 10 to every number, is it still magic?</p>`,
};
