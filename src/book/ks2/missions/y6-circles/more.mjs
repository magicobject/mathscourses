// "I want to know more" panel for Circles (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder about the number that links a circle&rsquo;s circumference and its diameter. It is a little more than 3, and it is the same for every circle, big or small. It has its own name, pi, which is written with a Greek letter, &pi;. Its digits go on for ever, without a pattern that repeats, so nobody can write it out in full.</p>`,
  ks3: [
    { id: 'y8-area-circles', why: `you will use pi to find the circumference and area of a circle.` },
    { id: 'y7-constructions', why: `you will draw circles and arcs with compasses.` },
  ],
  everyday: [
    { where: `Wheels`, note: `One turn of a wheel moves it forward by about 3 times its diameter.` },
    { where: `Coins`, note: `A 2p coin, a pizza and a clock face are all circles, with a centre and a radius.` },
  ],
  puzzle: {
    q: `<p>Put one coin flat on a table. Now put other coins of the same size around it, each touching the middle coin. How many coins can touch the middle one? Do the coins around the edge touch each other too?</p>`,
    hint: `<p>Join the centres of the middle coin and two coins that touch each other. What kind of triangle do you make? What is each angle in it?</p>`,
    a: `<p>Six coins fit around the middle one, and each coin also touches the two next to it.</p><p>Here is why. The centres of the middle coin and two touching neighbours are each 2 radii apart, so the triangle between them has three equal sides. Each angle of an equilateral triangle is 60&deg;. Around the middle coin, 360 &divide; 60 = 6 triangles fit, so 6 coins fit.</p>`,
  },
};
