// "I want to know more" panel for Triangles and quadrilaterals (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many names one shape can have. A square is a rectangle, because it has four right angles. It is also a rhombus, because its four sides are equal, and a parallelogram, because its opposite sides are parallel. A shape can belong to many families at once.</p>`,
  next: {
    'y4-symmetry': `you will find the lines of symmetry of these shapes.`,
    'y5-shapes': `you will meet 3D shapes and regular polygons.`,
  },
  ks3: [
    { id: 'y7-triangles-quads', why: `you will work out missing angles in triangles and four-sided shapes.` },
  ],
  everyday: [
    { where: `Buildings`, note: `Roof frames and bridges often use triangles, because a triangle keeps its shape when it is pushed.` },
    { where: `Signs`, note: `Road signs come in different shapes, such as triangles, circles and squares, so you can tell what kind of sign it is from far away.` },
  ],
  puzzle: {
    q: `<p>Dot draws a flat shape with four straight sides on squared paper. Three of its corners are right angles. Dot wonders if the fourth corner could be some other kind of angle. Can it? Try to draw one to find out.</p>`,
    hint: `<p>Draw one side along the lower edge of the page. Draw a side going straight up from each end of it. Where can the fourth side go, if the third corner is to be a right angle?</p>`,
    a: `<p>It cannot. The two sides going straight up from the ends of the first side are parallel, like the rails of a train track, so they never meet. The fourth side has to join their upper ends. For the third corner to be a right angle, the fourth side must run straight across, level with the first side. Then the fourth corner is a right angle too, and the shape is a rectangle. So a four-sided shape with three right angles always has four, and no four-sided shape has exactly three.</p>`,
  },
};
