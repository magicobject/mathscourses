// "I want to know more" panel for Combined transformations (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Two reflections, one after the other, make a single translation or rotation (unless the two mirror lines are the same line, when every point ends up back where it started), and which one depends on the mirror lines. If the two mirror lines are parallel, the result is a translation. It is at right angles to the mirrors and twice the distance between them. For example, reflect the point {nb:(0, 2)} in the line {nb:x = 1} to get {nb:(2, 2)}. Then reflect that in the line {nb:x = 4} to get {nb:(6, 2)}. The point has moved 6 to the right, which is twice the 3 between the lines.</p>
<p>If the two mirror lines cross, the result is a rotation about the point where they cross. It turns through twice the angle between the lines. For example, the x-axis and the y-axis cross at a right angle. Reflect {nb:(3, 2)} in the y-axis to get {nb:(&minus;3, 2)}, then in the x-axis to get {nb:(&minus;3, &minus;2)}. That is a rotation of 180&deg; about the origin, which is twice 90&deg;.</p>`,
  gcse: [
    { id: 'transformations', why: 'you will describe single and combined transformations fully, including enlargements with fractional scale factors.' },
    { id: 'vectors', why: 'you will write translations as column vectors and add them to describe two translations in a row.' },
  ],
  subjects: [
    { subject: 'Art and textiles', note: 'Wallpaper, tiles and border patterns are made by repeating a motif with reflections, rotations and translations, so a pattern can be described with the same words as this unit.' },
    { subject: 'Physics', note: 'Two flat mirrors at a right angle send a ray of light back the way it came, along a parallel line, when the ray travels in a flat plane. Two reflections make a rotation of 180&deg;, which turns the direction round.' },
    { subject: 'Computing', note: 'A game moves, turns and resizes a character as a list of steps. The order of the steps matters, as it does with combined transformations.' },
  ],
  puzzle: {
    q: 'Reflect the point {nb:(3, 1)} in the y-axis, and then reflect the image in the line {nb:y = x}. Where does it end up? Do the same with {nb:(2, 5)}. One single transformation does the job of both reflections: describe it fully. Then do the two reflections in the opposite order, first in {nb:y = x} and then in the y-axis. Is the single transformation the same?',
    hint: 'Try the point {nb:(1, 0)} first and see where it goes. The line {nb:y = x} joins the points whose two coordinates are equal, such as {nb:(2, 2)}. Its mirror image of {nb:(1, 0)} is {nb:(0, 1)}. Then think about the angle between the two mirror lines.',
    a: 'Reflecting {nb:(3, 1)} in the y-axis gives {nb:(&minus;3, 1)}. Reflecting in the line {nb:y = x} swaps the coordinates, so it ends at {nb:(1, &minus;3)}. For {nb:(2, 5)} the steps are {nb:(&minus;2, 5)} and then {nb:(5, &minus;2)}. Both points have turned a quarter turn clockwise about the origin, so the single transformation is a rotation of 90&deg; clockwise about the origin. This fits the idea that two crossing mirror lines make a rotation through twice the angle between them, because the y-axis and the line {nb:y = x} are at 45&deg; to each other. In the opposite order, {nb:(3, 1)} goes to {nb:(1, 3)} and then to {nb:(&minus;1, 3)}. That is a rotation of 90&deg; anticlockwise about the origin. So the result is different: the order of the two reflections changes the direction of the turn.',
  },
};
