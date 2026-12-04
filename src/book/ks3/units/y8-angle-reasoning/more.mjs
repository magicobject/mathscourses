// "I want to know more" panel for Angle reasoning (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Imagine a robot that walks along the sides of a {term:regular-polygon|regular polygon}. At each corner it turns through the {term:exterior-angle|exterior angle}. A robot that walks 5 equal sides of a regular pentagon turns 5 times, by 72&deg; each time, and ends up back where it began, facing the way it started. It has turned through 5 &times; 72&deg; = 360&deg;, one full turn.</p>
<p>Now tell the robot to turn 144&deg; at each corner instead. After 5 sides it has turned 5 &times; 144&deg; = 720&deg;, which is two full turns, and it is back at the start again. But the path it drew is a five-pointed star. People who write computer programs use this idea all the time.</p>`,
  next: {
    'y9-circle-properties': 'the radii of a circle make isosceles triangles, so you can chain angle facts and give reasons in circles too.',
    'y9-geometric-proof': 'a chain of angle facts with a reason for every step is the start of a proof.',
  },
  gcse: [
    { id: 'shapes-angles', why: 'you will use the same angle facts, with polygons and parallel lines, in longer problems that need clear reasons.' },
  ],
  subjects: [
    { subject: 'Computing', note: 'Turtle graphics, in languages such as Logo and Scratch, draws shapes by repeating &quot;move forward, then turn&quot;. The turning angle decides the shape.' },
    { subject: 'Design and Technology', note: 'Floor tiles of one regular shape fit together with no gaps only when the interior angle divides exactly into 360&deg;. Squares and hexagons work. Regular pentagons do not.' },
  ],
  puzzle: {
    q: 'A robot repeats: &quot;walk forward, then turn left through a fixed angle&quot;. It stops the first time it is back at the start and facing the way it began. For a turn of 72&deg; this takes 5 repeats. How many repeats does it need for a turn of 40&deg;? For 90&deg;? For 100&deg;? Can you find a rule?',
    hint: 'Keep adding the turn to a running total until it is a multiple of 360. For 72&deg; the totals are 72, 144, 216, 288, 360.',
    a: 'A turn of 40&deg; needs 9 repeats (9 &times; 40 = 360). A turn of 90&deg; needs 4 repeats. A turn of 100&deg; needs 18 repeats, because 18 &times; 100 = 1800, which is 5 full turns, and no smaller number of repeats gives a multiple of 360. The rule: the robot needs the smallest number of repeats that makes the total turn a multiple of 360&deg;.',
  },
};
