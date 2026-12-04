// "I want to know more" panel for Pie charts and line graphs (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder who drew the first pie chart. Many historians think it was a Scottish engineer called William Playfair, about two hundred years ago. He wanted a quick way to show how a whole was shared out. Today, a picture like that can be made in a moment.</p>`,
  next: {
    'y6-sats-reasoning': `you will read charts as one part of longer problems.`,
  },
  ks3: [
    { id: 'y7-data-charts', why: `you will choose which chart shows your data best.` },
    { id: 'y8-grouped-data', why: `you will draw and read charts for data in groups.` },
  ],
  everyday: [
    { where: `Phones`, note: `Many phones show a pie chart of how you spent your screen time.` },
    { where: `Family money`, note: `A pie chart can show how a family&rsquo;s money is shared between bills, food and fun.` },
  ],
  puzzle: {
    q: `<p>Two classes make pie charts of their favourite sports. In both charts, football has a sector of 90&deg;. Class A has 20 children and Class B has 36 children. How many children chose football in each class? Does a 90&deg; sector mean the same number of children in both?</p>`,
    hint: `<p>What fraction of the whole circle is 90&deg;? Find that fraction of each class.</p>`,
    a: `<p>90&deg; is 90 &divide; 360 = 1/4 of the circle, so a quarter of each class chose football. In Class A, 20 &divide; 4 = 5 children. In Class B, 36 &divide; 4 = 9 children.</p><p>The sectors are the same size, so football is equally popular in both classes. But the numbers of children are different, because the classes are different sizes. A pie chart shows shares, so you need to know the total to find the numbers.</p>`,
  },
};
