// The code cracker puzzle's page (scripts/build-games.mjs reads this file; the script is public/js/code-cracker.mjs).
export default {
  id: 'code-cracker',
  order: 5,
  title: "Code cracker puzzle",
  pageTitle: "Code Cracker Puzzle: Deduce the Secret Code | Maths Courses",
  summary: "Work out a secret code from marked guesses. Three levels, a new code every time.",
  description: "A free code cracker puzzle for the classroom: use marked guesses to work out a secret code of different digits by logical deduction. Check, hints and a printable sheet.",
  lead: "A secret code, and some guesses that have been marked. Use the clues to work out the code. A new code every time, at three levels.",
  howTo: "Type the digits of the code you have worked out. Use Check to see if you are right so far, and Hint if you are stuck.",
  teacher: `<h3>The maths</h3>
        <p>This is logical deduction, not guessing. A clue such as &ldquo;none of these digits is in the code&rdquo; crosses out digits for good, and a clue that says one digit is in the right place lets pupils test each possibility in turn. Every code has exactly one answer: the program keeps adding clues until only one code fits them all.</p>
        <h3>Levels</h3>
        <p>Easy has a three-digit code, medium four digits, hard five digits. Every digit in a code is different.</p>
        <h3>Talk about it</h3>
        <p>Which clue did you use first? What did it rule out? How can you be sure there is not a second code that fits every clue?</p>`,
};
