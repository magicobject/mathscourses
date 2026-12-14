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
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 260',
      title: 'Zeeman&rsquo;s catastrophe machine',
      desc: 'A card disc pinned through its centre so it can turn. Two elastic bands are tied to one point on the disc&rsquo;s rim. The other end of one band is fixed by a pin to the board on the left. The other end of the second band, on the right, is held in the hand and moved slowly.',
      body: '<circle cx="280" cy="150" r="60" class="st-soft" stroke="currentColor" stroke-width="2"/><circle cx="280" cy="150" r="5" fill="currentColor"/><line x1="310" y1="98" x2="100" y2="150" class="st-accent" stroke-width="3"/><line x1="310" y1="98" x2="470" y2="90" class="st-accent" stroke-width="3"/><circle cx="310" cy="98" r="5" fill="currentColor"/><circle cx="100" cy="150" r="5" fill="currentColor"/><line x1="470" y1="48" x2="470" y2="132" stroke="currentColor" stroke-width="1.5"/><polygon points="464,52 476,52 470,42" fill="currentColor"/><polygon points="464,128 476,128 470,138" fill="currentColor"/><circle cx="470" cy="90" r="7" fill="none" stroke="currentColor" stroke-width="2"/><text x="100" y="185" font-size="22" text-anchor="middle">fixed pin</text><text x="280" y="240" font-size="22" text-anchor="middle">card disc</text><text x="470" y="168" font-size="22" text-anchor="middle">move this</text><text x="470" y="194" font-size="22" text-anchor="middle">end slowly</text>',
      caption: 'The disc turns on a drawing pin through its centre. Not to scale.',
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
    figure: {
      kind: 'svg',
      viewBox: '0 0 560 280',
      title: 'A cube, a square-based pyramid and a triangular prism',
      desc: 'Three solids drawn as wire frames, with hidden edges dashed: a cube, a pyramid with a square base, and a triangular prism (a solid with a triangle at each end and three rectangular sides).',
      body: '<polygon points="40,110 140,110 140,210 40,210" fill="none" stroke="currentColor" stroke-width="2.5"/><line x1="40" y1="110" x2="80" y2="70" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="140" y1="110" x2="180" y2="70" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="80" y1="70" x2="180" y2="70" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="140" y1="210" x2="180" y2="170" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="180" y1="70" x2="180" y2="170" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="80" y1="170" x2="80" y2="70" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="80" y1="170" x2="180" y2="170" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="80" y1="170" x2="40" y2="210" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="230" y1="200" x2="330" y2="200" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="330" y1="200" x2="370" y2="165" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="300" y1="60" x2="230" y2="200" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="300" y1="60" x2="330" y2="200" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="300" y1="60" x2="370" y2="165" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="230" y1="200" x2="270" y2="165" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="270" y1="165" x2="370" y2="165" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="300" y1="60" x2="270" y2="165" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="400" y1="210" x2="470" y2="210" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="470" y1="210" x2="435" y2="130" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="435" y1="130" x2="400" y2="210" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="435" y1="130" x2="485" y2="95" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="470" y1="210" x2="520" y2="175" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="485" y1="95" x2="520" y2="175" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><line x1="400" y1="210" x2="450" y2="175" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="450" y1="175" x2="520" y2="175" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="450" y1="175" x2="485" y2="95" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 5"/><text x="110" y="250" font-size="22" text-anchor="middle">cube</text><text x="300" y="240" font-size="22" text-anchor="middle">square-based</text><text x="300" y="266" font-size="22" text-anchor="middle">pyramid</text><text x="460" y="240" font-size="22" text-anchor="middle">triangular</text><text x="460" y="266" font-size="22" text-anchor="middle">prism</text>',
      caption: 'Dashed lines are edges at the back.',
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
    figure: {
      kind: 'photo',
      src: 'nightingale-rose.jpg',
      width: 900,
      height: 492,
      alt: 'Florence Nightingale&rsquo;s original chart: two circular diagrams made of wedges, one wedge for each month, with large pale blue outer wedges and smaller red and black ones near the centre, joined by a dotted line, and a block of handwritten-style notes in the corner.',
      caption: 'Nightingale&rsquo;s own &ldquo;Diagram of the causes of mortality in the army in the East&rdquo;, 1858. Blue is deaths from disease, red from wounds, black from all other causes.',
      credit: 'Florence Nightingale, 1858, via Wikimedia Commons (File:Nightingale-mortality.jpg), public domain',
      licence: 'public domain',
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
