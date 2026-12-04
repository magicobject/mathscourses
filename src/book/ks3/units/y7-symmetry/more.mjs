// "I want to know more" panel for Symmetry (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Two reflections can make a turn. Reflect a shape in one {term:mirror-line|mirror line}, then reflect the result in a second mirror line that crosses the first. The final shape is exactly where a turn about the crossing point would put it. The turn is twice the angle between the mirror lines. Mirror lines at 45&deg; give a quarter turn, which is 90&deg;. Try it with tracing paper.</p>
<p>That is why a pattern with several mirror lines through one point always has {term:rotational-symmetry} too. The two kinds of symmetry are more closely linked than they first seem.</p>`,
  next: {
    'y8-transformations': 'reflection and rotation are two of the moves you will use to take a shape from one place on a grid to another.',
  },
  gcse: [
    { id: 'transformations', why: 'you will describe each move in full: a mirror line for a reflection, and a centre, an angle and a direction for a rotation.' },
  ],
  subjects: [
    { subject: 'Biology', note: 'A butterfly with its wings open has a line of symmetry down the middle of its body. A starfish with five identical arms has rotational symmetry of order 5.' },
    { subject: 'Design', note: 'The three arrows of the recycling symbol have rotational symmetry of order 3.' },
  ],
  puzzle: {
    q: 'Each square of a 2 by 2 grid is coloured black or white. There are 16 different ways to colour it. If turning the grid round counts as the same pattern, how many different patterns are there?',
    hint: 'Sort the colourings by how many of the squares are black: none, one, two, three or all four.',
    a: 'There are 16 colourings in all (2 &times; 2 &times; 2 &times; 2). Colourings that turn into each other count as one pattern. None black: 1 pattern. One black: 4 colourings, but turning moves the black square from corner to corner, so that is 1 pattern. Two black: either next to each other (4 colourings, 1 pattern) or across a diagonal (2 colourings, 1 pattern), so 2 patterns. Three black: 1 pattern. Four black: 1 pattern. In all, 1 + 1 + 2 + 1 + 1 = 6 patterns.',
  },
};
