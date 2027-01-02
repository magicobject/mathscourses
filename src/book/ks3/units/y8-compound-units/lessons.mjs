// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'How fast are you going?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'The Earth turns round once a day. It is about 40,000 km round the equator. If you sit still on a beach on the equator, how fast is the Earth carrying you round?',
      options: ['About 40 km per hour', 'About 400 km per hour', 'About 1700 km per hour'],
      payoff: 'About 1700 km per hour. Speed is distance ÷ time, and 40,000 ÷ 24 is about 1667. That is faster than most passenger planes. You do not feel it, because the ground, the sea and the air all move round with you at a steady speed. Nearer the poles the speed is less.',
    },
    activity: {
      title: 'a kilometre a minute',
      steps: [
        'At 60 km per hour you go 1 km every minute. How long does 45 km take?',
        'Now do 45 km at 120, at 30 and at 90 km per hour. No calculator. Use only "how far in each minute?"',
        'Set your partner one of your own. Choose numbers that come out well.',
      ],
      listen: '60 km per hour takes 45 minutes. 120 is 2 km a minute, so 22.5 minutes. 30 is half a kilometre a minute, so 90 minutes. 90 is 1.5 km a minute, so 30 minutes. Twice the speed takes half the time.',
    },
    routes: {
      build: [
        { q: 'A bus goes 75 km in 1 hour 30 minutes. That is 1.5 hours. Work out 75 ÷ 1.5.', a: '50 km per hour' },
        { q: 'A drone flies 18 km in 20 minutes. There are three lots of 20 minutes in an hour.', a: '54 km per hour' },
        { q: 'How long does 35 km take at 14 km per hour? Work out 35 ÷ 14.', a: '2.5 hours' },
      ],
      use: [
        { q: 'A train goes 84 km in 1 hour 12 minutes. Find its average speed.', a: '70 km per hour' },
        { q: 'How far do you go in 2 hours 15 minutes at 64 km per hour?', a: '144 km' },
        { q: 'How many minutes does it take to cycle 9 km at 12 km per hour?', a: '45 minutes' },
      ],
      stretch: [
        { q: 'Which is faster, 10 metres per second or 30 km per hour?', a: '10 metres per second: it is 36 km per hour' },
        { q: 'A coach leaves at 09:40. It goes 150 km at 90 km per hour. When does it arrive?', a: '11:20' },
        { q: 'Trains 300 km apart head towards each other at 80 and 70 km per hour. When do they meet?', a: 'After 2 hours' },
      ],
    },
    notes: 'The slip to expect is 1 hour 30 minutes written as 1.3 hours. Divide the minutes by 60 every time. Let the units tell students what to do: kilometres per hour means kilometres ÷ hours. Then ask if the answer is sensible.',
  },
  {
    title: 'How heavy is air?',
    skills: [3],
    can: [3],
    hook: {
      ask: 'A classroom is 8 metres long, 7 metres wide and 3 metres high. How much does all the air in it weigh?',
      options: ['About as much as an apple', 'About as much as one student', 'As much as three students or more'],
      payoff: 'As much as three students or more. The volume is 8 × 7 × 3 = 168 cubic metres. Each cubic metre of air has a mass of about 1.2 kg. Mass is density × volume, so 1.2 × 168 is about 200 kg. Air has a very low density, but there is a lot of it.',
    },
    activity: {
      title: 'float or sink?',
      steps: [
        'On the board, mass then volume: A 45 g, 60 cm³. B 90 g, 60 cm³. C 51 g, 50 cm³. D 180 g, 200 cm³. All are solid blocks. Water has a density of 1 g per cm³.',
        'Guess which ones float. Then work out each density. A block floats if it is less dense than water.',
        'Invent a heavy block that floats and a light one that sinks. Test your partner.',
      ],
      listen: 'the densities are 0.75, 1.5, 1.02 and 0.9, so A and D float. B sinks, and so does C, but only just. D is the heaviest of all and still floats. 900 g in 1000 cm³ floats, and 3 g in 2 cm³ sinks. Mass alone tells you nothing.',
    },
    routes: {
      build: [
        { q: 'A block has mass 270 g and volume 100 cm³. Density is 270 ÷ 100.', a: '2.7 g per cm³' },
        { q: 'The density is 9 g per cm³ and the volume is 20 cm³. Mass is 9 × 20.', a: '180 g' },
        { q: 'The density is 3 g per cm³ and the mass is 84 g. Volume is 84 ÷ 3.', a: '28 cm³' },
      ],
      use: [
        { q: 'A block has mass 105 g and volume 150 cm³. Find its density.', a: '0.7 g per cm³' },
        { q: 'Oil has a density of 0.9 g per cm³. What is the mass of 500 cm³ of it?', a: '450 g' },
        { q: 'A metal has a density of 11 g per cm³. Find the volume of 165 g of it.', a: '15 cm³' },
      ],
      stretch: [
        { q: 'A solid 5 cm by 4 cm by 3 cm block has mass 150 g. Does it float in water?', a: 'No: it is 2.5 g per cm³' },
        { q: '30 cm³ of metal (8 g per cm³) is glued to 10 cm³ of plastic (1.2 g per cm³). Find the density of the whole.', a: '6.3 g per cm³' },
        { q: '1000 g of water freezes. Ice is about 0.92 g per cm³. Find its volume.', a: 'About 1087 cm³: it grows' },
      ],
    },
    notes: 'The slip to expect is thinking that heavier means denser. Ask "how many grams are packed into one cubic centimetre?" That sentence also gives the sum: grams ÷ cubic centimetres.',
  },
  {
    title: 'The dripping tap',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'A tap drips once every second. Say that 20 drips make 1 millilitre. How much water drips away in a year?',
      options: ['About a bucketful', 'About 10 baths', 'About 1000 baths'],
      payoff: 'About 10 baths. 60 drips a minute is 3 ml a minute. That is 180 ml an hour, and 4320 ml a day, or a little over 4 litres. In 365 days it is about 1577 litres. A very full bath is about 150 litres, so that is between 10 and 11 baths. A small rate for a long time makes a large amount.',
    },
    activity: {
      title: 'the sneaky shopkeeper',
      steps: [
        'Write a price for a small pack, such as 3 pens for £1.50.',
        'Your partner writes a bigger pack that looks like a bargain but is worse value.',
        'Show both to another pair. Can they choose the better one in 10 seconds, and prove it?',
      ],
      listen: '3 for £1.50 is 50p each. 5 for £2.75 looks good, but it is 55p each. 5 for £2.50 is the same value, so the trick needs a price a little above that.',
    },
    routes: {
      build: [
        { q: '600 g of nuts cost £4.80. For 100 g, work out 4.80 ÷ 6.', a: '80p' },
        { q: '6 eggs cost £1.50, so 25p each. 10 eggs cost £2.40. Which is better value?', a: '10 eggs: 24p each' },
        { q: 'A pump moves 35 litres a minute. In an hour it moves 35 × 60.', a: '2100 litres' },
      ],
      use: [
        { q: 'Which is better value, 4 kg for £5 or 7 kg for £8.40?', a: '7 kg: £1.20 against £1.25 a kg' },
        { q: 'Mo earns £76 for 8 hours. How much is that an hour?', a: '£9.50' },
        { q: 'A hose gives 18 litres a minute. How long does it take to give 405 litres?', a: '22.5 minutes' },
      ],
      stretch: [
        { q: 'Crisps are £1.20 a bag. You want 3. Which is better, "3 for 2" or "30% off"?', a: '3 for 2: £2.40 against £2.52' },
        { q: 'One tap fills a 60 litre tank in 3 minutes. Another takes 6. How long do both together take?', a: '2 minutes' },
        { q: 'A 2 litre bottle costs £3. What price makes a 1.5 litre bottle better value?', a: 'Anything under £2.25' },
      ],
    },
    notes: 'The slip to expect is dividing the wrong way round: items per pound in place of pounds per item. Both can work, but then a bigger answer is the better one. Write the unit next to every answer, and make the amounts match before you compare.',
  },
  {
    title: 'Mixed practice: the crown',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A solid crown weighs exactly the same as a lump of pure gold. Lower each one into a bowl that is full to the brim. The crown makes more water spill out. Is the crown pure gold?',
      options: ['Yes, they weigh the same', 'No, it cannot be', 'You cannot tell from this'],
      payoff: 'No, it cannot be. The water that spills out has the same volume as the thing you put in. So the crown has the same mass as the gold but a bigger volume. Density is mass ÷ volume, so the crown is less dense. All pure gold has the same density, so something less dense has been mixed in.',
    },
    deeper: {
      q: 'In question 32, the train goes half the distance at each speed. A second train goes at 60 km per hour for half of the time and 120 km per hour for the other half. What is its average speed? Over 240 km, which train arrives first, and by how long?',
      a: 'In 1 hour at each speed it goes 60 + 120 = 180 km in 2 hours, so the average is 90 km per hour. It takes 240 ÷ 90 hours, which is 2 hours 40 minutes. The first train takes 2 + 1 = 3 hours. The second arrives 20 minutes sooner, because it spends less time going slowly.',
    },
    notes: 'In question 32, do not find the middle of the two speeds: find the total distance and the total time. In question 33, work in litres and then change minutes to hours at the end. For question 34, ask how long the whole trip may take, and how much of that time he has already used.',
  },
];
