// "I want to know more" panel for Hundredths (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if the places ever run out. Dividing by 10 moves every digit one place to the right, and you can always do it again. After hundredths come thousandths, and after thousandths there are even smaller places.</p>`,
  next: {
    'y4-decimals': `you will write tenths and hundredths as decimals.`,
    'y4-convert-units': `you will change between centimetres, metres, kilometres and other units.`,
    'y5-mult-div-10': `you will multiply and divide by 10, 100 and 1000.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `you will meet decimals of any size and read, write and order them.` },
  ],
  everyday: [
    { where: `Measuring`, note: `A centimetre is one hundredth of a metre, so a ruler marked in centimetres is a ruler marked in hundredths of a metre.` },
    { where: `Money`, note: `One penny is one hundredth of a pound.` },
  ],
  puzzle: {
    q: `<p>A rope is 1 metre long. Pip cuts it into 100 equal bits. How long is each bit in centimetres? Then Pip cuts every bit into 10 equal, smaller bits. How long is each smaller bit in millimetres? How many of the smaller bits are there altogether?</p>`,
    hint: `<p>Remember that 1 centimetre is 10 millimetres. First find how many smaller bits come from one bit. Then think about all the bits.</p>`,
    a: `<p>A metre is 100 centimetres, so each of the 100 equal bits is 1 centimetre long. Cutting 1 centimetre into 10 equal parts makes bits of 1 millimetre. Each of the 100 bits gives 10 smaller bits, so there are 100 &times; 10 = 1000 smaller bits. That is why there are 1000 millimetres in a metre. Each smaller bit is one thousandth of the rope.</p>`,
  },
};
