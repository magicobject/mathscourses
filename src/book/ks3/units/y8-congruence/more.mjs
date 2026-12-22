// "I want to know more" panel for Congruent triangles (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Why do engineers love triangles? Build a square frame from four sticks joined at the corners with pins. It wobbles, and it can lean over into a {term:rhombus|rhombus}. The four side lengths stay the same, but the shape changes.</p>
<p>Now add a fifth stick across one {term:diagonal|diagonal}. The frame is made of two triangles, and it cannot lean any more. This is what the SSS rule says: three side lengths fix one triangle, so every triangle with those sides is {term:congruent|congruent}. Four lengths do not fix a four-sided shape. That is why frames, cranes and pylons are built from triangles.</p>`,
  next: {
    'y9-constructions-triangles': 'you will draw a triangle from the measurements that fix it, using the same rules as congruence.',
    'y9-geometric-proof': 'congruent triangles give a way to show that two lengths or two angles must be equal.',
  },
  gcse: [
    { id: 'similarity', why: 'you will meet shapes that have the same angles but different sizes, which is a looser kind of match than congruent.' },
  ],
  subjects: [
    { subject: 'Design and Technology', note: 'Bridges and shelf brackets use triangles in their frames, because a triangle keeps its shape when it is pushed.' },
    { subject: 'Art', note: 'Tiled floors and wallpaper use many congruent tiles, so one tile shape can be repeated across the whole floor.' },
  ],
  puzzle: {
    q: 'You have a triangle with a perimeter of 12 cm, and every side is a whole number of centimetres. How many different triangles can you make? Different means not congruent. Show how you know you have found them all.',
    hint: 'Write the three sides in order, smallest first, so you count each triangle once. The two shorter sides must be able to reach round and meet.',
    a: 'There are 3 triangles: 2, 5, 5 and 3, 4, 5 and 4, 4, 4. List every set of three whole numbers that add to 12, smallest first. The two shorter sides must add to more than the longest side, or they cannot meet. For example 2, 4, 6 fails because 2 + 4 = 6, and 3, 3, 6 fails for the same reason. By SSS, each set of sides gives only one triangle, so there are exactly 3.',
  },
};
