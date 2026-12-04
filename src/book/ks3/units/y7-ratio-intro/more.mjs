// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>A {term:ratio|ratio} compares two amounts, and only the relationship matters. A ratio of {nb:2 : 3} is the same as {nb:4 : 6} and {nb:10 : 15}. They are different amounts, but the same mix.</p>
<p>Ratio and fraction are not the same, though they are close. A ratio of {nb:1 : 3} of cordial to water means 1 part cordial and 3 parts water. That makes 4 parts in all, so the cordial is {frac:1/4} of the drink, not {frac:1/3}.</p>
<p>Paper sizes use ratio in a clever way. Fold an A4 sheet in half and you get an A5 sheet. The long side is about 1.41 times the short side on every size from A0 to A5, so each sheet is the same shape as the one before.</p>`,
  next: {
    'y7-scale': 'a map scale is a ratio between the drawing and the real thing.',
    'y8-ratio-proportion': 'it solves harder ratio problems and connects ratio to proportion.',
  },
  gcse: [
    { id: 'ratio', why: 'GCSE uses ratio in algebra and in problems with several steps.' },
  ],
  subjects: [
    { subject: 'Music', note: 'A note one octave higher has a frequency twice as big, so the ratio of the two frequencies is 2 : 1.' },
    { subject: 'Chemistry', note: 'Water, H<sub>2</sub>O, has 2 atoms of hydrogen for every 1 atom of oxygen, a ratio of 2 : 1.' },
    { subject: 'Cooking', note: 'Doubling a recipe keeps the ratios the same, so the dish tastes the same.' },
  ],
  puzzle: {
    q: `<p>Cup A has cordial and water in the ratio {nb:1 : 3}. Cup B has cordial and water in the ratio {nb:2 : 5}. Which cup tastes stronger? Find a way to decide without tasting.</p>`,
    hint: 'Change both ratios so that the amount of water is the same. Then compare the cordial.',
    a: `Rewrite both with the same amount of water. 3 and 5 both go into 15. Cup A: {nb:1 : 3 = 5 : 15}. Cup B: {nb:2 : 5 = 6 : 15}. Cup B has 6 parts cordial for 15 parts water, and cup A has 5. So cup B tastes stronger. Check with fractions: cup A is {frac:1/4} cordial and cup B is {frac:2/7} cordial, and {frac:2/7} is bigger (about 0.29, against 0.25).`,
  },
};
