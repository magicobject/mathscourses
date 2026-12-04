// "I want to know more" panel for Equations of straight lines (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Why do two different points fix a line? Put a ruler on one point and swing it round. You get many straight lines. Add a second point, and only one position of the ruler touches both. That is why two points are enough to find the gradient and then the whole equation.</p>
<p>Not every straight line fits the form {nb:y = mx + c}. The gradient of a line that goes straight up cannot be worked out, because the change across is 0 and you cannot divide by 0. Its equation is written with only x, such as {nb:x = 3}, because every point on it has x equal to 3. A line along the x-axis has the equation {nb:y = 0}, and that one does fit the form, with a gradient of 0.</p>`,
  next: {
    'y9-rates-of-change': `the gradient becomes a rate, such as a speed or a price for each unit.`,
  },
  gcse: [
    { id: 'coordinates-graphs', why: `perpendicular lines, midpoints and lines of different shapes.` },
  ],
  subjects: [
    { subject: `Science`, note: `An experiment gives a set of points. If they lie close to a line, finding its equation gives a rule that predicts other results.` },
    { subject: `Computing`, note: `A drawing program joins two clicked points with a straight line by working out the line's equation, then colouring the points that fit it.` },
    { subject: `Business`, note: `If a company knows its income on two days, it can write the equation of the line through them to estimate income on other days, as long as the growth is steady.` },
  ],
  puzzle: {
    q: `The points A (1, 4), B (3, 10) and C (6, 20) are plotted. Are they on one straight line? Explain how you know. Then change the y-coordinate of C so that all three points are on the same line.`,
    hint: `Work out the gradient from A to B. Then work out the gradient from B to C. What would you expect if all three were on one line?`,
    a: `The gradient from A to B is {nb:(10 &minus; 4) &divide; (3 &minus; 1) = 3}. The gradient from B to C is {nb:(20 &minus; 10) &divide; (6 &minus; 3) = 10 &divide; 3}, which is a little more than 3. The gradients are different, so the points are not on one line. The line through A and B is {nb:y = 3x + 1}. At x = 6 it gives y = 19, so C would need to be (6, 19).`,
  },
};
