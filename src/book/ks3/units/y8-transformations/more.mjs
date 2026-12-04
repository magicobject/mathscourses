// "I want to know more" panel for Reflection, rotation, translation (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>{term:reflection|Reflections}, {term:rotation|rotations} and {term:translation|translations} all keep every length and every angle the same. The {term:image|image} is the same shape as the original, but in a new place or facing a new way. That means the image is always {term:congruent|congruent} to the original. An {term:enlargement|enlargement} is different, because it changes the size.</p>
<p>When you do two moves one after another, the order can matter. Start with the point (2, 1). Slide it 3 squares right to get (5, 1), then reflect it in the y-axis to get (&minus;5, 1). Now swap the order. Reflect (2, 1) in the y-axis to get (&minus;2, 1), then slide it 3 right to get (1, 1). The same two moves give two different answers.</p>`,
  next: {
    'y8-enlargement': 'an enlargement is a move that changes the size of a shape, so the image is no longer congruent to the original.',
    'y9-transformations-combined': 'you will rotate about any centre and join several moves, where the order can matter.',
  },
  gcse: [
    { id: 'transformations', why: 'you will describe every kind of move in full, including enlargements, and name each one from a shape and its image.' },
  ],
  subjects: [
    { subject: 'Computing', note: 'Games and animations move, turn and flip images. A program does each one with a simple rule on the coordinates of the picture.' },
    { subject: 'Art', note: 'Wallpaper and tile patterns repeat one small design by sliding, flipping and turning it.' },
  ],
  puzzle: {
    q: 'A counter starts at (1, 2). You have two moves. Move A reflects it in the y-axis. Move B slides it 2 squares to the right. You can use the moves in any order, as many times as you like. Which points can the counter reach? Can it ever reach (4, 2)? What about (7, 2)?',
    hint: 'Write down the x-coordinate after each move, and look for a pattern. What happens to the y-coordinate?',
    a: 'The counter can reach exactly the points on the line y = 2 whose x-coordinate is an odd whole number: &hellip;, &minus;3, &minus;1, 1, 3, 5, 7, &hellip;. It can reach (7, 2) by sliding 3 times. It can never reach (4, 2). Both moves keep an odd x-coordinate odd: Move A changes 3 to &minus;3, and Move B adds 2. The y-coordinate never changes, because neither move changes it.',
  },
};
