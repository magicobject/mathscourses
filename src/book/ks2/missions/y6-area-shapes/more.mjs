// "I want to know more" panel for Area of triangles and parallelograms (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what happens to the area when a shape leans. Picture a neat pile of cards. Push the pile sideways so it leans over. The pile now has a different shape, but it is still made of the same cards. The amount of card has not changed. That is why a rectangle and a leaning parallelogram can have the same area.</p>`,
  ks3: [
    { id: 'y7-perimeter-area', why: `you will find areas of more shapes and of shapes made from others.` },
    { id: 'y8-area-circles', why: `you will find the area of a circle.` },
  ],
  everyday: [
    { where: `Sails`, note: `A triangular sail is half of a rectangle, so sailmakers use the half base times height rule.` },
    { where: `Paint`, note: `To know how much paint to buy for a wall, you need the area of the wall.` },
  ],
  puzzle: {
    q: `<p>A triangle has a flat base of 8 cm. Its third corner is 5 cm above the base. What is its area? Now slide the third corner 3 cm to the right, so that it is still 5 cm above the base. What is the area now? Were you surprised?</p>`,
    hint: `<p>Which two measurements does the area of a triangle use? Did either of them change when the corner slid along?</p>`,
    a: `<p>The area is 8 &times; 5 &divide; 2 = 20 square centimetres. After the slide, the base is still 8 cm and the height is still 5 cm, so the area is still 20 square centimetres.</p><p>The area depends only on the base and the height. You can slide the third corner anywhere along a line that is 5 cm above the base, and the area stays at 20 square centimetres.</p>`,
  },
};
