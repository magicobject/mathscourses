// "I want to know more" panel for Standard form (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>In {term:standard-form}, for positive numbers, the index tells you the size first. A number with index 8 is bigger than any number with index 5, whatever the A part is. So {nb:1.1 &times; 10<sup>8</sup>} is bigger than {nb:9.9 &times; 10<sup>5</sup>}. You compare the indices, and only look at the A parts if the indices match.</p>
<p>The A part also shows how exact a number is. Light travels about {nb:3 &times; 10<sup>8</sup>} metres each second. The Sun is about {nb:1.5 &times; 10<sup>11</sup>} metres away. Divide the A parts and subtract the indices: {nb:1.5 &divide; 3 = 0.5} and {nb:11 &minus; 8 = 3}, so light takes about {nb:0.5 &times; 10<sup>3</sup> = 500} seconds to arrive. That is a little over 8 minutes. Both figures are rounded, so the answer is only a good estimate.</p>
<p>Writing {nb:3.20 &times; 10<sup>5</sup>} instead of {nb:3.2 &times; 10<sup>5</sup>} says something more. The extra 0 is a third {term:significant-figure}, so the number is known more exactly.</p>`,
  gcse: [
    { id: 'indices', why: 'standard form with harder calculations, adding and subtracting, and using a calculator.' },
  ],
  subjects: [
    { subject: 'Science', note: 'Scientists write the mass of an atom and the distance to a star in standard form, because ordinary numbers would need many zeros.' },
    { subject: 'Computing', note: 'A calculator or spreadsheet that shows a very large or very small answer often uses a form of standard form, such as an E followed by the index.' },
    { subject: 'Geography', note: 'The number of people in the world, and the area of an ocean, are easier to compare in standard form than with strings of zeros.' },
  ],
  puzzle: {
    q: 'The number {nb:2<sup>10</sup>} is 1,024, which is a little more than 1,000. Use this to explain why {nb:2<sup>40</sup>} is a little more than {nb:10<sup>12</sup>}. Then say how many digits {nb:2<sup>40</sup>} has when it is written out in full.',
    hint: 'Write {nb:2<sup>40</sup>} as {nb:(2<sup>10</sup>)<sup>4</sup>}. Then replace 1,024 with 1,000, and then with 1,100, to trap the answer between two numbers.',
    a: '{nb:2<sup>40</sup> = (2<sup>10</sup>)<sup>4</sup> = 1,024<sup>4</sup>}. This is a little more than {nb:1,000<sup>4</sup> = (10<sup>3</sup>)<sup>4</sup> = 10<sup>12</sup>}. It is also less than {nb:1,100<sup>4</sup>}, which a calculator gives as about {nb:1.5 &times; 10<sup>12</sup>}. So {nb:2<sup>40</sup>} is between {nb:10<sup>12</sup>} and {nb:1.5 &times; 10<sup>12</sup>}. The number {nb:10<sup>12</sup>} is a 1 followed by 12 zeros, so it has 13 digits. {nb:2<sup>40</sup>} is bigger, but less than {nb:10<sup>13</sup>}, so it also has 13 digits. A calculator gives {nb:1.1 &times; 10<sup>12</sup>} to 2 significant figures.',
  },
};
