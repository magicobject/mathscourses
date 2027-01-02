// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'One angle, any size',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'One end of a plank is on flat ground. The other end is propped up, so that it is exactly half as high as the plank is long. What angle does the plank make with the ground?',
      options: ['30°', '45°', '60°'],
      payoff: '30°. Picture the plank and its reflection in the ground. Join their far ends. That join is twice the height, which is one whole plank, so the triangle is equilateral. The ground cuts one of its 60° angles in half. Any plank works: the same angle always gives the same ratio.',
    },
    activity: {
      title: 'the whole room, one angle',
      kit: 'a ruler, a protractor and a calculator for each pair',
      steps: [
        'Each draw a right-angled triangle with an angle of 35°. Make it any size you like.',
        'Measure the side opposite the 35° and the hypotenuse, to the nearest millimetre. Divide opposite by hypotenuse.',
        'Stand in a line, from the shortest hypotenuse to the longest. Call out your answers in turn.',
      ],
      listen: 'everyone is close to 0.57, whatever the size.',
    },
    routes: {
      build: [
        { q: 'DEF has its right angle at E. For the angle at D, EF is opposite. Name the other two sides.', a: 'DF hypotenuse, DE adjacent' },
        { q: 'Opposite ÷ hypotenuse is 6 ÷ 8 = 0.75. Same angle, hypotenuse 20 cm: work out 0.75 × 20.', a: '15 cm' },
        { q: 'Sides are 9, 40 and 41. An angle is between the 40 and the 41. Name the 9.', a: 'The opposite side' },
      ],
      use: [
        { q: 'KLM has its right angle at M. For the angle at K, name all three sides.', a: 'KL hypotenuse, LM opposite, KM adjacent' },
        { q: 'Opposite 12 cm, hypotenuse 20 cm. Same angle, hypotenuse 35 cm. Find the opposite.', a: '21 cm' },
        { q: 'Sides are 20, 21 and 29. How long is the side opposite the angle between 20 and 29?', a: '21' },
      ],
      stretch: [
        { q: 'The opposite and adjacent sides are equal. What is the angle?', a: '45°' },
        { q: 'For one acute angle, opposite ÷ hypotenuse = 0.6. What is adjacent ÷ hypotenuse for the other?', a: '0.6: it is the same side' },
        { q: 'Opposite ÷ adjacent = 0.75 and the hypotenuse is 25 cm. Find the other two sides.', a: '15 cm and 20 cm' },
      ],
    },
    notes: 'At the other acute angle, the names swap. Put a finger on the angle: the side it does not touch is the opposite. The opening question is also in "I want to know more" on the unit page, so keep that closed until the end.',
  },
  {
    title: 'How high does it reach?',
    skills: [3, 4],
    can: [3, 4, 6],
    hook: {
      ask: 'A crane has a straight arm 10 metres long. At 30° to the ground, its far end is 5 metres above the lower end. The driver doubles the angle to 60°. How high is it now?',
      options: ['7.5 metres', 'About 8.7 metres', '10 metres'],
      payoff: 'About 8.7 metres. The arm is the hypotenuse and the height is the opposite side, so the height is 10 × sin 60° = 8.66 m. Doubling the angle does not double the height. It could not be 10 m: the arm would have to point straight up.',
    },
    activity: {
      title: 'beat the calculator',
      kit: 'a calculator for each pair',
      steps: [
        'A right-angled triangle has a hypotenuse of 10 cm. One of you names an angle from 5° to 85°.',
        'Both write a guess for the opposite side. Then work it out. The closer guess scores a point. If it is a tie, you both score.',
        'After three turns, guess the adjacent side instead.',
      ],
      listen: 'no answer is ever more than 10 cm. 30° gives 5 cm, and past 60° the opposite side hardly grows. The adjacent side for 20° is the opposite side for 70°.',
    },
    routes: {
      build: [
        { q: 'Hypotenuse 20 cm, angle 33°. Find the opposite side, 20 × sin 33°, to 1 decimal place.', a: '10.9 cm' },
        { q: 'Hypotenuse 14 cm, angle 62°. Find the adjacent side, 14 × cos 62°, to 1 decimal place.', a: '6.6 cm' },
        { q: 'You know the adjacent side and want the opposite. Is it sin, cos or tan?', a: 'tan' },
      ],
      use: [
        { q: 'Hypotenuse 16 cm, angle 44°. Find the opposite side, to 1 decimal place.', a: '11.1 cm' },
        { q: 'Hypotenuse 7.5 cm, angle 19°. Find the adjacent side, to 1 decimal place.', a: '7.1 cm' },
        { q: 'Adjacent 12 cm, angle 58°. Find the opposite side, to 1 decimal place.', a: '19.2 cm' },
      ],
      stretch: [
        { q: 'A rectangle has an 18 cm diagonal, at 25° to its longer side. Find both sides, to 1 decimal place.', a: '16.3 cm and 7.6 cm' },
        { q: 'A right-angled triangle has a hypotenuse of 10 cm and an angle of 37°. Find its area.', a: 'About 24 cm²: 6.02 × 7.99 ÷ 2' },
        { q: 'x is acute, and sin x = cos x. What is x, and why?', a: '45°: opposite and adjacent are equal' },
      ],
    },
    notes: 'Test every calculator first: sin 30° must show 0.5 or 1/2. If it does not, it is in the wrong mode. Label the sides before choosing the ratio, and cross out the one that is not used. An answer longer than the hypotenuse must be wrong.',
  },
  {
    title: 'When the Sun is low',
    skills: [5],
    can: [5, 6],
    hook: {
      ask: 'You are 1.5 metres tall and stand on flat ground. The Sun is very low, just 1° above the horizon. How long is your shadow?',
      options: ['About 9 metres', 'About 30 metres', 'About 86 metres'],
      payoff: 'About 86 metres. Your height is opposite the 1° angle and the shadow is the adjacent side. tan 1° = 1.5 ÷ shadow, so the shadow is 1.5 ÷ tan 1°. tan 1° is only about 0.0175, so dividing by it gives a large answer.',
    },
    activity: {
      title: 'two walls',
      steps: [
        'One wall is "multiply" and the facing wall is "divide". In each story you know the angle with the ground.',
        'Your teacher reads one out. Walk to the wall you would use. Someone at each wall says why.',
        'From how high a ladder reaches, find its length. From a kite’s string, find its height. From a ramp’s rise, find its length. From a tower’s height, find a wire from its peak to the ground.',
        'In pairs, write one new story for each wall. Swap with another pair and work them out.',
      ],
      listen: 'divide for the ladder, the ramp and the wire. Multiply for the kite. sin and cos are less than 1, so dividing gives something longer, and a hypotenuse must be longer.',
    },
    routes: {
      build: [
        { q: 'Opposite 6 cm, angle 40°. Find the hypotenuse, 6 ÷ sin 40°, to 1 decimal place.', a: '9.3 cm' },
        { q: 'Adjacent 11 cm, angle 35°. Find the hypotenuse, 11 ÷ cos 35°, to 1 decimal place.', a: '13.4 cm' },
        { q: 'sin x = 0.5 and the opposite side is 9 cm. Work out 9 ÷ 0.5.', a: 'The hypotenuse is 18 cm' },
      ],
      use: [
        { q: 'Opposite 15 cm, angle 52°. Find the hypotenuse, to 1 decimal place.', a: '19.0 cm' },
        { q: 'Adjacent 5 cm, angle 68°. Find the hypotenuse, to 1 decimal place.', a: '13.3 cm' },
        { q: 'Opposite 13 cm, angle 29°. Find the adjacent side, to 1 decimal place.', a: '23.5 cm' },
      ],
      stretch: [
        { q: 'A ramp rises 0.6 m, at 5° or less. How long must it be, to 1 decimal place?', a: 'At least 6.9 m' },
        { q: 'An isosceles triangle has a 12 cm base and two 50° angles. Find its perimeter, to 1 decimal place.', a: '30.7 cm: split it in half' },
        { q: 'A right-angled triangle has a 30° angle and a 6 cm side. How long could its hypotenuse be?', a: '6 cm, 12 cm or about 6.9 cm' },
      ],
    },
    notes: 'The slip to expect is multiplying every time. Before using a calculator, ask "should it be longer or shorter than the side you know?"',
  },
  {
    title: 'Mixed practice: the big wheel',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5, 6],
    hook: {
      ask: 'A big wheel turns steadily, once every 12 minutes. You get on at the lowest point. After how long are you a quarter of the way up to the highest point?',
      options: ['1 1/2 minutes', '2 minutes', '3 minutes'],
      payoff: '2 minutes. It takes 6 minutes to get to the highest point, so 1 1/2 is tempting. But at first you move mostly sideways. In 2 minutes the wheel turns 60°. Say its radius is 60 m. You are then 60 × cos 60° = 30 m below the centre, so you are 30 m up. That is a quarter of 120 m.',
    },
    deeper: {
      q: 'Work out sin 25° and cos 25°. Square each one and add. Try another angle, then another. What happens, and why? Picture a right-angled triangle with a hypotenuse of 1.',
      a: 'The total is always 1. With a hypotenuse of 1, the opposite side is the sine of the angle and the adjacent side is the cosine. Pythagoras says their squares add up to the square of the hypotenuse, and 1² = 1.',
    },
    notes: 'In question 32 there are two more sides to find, so two calculations. In question 33, find the wire first, then take away the 12 m. In question 34, join the centre to two corners next to each other and cut that thin triangle in half. Keep every digit until the end.',
  },
];
