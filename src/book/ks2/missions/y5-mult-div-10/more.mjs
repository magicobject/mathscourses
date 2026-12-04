// "I want to know more" panel for Multiplying and dividing by 10, 100 and 1000 (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we count in tens. Some people think it is because we have ten fingers. Our number system has places that are each ten times bigger than the one before, and that is why multiplying by 10 moves every digit one place along.</p>`,
  next: {
    'y5-convert-units': `metric units go up in tens, hundreds and thousands, so you will use these skills to change one unit into another.`,
    'y6-decimals': `you will multiply and divide decimals in more ways.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `you will use the places after the decimal point with confidence.` },
  ],
  everyday: [
    { where: `Money`, note: `There are 100 pence in a pound, so changing pounds to pence means multiplying by 100.` },
    { where: `Distance`, note: `There are 1000 metres in a kilometre, so a 3 km walk is 3000 m.` },
  ],
  puzzle: {
    q: `<p>A sheet of paper is about 0.1 mm thick. How tall is a pile of 1000 sheets? Give your answer in millimetres, and then in centimetres.</p>`,
    hint: `<p>The thickness of 1000 sheets is the thickness of one sheet multiplied by 1000. For centimetres, remember how many millimetres make 1 centimetre.</p>`,
    a: `<p>The pile is about 100 mm tall, which is about 10 cm. Multiplying 0.1 by 1000 moves each digit three places to the left, which gives 100. There are 10 mm in 1 cm, so 100 mm &divide; 10 = 10 cm. The answer is only about right, because real paper is not always exactly 0.1 mm thick.</p>`,
  },
};
