// "I want to know more" panel for Similar triangles (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>For triangles, equal angles are enough. If two angles of one triangle match two angles of another, the third angles match too, because the angles of a triangle add up to 180&deg;. So the triangles are similar, and you do not need to check any sides.</p>
<p>This is special to triangles. A rectangle 2 cm by 4 cm and a rectangle 2 cm by 6 cm both have four right angles, but their sides are not in the same ratio, so they are not similar.</p>
<p>There is a second way to use similar triangles. Look at the ratio of two sides inside one triangle. In a triangle with sides 3 cm, 4 cm and 5 cm, the shortest side is {nb:{frac:3/5}} of the longest. Every triangle similar to it has the same fraction, however big or small it is. A fixed fraction found from an angle is the start of trigonometry.</p>`,
  next: {
    'y9-trig-sides': 'in a right-angled triangle with a given angle, the ratio of two sides never changes. Those ratios are called sine, cosine and tangent.',
  },
  gcse: [
    { id: 'similarity', why: 'similar shapes, and what happens to areas and volumes when you enlarge.' },
  ],
  subjects: [
    { subject: 'Physics', note: 'A pinhole camera forms an upside-down picture on its back wall. The light rays make similar triangles, so the picture keeps the shape of the scene but is a different size.' },
    { subject: 'Geography', note: 'A map is a scale drawing. Every length on it is the real length divided by the same number, so a triangle of three towns on the map is similar to the real triangle.' },
    { subject: 'Design and technology', note: 'A scale model of a building has the same shape as the real one. Each length on the model is the real length multiplied by the same scale factor.' },
  ],
  puzzle: {
    q: 'Triangle A has an area of 6 square centimetres. Triangle B is similar to A, with scale factor 5. Without finding any heights, work out the area of B. Then find the scale factor of a triangle similar to A that has an area of 54 square centimetres.',
    hint: 'Try a small case first. Take a triangle with base 2 cm and height 3 cm. Enlarge it by scale factor 2 and compare the two areas.',
    a: 'The small case has area {nb:{frac:1/2} &times; 2 &times; 3 = 3} square centimetres. After scale factor 2 the base is 4 and the height is 6, so the area is {nb:{frac:1/2} &times; 4 &times; 6 = 12}. That is 4 times as much, and {nb:4 = 2 &times; 2}. Both the base and the height are multiplied by the scale factor, so the area is multiplied by the scale factor twice. For scale factor 5, the area of B is {nb:6 &times; 5 &times; 5 = 150} square centimetres. For an area of 54, the area has grown by {nb:54 &divide; 6 = 9}, and {nb:3 &times; 3 = 9}, so the scale factor is 3.',
  },
};
