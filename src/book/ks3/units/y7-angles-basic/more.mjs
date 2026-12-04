// "I want to know more" panel for Measuring and drawing angles (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A full turn is 360&deg;. Nobody knows for certain why. One idea is that it comes from the ancient Babylonians, who counted in sixties. Another is that 360 is close to the number of days in a year.</p>
<p>Whatever the reason, 360 is a handy number. It divides exactly by 2, 3, 4, 5, 6, 8, 9, 10 and 12, and by other numbers too. So a half turn, a third of a turn, a quarter turn and a tenth of a turn are all whole numbers of degrees: 180&deg;, 120&deg;, 90&deg; and 36&deg;.</p>`,
  next: {
    'y7-angles-parallel': 'when two parallel lines are crossed, the angles come in equal pairs, and the angle facts you know give you the rest.',
    'y7-triangles-quads': 'the three angles of a triangle always make a half turn, and that uses the angles on a straight line.',
    'y7-constructions': 'you can {term:bisect} an angle exactly with a pair of {term:compasses}, without measuring it at all.',
  },
  gcse: [
    { id: 'shapes-angles', why: 'the same angle facts, used in longer problems.' },
  ],
  subjects: [
    { subject: 'Sport', note: 'A skateboarder who does a "360" spins once all the way round. A "180" is a half turn.' },
    { subject: 'Geography', note: 'On a compass, going from north to east is a quarter turn, 90&deg;. Going from north to south is a half turn, 180&deg;.' },
    { subject: 'Computing', note: 'In a program that moves a robot or draws with a pen, "turn right 90" means a quarter turn.' },
  ],
  puzzle: {
    q: 'A robot turns on the spot by the same angle again and again. It starts facing north. How many turns does it make before it first faces north again? Try turns of 45&deg;, 60&deg; and 100&deg;. Then find a turn that brings it back to facing north in exactly 5 turns.',
    hint: 'The robot faces north again when the total it has turned is a whole number of full turns: 360&deg;, 720&deg;, 1080&deg; and so on.',
    a: '45&deg;: 8 turns, because 8 &times; 45 = 360. 60&deg;: 6 turns, because 6 &times; 60 = 360. 100&deg;: 18 turns, because 18 &times; 100 = 1800, which is 5 full turns, and no smaller number of turns gives a multiple of 360 (after 9 turns the total is 900, which is not). For exactly 5 turns, try 72&deg;, because 5 &times; 72 = 360. A turn of 144&deg; also works: 5 &times; 144 = 720, which is two full turns.',
  },
};
