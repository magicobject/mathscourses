// "I want to know more" panel for Trigonometry: finding angles (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>On a calculator, the key marked {nb:sin&#8315;&sup1;} gives the angle that has a certain sine. It does not mean 1 divided by sine. If you try {nb:sin&#8315;&sup1;} of 1.2, the calculator shows an error. That is correct: the opposite side is never longer than the hypotenuse, so a sine of more than 1 cannot happen in a right-angled triangle.</p>
<p>The two acute angles of a right-angled triangle add up to 90&deg;, so once you have found one of them, subtract it from 90&deg; to get the other. It is a quick way to check an answer, because you can also find the second angle with a different ratio and see whether the two add to 90&deg;.</p>`,
  next: {
    'y9-ready-gcse': 'a chance to bring together the methods from this year, trigonometry included, before GCSE.',
  },
  gcse: [
    { id: 'trigonometry', why: 'finding angles and sides in more complicated triangles.' },
    { id: 'bearings', why: 'bearings are angles measured clockwise from north, and trigonometry can find the distances and angles in them.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'The steepness of a hill can be given as an angle, found from the height climbed and the horizontal distance covered. Walkers and cyclists use it to compare routes.' },
    { subject: 'Aviation', note: 'Aircraft usually approach a runway on a path about 3&deg; below the horizontal. The heights the aircraft should be at, at each distance from the runway, come from the trigonometry of that angle.' },
    { subject: 'Design and technology', note: 'The pitch of a roof is the angle its slope makes with the horizontal. A builder can find it from the rise and the horizontal distance with the inverse tangent.' },
  ],
  puzzle: {
    q: 'Road signs show a hill\'s steepness as a percentage. In this puzzle, a 10% gradient means the road rises 10 metres for every 100 metres travelled horizontally. (Some people measure the 100 metres along the road instead, which makes little difference for gentle hills.) What angle does a road with a 10% gradient make with the horizontal, to 1 decimal place? What angle does a 100% gradient make? Is a road with a 100% gradient vertical?',
    hint: 'Draw a right-angled triangle for each gradient. Decide which two sides you know, and which ratio uses them.',
    a: 'For 10%, the vertical side is 10 and the horizontal side is 100. These are the opposite and adjacent sides, so use tangent: {nb:tan&#8315;&sup1;(10/100) = tan&#8315;&sup1;(0.1)}, which is 5.7&deg; to 1 decimal place. For 100%, the rise equals the horizontal distance, so {nb:tan&#8315;&sup1;(1) = 45&deg;}. A 100% road is steep, but it is not vertical. A vertical road would rise with no horizontal distance at all, and that cannot be written as a percentage. If the 100 metres were measured along the road instead, a 100% gradient would mean a vertical rise, so the horizontal convention matters for steep slopes.',
  },
};
