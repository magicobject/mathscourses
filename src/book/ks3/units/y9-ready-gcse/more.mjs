// "I want to know more" panel for Ready for GCSE? (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A check like this one is most useful when you try to answer before you look at any help. Studies of learning suggest that trying to recall something, even if you get it wrong, helps you remember it better than reading about it again. A wrong answer is a useful result, because it shows exactly what to practise.</p>
<p>It also helps to come back to a topic after a gap of some days rather than doing it all in one sitting. A few short sessions on different days tend to work better than one long one. The GCSE course uses these ideas too: its questions come with hints, and it expects you to have a go first.</p>`,
  subjects: [
    { subject: 'Science', note: 'GCSE physics, chemistry and biology use ratio, percentages, standard form and rearranging formulae. A secure grasp of Years 7 to 9 makes the science easier.' },
    { subject: 'Geography', note: 'Geography uses graphs, percentages and comparing data, including the mean and the range, to describe places and how they change.' },
    { subject: 'Computing', note: 'Computer science uses powers of 2, algebra and logical reasoning, so the skills in this course carry over.' },
  ],
  puzzle: {
    q: 'A right-angled triangle has sides of 5 cm, 12 cm and 13 cm. Show that the number for its area, in square centimetres, is the same as the number for its perimeter, in centimetres. Then find another right-angled triangle with whole-number sides where the two numbers are also equal.',
    hint: 'Think of other right-angled triangles with whole-number sides that you know. Work out the area and perimeter of each, and see which one works.',
    a: 'The perimeter is {nb:5 + 12 + 13 = 30}. The two shorter sides are at right angles, so the area is {nb:5 &times; 12 &divide; 2 = 30}. The two numbers are equal. The triangle with sides of 6 cm, 8 cm and 10 cm also works: its perimeter is {nb:6 + 8 + 10 = 24} and its area is {nb:6 &times; 8 &divide; 2 = 24}. The 3, 4, 5 triangle does not work, because its perimeter is 12 and its area is 6. It turns out that these are the only two right-angled triangles with whole-number sides that work, but showing that needs algebra beyond this course.',
  },
};
