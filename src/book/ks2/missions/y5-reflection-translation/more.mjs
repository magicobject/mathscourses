// "I want to know more" panel for Reflection and translation (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why the word on the front of an ambulance is written backwards. A driver in front sees it in the mirror, and a mirror flips left and right. The flipped word looks the right way round in the mirror, so the driver can read it.</p>`,
  next: {
    'y6-coordinates': `you will use all four quadrants, with negative coordinates.`,
  },
  ks3: [
    { id: 'y8-transformations', why: `you will reflect, rotate and translate shapes, and describe each move in full.` },
    { id: 'y7-coordinates', why: `you will plot points with negative coordinates, so you can reflect across either axis.` },
  ],
  everyday: [
    { where: `Art`, note: `Many patterns on tiles, fabric and wallpaper are made by sliding (translating) and flipping (reflecting) one shape again and again.` },
    { where: `Computing`, note: `In a computer game, a character moves across the screen by a translation, and a flipped picture shows it facing the other way.` },
  ],
  puzzle: {
    q: `<p>Pip&rsquo;s counter is at (2, 1). Move A is a translation: 3 squares to the right and 2 squares up. Move B is a reflection in the mirror line x = 6. Do move A first, and then move B. Where does the counter end up? Now start again at (2, 1), do move B first, and then move A. Where does it end up this time? Does the order matter?</p>`,
    hint: `<p>Write down where the counter is after the first move, and then do the second move from there.</p>`,
    a: `<p>A then B: move A takes (2, 1) to (5, 3). The point (5, 3) is 1 square to the left of the mirror line, so move B puts it 1 square to the right of the line, at (7, 3). B then A: the point (2, 1) is 4 squares to the left of the mirror line, so move B puts it 4 squares to the right, at (10, 1). Then move A takes it to (13, 3). The counter ends at (7, 3) the first time and (13, 3) the second time. With these two moves, the order matters.</p>`,
  },
};
