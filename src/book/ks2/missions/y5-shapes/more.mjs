// "I want to know more" panel for 3D shapes and regular polygons (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why bees make hexagons. Regular hexagons fit together with no gaps, so a honeycomb wastes no space. Regular octagons on their own would leave little gaps between them.</p>`,
  next: {
    'y6-angles': `you will find missing angles in shapes.`,
    'y6-circles': `you will meet a shape with no straight sides and no corners.`,
    'y6-draw-shapes': `you will draw 2D shapes and build 3D shapes.`,
  },
  ks3: [
    { id: 'y8-3d-shapes', why: `you will look more closely at the faces, edges and corners of solids.` },
    { id: 'y7-polygons', why: `you will meet more polygons and find out about their angles.` },
  ],
  everyday: [
    { where: `Packaging`, note: `A cereal box is a cuboid. It is made from a net that is cut out flat, folded and glued.` },
    { where: `Games`, note: `A standard dice is a cube. The dots on opposite faces always add up to 7.` },
  ],
  puzzle: {
    q: `<p>Take two square-based pyramids that are exactly the same. Glue them together, base to base, so that the two square faces are hidden inside. Count the faces, edges and vertices of the new solid. Why do the numbers not simply double?</p>`,
    hint: `<p>One square-based pyramid has 5 faces, 8 edges and 5 vertices. Which of those are glued away or shared with the other pyramid?</p>`,
    a: `<p>The new solid has 8 faces, 12 edges and 6 vertices. Each pyramid has 5 faces, but the two square bases are hidden inside, so there are only 4 + 4 = 8 faces, and they are all triangles. Each pyramid has 4 slanting edges, so there are 8 of those. The 4 edges round the middle are shared, so they count once. That gives 8 + 4 = 12 edges. The 4 corners round the middle are shared too, and there is one more corner at each end. That gives 4 + 2 = 6 vertices.</p>`,
  },
};
