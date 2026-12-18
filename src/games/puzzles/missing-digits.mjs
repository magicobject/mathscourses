// The missing digits puzzle's page (scripts/build-games.mjs reads this file; the script is public/js/missing-digits.mjs).
export default {
  id: 'missing-digits',
  order: 4,
  title: "Missing digits puzzle",
  pageTitle: "Missing Digits Puzzle: Rubbed-Out Additions | Maths Courses",
  summary: "Some digits have been rubbed out of three column additions. Work out what they were. Three levels, new sums every time.",
  description: "A free missing digits puzzle for the classroom: column additions with some digits rubbed out, each with exactly one answer. Check, hints and a printable sheet.",
  lead: "Three column additions, each with some digits rubbed out. Work out the missing digits. New sums every time, at three levels.",
  howTo: "Type a digit in each empty box. Use Check to see if you are right so far, and Hint if you are stuck.",
  teacher: `<h3>The maths</h3>
        <p>Pupils practise column addition and place value by working backwards: the units column must add up to a number ending in the digit shown, and any carry has to be accounted for in the next column. Every addition has exactly one answer, which the program checks by trying every number that fits.</p>
        <h3>Levels</h3>
        <p>Easy adds a three-digit and a two-digit number with three digits missing, medium adds two three-digit numbers with four missing, and hard adds two four-digit numbers with six missing.</p>
        <h3>Talk about it</h3>
        <p>Which column did you start with, and why? How do you know when there is a carry? Could the missing digit in the answer be anything else?</p>`,
};
