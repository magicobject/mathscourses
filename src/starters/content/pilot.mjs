// The three pilot starters, written first as the pattern for the rest (docs/starters.md).

/** @type {import('../load.mjs').Starter[]} */
export const STARTERS = [
  {
    slug: 'zeeman-catastrophe-machine',
    title: 'Christopher Zeeman and the catastrophe machine',
    hook: 'Can a smooth, gentle change ever cause a sudden jump?',
    theme: 'lives',
    topics: ['algebra', 'geometry'],
    level: 'ks3',
    story: [
      'Christopher Zeeman (1925 to 2016) was a navigator in the RAF during the Second World War before he became a mathematician. In 1964 he founded the Mathematics Institute at the new University of Warwick, and built it into one of the best in the world.',
      'He became famous for <em>catastrophe theory</em>, an idea from the French mathematician Ren&eacute; Thom. It studies how a system can change smoothly for a long time and then suddenly jump: a bridge buckling, a dog switching from growling to running away, a mood flipping.',
      'To show it, Zeeman invented a machine from a cardboard disc, a drawing pin and two elastic bands. Move one end of a band slowly and smoothly, and at certain points the disc suddenly flicks round. In 1978 he gave the Royal Institution Christmas Lectures, the first time they were about mathematics.',
    ],
    task: {
      prompt: 'A kettle is switched on, heats up, and switches itself off when it boils. Sketch a graph of the water’s temperature against time. Mark where the graph changes smoothly and where something sudden happens.',
      parts: ['Think of another everyday thing that changes slowly and then suddenly. Sketch its graph too.'],
      answer: 'The temperature starts at room temperature (about 20 °C), rises steadily, then levels off at 100 °C when the water boils. When the kettle switches off there is a sudden change in the <em>rate</em>: the graph stops rising and slowly falls as the water cools. Other examples: a balloon being blown up until it bursts, a stretched elastic band until it snaps, a queue growing until a new till opens.',
    },
    discuss: 'Zeeman used catastrophe theory to describe people’s moods and even prison riots. Can maths really describe how people behave?',
    notes: 'You can build a catastrophe machine in a few minutes: a disc of stiff card pinned through its centre to a board, two elastic bands tied to one point on its rim, one band’s other end pinned to the board and the other held in your hand. Moving your hand slowly, the disc jumps at the edges of a diamond-shaped region with four pointed corners (cusps).',
    sources: [
      'MacTutor History of Mathematics archive, University of St Andrews: Christopher Zeeman biography',
      'Royal Institution Christmas Lectures archive: 1978, Mathematics into pictures',
      'E. C. Zeeman, Catastrophe Theory, Scientific American, April 1976',
    ],
  },
  {
    slug: 'perelman-turns-down-a-million',
    title: 'The man who turned down a million dollars',
    hook: 'You solve one of the hardest problems in the world and are offered a million dollars. Do you take it?',
    theme: 'prizes',
    topics: ['geometry', 'number'],
    level: 'ks3',
    story: [
      'In 2000 the Clay Mathematics Institute offered a prize of one million dollars each for seven of the hardest unsolved problems in maths. One was the Poincar&eacute; conjecture, about the shape of three-dimensional space, which had been open for almost a hundred years.',
      'In 2002 and 2003 the Russian mathematician Grigori Perelman quietly put his solution on the internet. Experts spent years checking it. It was right.',
      'In 2006 he was awarded the Fields Medal, the highest honour in maths, and he turned it down. In 2010 he was awarded the million dollars, and he turned that down too. He said he was not interested in money or fame. He is still the only person to have solved one of the seven problems.',
    ],
    task: {
      prompt: 'Perelman worked in <em>topology</em>, the study of shapes that can be stretched. A famous result connects the faces (F), vertices (V) and edges (E) of a solid. Count them for a cube, a square-based pyramid and a triangular prism. What is V − E + F each time?',
      answer: 'Cube: V = 8, E = 12, F = 6, so 8 − 12 + 6 = 2. Square-based pyramid: V = 5, E = 8, F = 5, so 5 − 8 + 5 = 2. Triangular prism: V = 6, E = 9, F = 5, so 6 − 9 + 5 = 2. The answer is always 2 for a solid with no holes: this is Euler’s formula.',
    },
    discuss: 'Would you have turned down the prize? Is solving a problem its own reward?',
    sources: [
      'Clay Mathematics Institute: the Millennium Prize Problems and the Poincaré conjecture prize announcement, 18 March 2010',
      'International Mathematical Union: Fields Medals 2006',
      'MacTutor History of Mathematics archive: Grigori Perelman biography',
    ],
  },
  {
    slug: 'nightingale-rose-diagram',
    title: 'Florence Nightingale’s rose diagram',
    hook: 'Can a diagram save lives?',
    theme: 'science',
    topics: ['statistics', 'geometry'],
    level: 'ks3',
    story: [
      'Florence Nightingale (1820 to 1910) is remembered as a nurse, but she was also a brilliant statistician. In 1854 she went to run a British army hospital during the Crimean War.',
      'She kept careful records and found that far more soldiers were dying of diseases they caught in dirty, crowded hospitals than of their wounds from battle.',
      'In 1855 a government team cleaned up the hospital’s drains and water, and deaths fell sharply. After the war, to persuade the government to reform army hospitals, she drew a new kind of chart, now called a rose diagram: a circle split into twelve wedges, one for each month, with the area of each wedge showing the number of deaths. The huge wedges for disease were impossible to ignore. In 1858 she became the first woman elected to the Royal Statistical Society.',
    ],
    task: {
      prompt: 'In a rose diagram the <em>area</em> of each wedge shows the number of deaths. One month had 4 times as many deaths as another. How many times longer is its wedge (its radius)?',
      parts: ['What if one month had 9 times as many? And 100 times as many?'],
      answer: 'The area of a wedge is proportional to its radius squared. If the area is 4 times as big, the radius is √4 = 2 times as long. For 9 times as many deaths the radius is 3 times as long, and for 100 times as many it is 10 times as long.',
    },
    discuss: 'Why might a picture persuade people when a table of numbers does not? Can a chart also mislead?',
    notes: 'The charts are often called “coxcombs”, though Nightingale may have meant that word for the booklet they were in. A good follow-up is to ask why she used area rather than radius for the count: drawing the radius proportional to the count would make big months look far bigger than they were.',
    sources: [
      'Royal Statistical Society: Florence Nightingale, the Society’s first female Fellow (elected 1858)',
      'F. Nightingale, Notes on Matters Affecting the Health, Efficiency, and Hospital Administration of the British Army, 1858',
      'MacTutor History of Mathematics archive: Florence Nightingale biography',
    ],
  },
];
