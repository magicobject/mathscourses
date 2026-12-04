// "I want to know more" panel for The 3, 4 and 8 times tables (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why 3 &times; 8 and 8 &times; 3 have the same answer. Picture 3 rows with 8 dots in each row. Turn the picture on its side and you see 8 rows with 3 dots in each row. It is the same dots, so it is the same total. A fact you know one way round, you know the other way round too.</p>`,
  next: {
    'y3-mult-2-by-1': `you will use your tables to multiply bigger numbers.`,
    'y3-charts': `tables help you draw a pictogram where each picture stands for more than one.`,
    'y4-tables-to-12': `you will learn the rest of the tables, up to 12.`,
  },
  ks3: [
    { id: 'y7-factors-primes', why: `you will meet factors, the numbers that fit exactly into another number.` },
  ],
  everyday: [
    { where: `Bikes and cars`, note: `A car has 4 wheels, so 5 cars have 20 wheels.` },
    { where: `Sharing`, note: `If you know that 4 &times; 8 = 32, you know that 32 sweets can be shared equally between 4 children.` },
  ],
  puzzle: {
    q: `<p>Pick any two numbers from the 8 times table and add them, such as 24 and 32. Is the answer in the 8 times table too? Try some more pairs. Then try pairs from the 3 times table. Can you explain why it works?</p>`,
    hint: `<p>Say each number as a number of lots of 8. What do you get when you put the lots together?</p>`,
    a: `<p>24 + 32 = 56, and 56 = 7 &times; 8, so the answer is in the 8 times table. Other pairs work too: 16 + 40 = 56, and 8 + 64 = 72, which is 9 &times; 8. It is the same in the 3 times table: 12 + 21 = 33, which is 11 &times; 3. Here is why. 24 is 3 lots of 8 and 32 is 4 lots of 8. Put the lots together and you have 7 lots of 8. Any two numbers from a times table are lots of the same number, so the total is more lots of that number. Taking away works in the same way: 40 &minus; 16 = 24, which is also in the 8 times table.</p>`,
  },
};
