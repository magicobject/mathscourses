// The number pyramid puzzle's page (scripts/build-games.mjs reads this file; the script is public/js/number-pyramid.mjs).
export default {
  id: 'number-pyramid',
  order: 2,
  title: 'Number pyramid puzzle',
  pageTitle: 'Number Pyramid Puzzle: Add the Bricks | Maths Courses',
  summary: 'Each brick is the sum of the two below it. Work out the missing bricks. Three levels, a new pyramid every time.',
  description: 'A free number pyramid puzzle for the classroom: each brick is the sum of the two bricks under it, so work out the missing numbers. Check, hints and a printable sheet.',
  lead: 'Each brick is the sum of the two bricks directly under it. Fill in the empty bricks. A new pyramid every time, at three levels.',
  howTo: 'Type a number in each empty brick. Use Check to see if you are right so far, and Hint if you are stuck.',
  teacher: `<h3>The maths</h3>
        <p>Pupils practise addition and subtraction by working backwards: if a brick is 12 and one brick under it is 5, the other is 7. At the harder levels they have to decide which brick to find first, which is planning, not just arithmetic. Every pyramid has exactly one solution, and just enough bricks are given to make that so.</p>
        <h3>Levels</h3>
        <p>Easy has three rows and small numbers, medium four rows, hard five rows and larger numbers.</p>
        <h3>Talk about it</h3>
        <p>Where do you start, and why? Is there a brick you could not work out yet? What happens to the top brick if you add 1 to the left-hand brick of the bottom row? (It goes up by one, by four, by ten? Predict, then try. The bottom bricks count a different number of times: 1, 3, 3, 1 in a four-row pyramid.)</p>`,
};
