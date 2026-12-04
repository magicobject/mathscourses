// "I want to know more" panel for Scale factors and similar shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how you can measure a tree that is too tall to reach. A shadow can help. At the same time and place, a tall thing and a short thing make shadows in the same shape, one bigger than the other.</p>`,
  ks3: [
    { id: 'y7-scale', why: `you will draw and read scale drawings and maps.` },
  ],
  everyday: [
    { where: `Model makers`, note: `A model train is a small copy of a real train, with every length made smaller by the same scale factor.` },
    { where: `Maps`, note: `A map is a copy of the land, made smaller by the same scale factor in every direction.` },
  ],
  puzzle: {
    q: `<p>On a sunny day, a stick 2 m tall makes a shadow 3 m long. At the same time, a tree makes a shadow 18 m long. How tall is the tree?</p>`,
    hint: `<p>The stick and its shadow make one triangle. The tree and its shadow make a bigger triangle with the same shape. How many times longer is the tree&rsquo;s shadow than the stick&rsquo;s shadow?</p>`,
    a: `<p>The tree&rsquo;s shadow is 18 m and the stick&rsquo;s shadow is 3 m, so the scale factor is 18 &divide; 3 = 6. Everything about the tree is 6 times bigger than the stick, so the tree is 2 &times; 6 = 12 m tall.</p>`,
  },
};
