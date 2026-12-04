// "I want to know more" panel for Number puzzles to ten million (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many questions it takes to find a secret number. Each yes or no question can cut the choices in half. With 20 questions, you can find any whole number from 1 to a million.</p>`,
  ks3: [
    { id: 'y7-rounding-estimating', why: `you will round to decimal places and significant figures, and use estimates to check big calculations.` },
  ],
  everyday: [
    { where: `Computers`, note: `A computer can find things in a long sorted list by cutting the list in half again and again, a bit like the game below.` },
  ],
  puzzle: {
    q: `<p>Pip thinks of a whole number from 1 to 1,000. You may only ask questions with the answer yes or no, such as &ldquo;Is it bigger than 500?&rdquo; What is the smallest number of questions that will always find the number, however clever Pip is?</p>`,
    hint: `<p>Make every question cut the numbers left in half, as well as you can. Keep halving 1,000 until only one number is left, and count the halvings.</p>`,
    a: `<p>The answer is 10. Halving 1,000 gives 500, 250, 125, and then (counting the larger half each time) 63, 32, 16, 8, 4, 2 and 1. That is 10 halvings. Nine questions can only tell 512 numbers apart, and that is fewer than 1,000, so 10 questions are needed.</p>`,
  },
};
