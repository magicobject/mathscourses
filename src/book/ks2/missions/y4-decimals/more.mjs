// "I want to know more" panel for Tenths and hundredths as decimals (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why prices are written with a decimal point. A pound is split into 100 pence, so every penny is one hundredth of a pound. That is why a price has two digits after the point: one for tenths of a pound and one for hundredths.</p>`,
  next: {
    'y4-decimals-compare-round': `you will compare, order and round decimals.`,
    'y4-money': `you will add, take away and multiply amounts of money written with a decimal point.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `you will read, write and order decimals of any size.` },
  ],
  everyday: [
    { where: `Sport`, note: `A race time such as 12.43 seconds uses tenths and hundredths, so two runners can be told apart even when they finish very close together.` },
    { where: `Shopping`, note: `Petrol and food are sold by the litre and by the kilogram, and the amounts on the pump and the scales have decimal places.` },
  ],
  puzzle: {
    q: `<p>A tape measure is 2 metres long. Pip puts a mark on it every quarter of a metre, starting at 0. Dot has a different tape, also 2 metres long, with a mark every tenth of a metre, starting at 0. Pip says, &ldquo;Some of my marks are in exactly the same places as Dot&rsquo;s marks.&rdquo; Which positions, from 0 to 2 metres, have a mark on both tapes?</p>`,
    hint: `<p>Write each of Pip&rsquo;s marks as a decimal. Which of them are a whole number of tenths, with no hundredths left over?</p>`,
    a: `<p>Pip&rsquo;s marks are every quarter of a metre, so they are at 0, then 1 quarter, 2 quarters, 3 quarters, 4 quarters, and so on up to 8 quarters. Dot&rsquo;s marks are at whole numbers of tenths. A mark such as 1.75 has 7 tenths and 5 hundredths, so it falls between two of Dot&rsquo;s marks. Every second quarter mark is a half metre, which is a whole number of tenths. So the marks that match are at 0, half a metre, 1 metre, 1 and a half metres, and 2 metres. They match at every half metre.</p>`,
  },
};
