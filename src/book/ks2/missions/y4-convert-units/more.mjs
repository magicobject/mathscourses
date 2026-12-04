// "I want to know more" panel for Changing units (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why we have so many units. A tiny seed is measured in millimetres and a long journey in kilometres. A unit that fits the job keeps the numbers a sensible size, and changing between units is done by multiplying or dividing.</p>`,
  next: {
    'y5-convert-units': `you will change between metric units and meet inches, pounds and pints.`,
  },
  ks3: [
    { id: 'y7-units-measures', why: `you will change between units with decimals and work out times in 12-hour and 24-hour clocks.` },
  ],
  everyday: [
    { where: `Cooking`, note: `A recipe may give flour in grams and milk in millilitres, and a kitchen scale shows both kilograms and grams.` },
    { where: `Travel`, note: `A road sign shows a distance in miles, but a map for walkers might show the same distance in kilometres.` },
  ],
  puzzle: {
    q: `<p>The word kilo means a thousand. So a kilometre is 1000 metres, and a kilosecond would be 1000 seconds. Is a kilosecond nearer to 1 minute, to 15 minutes or to 1 hour?</p>`,
    hint: `<p>Change each of the three times into seconds. Then see which one is nearest to 1000.</p>`,
    a: `<p>1 minute is 60 seconds. 15 minutes is 15 &times; 60 = 900 seconds. 1 hour is 60 &times; 60 = 3600 seconds. 1000 is only 100 away from 900, and it is a long way from 60 and from 3600. So a kilosecond is nearest to 15 minutes. It is really 16 minutes and 40 seconds, because 16 &times; 60 = 960 and 960 + 40 = 1000.</p>`,
  },
};
