// The logic puzzle's page (scripts/build-games.mjs reads this file; the script is public/js/logic-puzzle.mjs).
export default {
  id: 'logic-puzzle',
  order: 8,
  title: "Logic puzzle",
  pageTitle: "Logic Puzzle: Who Has What? | Maths Courses",
  summary: "Use the clues to work out who has which pet, drink and snack. Three levels, a new puzzle every time.",
  description: "A free logic puzzle for the classroom: use the clues to work out who has which pet, drink and snack. Every puzzle has exactly one answer. Check, hints and a printable sheet.",
  lead: "A few friends each have a pet, a drink and a snack. Use the clues to work out who has what. A new puzzle every time, at three levels.",
  howTo: "Choose an item from each list. Use Check to see if you are right so far, and Hint if you are stuck.",
  teacher: `<h3>The maths</h3>
        <p>This is deductive reasoning: each clue rules some possibilities in or out, and the answer comes from combining clues. Every puzzle has exactly one answer, and no clue is wasted: the program adds clues until one answer is left, then takes away any it does not need.</p>
        <h3>Levels</h3>
        <p>Easy has three friends with a pet and a drink each, medium four friends with a pet and a drink, and hard four friends with a pet, a drink and a snack.</p>
        <h3>Talk about it</h3>
        <p>Which clue did you start with, and why? Is a clue that says someone does not have something useful? How can you be sure no one else could fit?</p>`,
};
