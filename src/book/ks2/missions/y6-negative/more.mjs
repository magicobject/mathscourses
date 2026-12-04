// "I want to know more" panel for Negative number calculations (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how cold it can get. The lowest air temperature ever recorded on Earth was about -89 degrees Celsius, in Antarctica. That is far colder than the inside of a freezer.</p>`,
  next: {
    'y6-coordinates': `negative numbers go along both axes of a grid.`,
  },
  ks3: [
    { id: 'y7-negatives-calc', why: `you will add, subtract, multiply and divide with negative numbers.` },
  ],
  everyday: [
    { where: `Weather forecasts`, note: `In winter the forecast often shows temperatures below zero.` },
    { where: `Lifts`, note: `Many tall buildings have floors below the ground, marked with a minus sign, like -1 for the first basement.` },
  ],
  puzzle: {
    q: `<p>Add up all the whole numbers from -5 to 8, including -5 and 8. You do not have to add them in order. Is there a clever way to do it?</p>`,
    hint: `<p>Look for pairs of numbers that cancel each other out. Which numbers have no partner?</p>`,
    a: `<p>Every number from -5 to 5 has a partner that cancels it: -5 and 5 make 0, -4 and 4 make 0, and so on. That leaves 6, 7 and 8, which make 21. So the total is 21.</p>`,
  },
};
