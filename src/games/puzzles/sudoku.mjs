// The sudoku puzzle's page (scripts/build-games.mjs reads this file; the script is public/js/sudoku.mjs).
export default {
  id: 'sudoku',
  order: 6,
  title: "Sudoku puzzle",
  pageTitle: "Sudoku Puzzle: 4 by 4, 6 by 6 and 9 by 9 | Maths Courses",
  summary: "The classic number-placement puzzle at three sizes: 4 by 4, 6 by 6 and 9 by 9. A new puzzle every time.",
  description: "A free sudoku for the classroom at three sizes (4 by 4, 6 by 6 and 9 by 9), each with exactly one solution. Check, hints and a printable sheet.",
  lead: "Fill the grid so every row, column and box has each digit once. Three sizes, a new puzzle every time.",
  howTo: "Type a digit in each empty square. Use Check to see if you are right so far, and Hint if you are stuck.",
  teacher: `<h3>The maths</h3>
        <p>Sudoku is logical reasoning with no arithmetic: pupils eliminate possibilities until only one is left. Every puzzle has exactly one solution, which the program checks by counting the ways to finish it before it shows the puzzle.</p>
        <h3>Levels</h3>
        <p>Easy is a 4 by 4 grid with 2 by 2 boxes, medium a 6 by 6 grid with 3 by 2 boxes, hard the standard 9 by 9 grid.</p>
        <h3>Talk about it</h3>
        <p>Which square did you fill first, and how did you know it could only be that digit? Is there a square that has only one possible digit? How could you prove there are no two ways to finish it?</p>`,
};
