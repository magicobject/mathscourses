// Glossary diagrams for measuring: length, mass, capacity, temperature and the units that go with them.
import {
  INK, BLUE, ORANGE, GREEN, GREY, T_ORANGE, T_GREEN, T_BLUE, T_PURPLE, WHITE,
  fig, text, line, rect, circle, poly, path, arrow,
} from './lib.mjs';

/** A measuring jug with a scale from 0 to 1000 ml, filled with water up to `millilitres`. */
function jug(label, millilitres, sideLines) {
  const yAt = (ml) => 170 - (ml / 1000) * 122;
  const leftX = (y) => 120 - (10 * (170 - y)) / 130;
  const rightX = (y) => 200 + (10 * (170 - y)) / 130;
  const waterTop = yAt(millilitres);
  let out = poly([[110, 40], [210, 40], [200, 170], [120, 170]], { fill: WHITE, width: 4 });
  out += poly([[leftX(waterTop), waterTop], [rightX(waterTop), waterTop], [200, 170], [120, 170]], { fill: T_BLUE, width: 3 });
  out += path('M210 62 C238 62 238 114 205 114', { stroke: INK, width: 5 });
  [250, 500, 750, 1000].forEach((ml) => {
    out += line(leftX(yAt(ml)), yAt(ml), leftX(yAt(ml)) + 16, yAt(ml), { width: 3 })
      + text(leftX(yAt(ml)) - 8, yAt(ml) + 5, `${ml} ml`, { size: 14, anchor: 'end' });
  });
  // The jug sits left of centre, to leave the words beside it clear of the handle and the edge.
  let words = '';
  sideLines.forEach(([line_, y, options]) => { words += text(268, y, line_, options); });
  return fig(label, `<g transform="translate(-18,0)">${out}</g>`, words);
}

/** A ruler from x to x + width at y, with the numbers 0 and up along it. */
function rulerBody(x, y, width, height) {
  return rect(x, y, width, height, { fill: T_ORANGE, width: 3.5 });
}

export const MEASURE_FIGURES = {
  length: fig(
    'A pencil lying along a ruler, with arrows showing it measured from one end to the other.',
    arrow(30, 52, 277.5, 52, { stroke: ORANGE, width: 3.5 }), arrow(277.5, 52, 30, 52, { stroke: ORANGE, width: 3.5 }),
    text(160, 40, 'length', { size: 20, fill: ORANGE }),
    poly([[30, 62], [255, 62], [277.5, 77], [255, 92], [30, 92]], { fill: T_ORANGE }),
    line(255, 62, 255, 92, { width: 3 }),
    rulerBody(26, 108, 264, 42),
    Array.from({ length: 16 }, (_, i) => line(30 + i * 16.5, 108, 30 + i * 16.5, 108 + (i % 5 === 0 ? 22 : 14), { width: 3 })).join(''),
    [0, 5, 10, 15].map((v) => text(30 + v * 16.5, 172, String(v), { size: 15 })).join(''),
    text(160, 194, 'How long something is, end to end.', { size: 14 }),
  ),

  millimetre: fig(
    'A close-up of a ruler showing one centimetre split into ten tiny equal steps, with the first step picked out.',
    rect(20, 80, 280, 40, { fill: T_ORANGE, width: 3.5 }),
    Array.from({ length: 11 }, (_, i) => line(20 + i * 28, 80, 20 + i * 28, 80 + (i === 0 || i === 10 ? 30 : i === 5 ? 24 : 16), { width: 3 })).join(''),
    text(20, 142, '0', { size: 16 }), text(300, 142, '1 cm', { size: 16 }),
    rect(20, 80, 28, 40, { fill: 'none', stroke: BLUE, width: 5 }),
    arrow(34, 58, 34, 76, { stroke: BLUE, width: 3.5 }), text(60, 52, '1 millimetre', { size: 17, anchor: 'start', fill: BLUE }),
    text(160, 176, '10 mm make 1 cm', { size: 18 }),
  ),

  kilometre: fig(
    'A long road drawn as a bar cut into equal stretches between a start flag and a finish flag, with the whole distance written underneath.',
    line(20, 40, 20, 64, { width: 4 }), poly([[20, 40], [40, 46], [20, 52]], { fill: T_GREEN }),
    line(300, 40, 300, 64, { width: 4 }), poly([[300, 40], [280, 46], [300, 52]], { fill: T_ORANGE }),
    Array.from({ length: 5 }, (_, i) => rect(20 + i * 56, 70, 56, 40, { fill: i % 2 ? T_BLUE : T_PURPLE, width: 2.5 }) + text(48 + i * 56, 96, '200 m', { size: 15 })).join(''),
    text(160, 140, '5 &#215; 200 m = 1000 m', { size: 19 }),
    text(160, 172, '= 1 kilometre (1 km)', { size: 20, fill: ORANGE }),
  ),

  mile: fig(
    'Two bars of nearly the same length, one for a distance in miles and one for a distance in kilometres.',
    rect(30, 46, 250, 36, { fill: T_ORANGE }), text(155, 71, '5 miles', { size: 20 }),
    rect(30, 104, 250, 36, { fill: T_BLUE }), text(155, 129, 'about 8 km', { size: 20 }),
    text(160, 176, 'About the same distance.', { size: 16 }),
  ),

  inch: (() => {
    const cm = 28;
    return fig(
      'A ruler with inches marked along the top edge and centimetres along the bottom edge, with the first inch picked out.',
      rulerBody(20, 70, 244, 60),
      Array.from({ length: 4 }, (_, i) => line(30 + i * cm * 2.54, 70, 30 + i * cm * 2.54, 98, { width: 3.5 }) + text(30 + i * cm * 2.54, 62, String(i), { size: 15 })).join(''),
      Array.from({ length: 9 }, (_, i) => line(30 + i * cm, 130, 30 + i * cm, 108, { width: 3 }) + text(30 + i * cm, 150, String(i), { size: 14 })).join(''),
      path(`M30 44 L30 32 L${30 + cm * 2.54} 32 L${30 + cm * 2.54} 44`, { stroke: ORANGE, width: 4 }),
      text(30 + cm * 1.27, 24, '1 inch', { size: 17, fill: ORANGE }),
      text(160, 176, '1 inch is about 2.5 cm', { size: 17 }),
      text(160, 196, 'inches on top, centimetres below', { size: 14 }),
    );
  })(),

  mass: fig(
    'A balance with a bag on one side and a weight on the other, level with each other, showing how heavy something is.',
    line(40, 78, 280, 78, { width: 6 }), line(160, 78, 160, 150, { width: 6 }), line(110, 156, 210, 156, { width: 6 }),
    line(66, 78, 28, 104, { width: 2.5 }), line(66, 78, 104, 104, { width: 2.5 }),
    line(254, 78, 216, 104, { width: 2.5 }), line(254, 78, 292, 104, { width: 2.5 }),
    rect(14, 104, 104, 42, { fill: T_ORANGE }), text(66, 132, 'sugar', { size: 18 }),
    rect(202, 104, 104, 42, { fill: T_BLUE }), text(254, 132, '1 kg', { size: 18 }),
    text(160, 186, 'Mass is how heavy something is.', { size: 15 }),
  ),

  kilogram: fig(
    'A block of mass cut into four equal pieces, each labelled in grams, adding up to one kilogram.',
    Array.from({ length: 4 }, (_, i) => rect(20 + i * 70, 50, 70, 50, { fill: i % 2 ? T_BLUE : T_PURPLE }) + text(55 + i * 70, 82, '250 g', { size: 18 })).join(''),
    text(160, 134, '4 &#215; 250 g = 1000 g', { size: 20 }),
    text(160, 170, '= 1 kilogram (1 kg)', { size: 20, fill: ORANGE }),
  ),

  capacity: jug(
    'A measuring jug with a scale in millilitres up the side and water in it, showing how much a container can hold.',
    500, [['capacity', 76, { size: 20, fill: ORANGE }], ['how much a', 100, { size: 14 }], ['container', 120, { size: 14 }], ['can hold', 140, { size: 14 }]],
  ),

  litre: jug(
    'A measuring jug filled right up to the top mark of its scale in millilitres.',
    1000, [['1 litre', 76, { size: 20, fill: ORANGE }], ['= 1000 ml', 108, { size: 16 }]],
  ),

  millilitre: fig(
    'A spoon with a small amount of liquid in it, beside a note about how many of these make a litre.',
    path('M158 102 Q214 108 284 60', { stroke: INK, width: 8 }),
    path('M52 100 A54 40 0 0 0 160 100 Z', { fill: T_BLUE, width: 4 }),
    text(106, 126, 'liquid', { size: 14 }),
    text(236, 140, 'about 5 ml', { size: 20, fill: ORANGE }),
    text(160, 176, '1000 ml make 1 litre', { size: 17 }),
  ),

  pint: fig(
    'A milk bottle with milk in it, with a note about how much it holds.',
    rect(124, 72, 72, 100, { fill: WHITE, width: 4, rx: 10 }), rect(124, 104, 72, 68, { fill: T_BLUE, width: 4, rx: 10 }),
    rect(142, 40, 36, 34, { fill: WHITE, width: 4 }), rect(138, 32, 44, 12, { fill: T_ORANGE, width: 3.5, rx: 3 }),
    text(262, 86, '1 pint', { size: 22, fill: ORANGE }), text(262, 114, 'about 570 ml', { size: 15 }),
    text(60, 100, 'imperial', { size: 15 }), text(60, 120, 'unit', { size: 15 }),
  ),

  'pound-weight': fig(
    'A jar of jam with a lid and a label, beside a note about how heavy it is.',
    rect(112, 58, 96, 18, { fill: T_ORANGE, width: 4, rx: 4 }), rect(116, 76, 88, 90, { fill: T_PURPLE, width: 4, rx: 12 }),
    rect(130, 100, 60, 38, { fill: WHITE, width: 3 }), text(160, 125, '450 g', { size: 17 }),
    text(262, 96, '1 pound', { size: 22, fill: ORANGE }), text(262, 122, 'about 450 g', { size: 15 }),
    text(60, 100, 'imperial', { size: 15 }), text(60, 120, 'unit', { size: 15 }),
  ),

  imperial: fig(
    'A small table of older imperial units, sorted into length, mass and capacity.',
    [['Length', 'inch, foot, mile'], ['Mass', 'pound'], ['Capacity', 'pint']].map(([kind, units], i) => rect(14, 30 + i * 46, 100, 40, { fill: T_PURPLE })
      + text(64, 56 + i * 46, kind, { size: 17 }) + rect(114, 30 + i * 46, 192, 40, { fill: T_ORANGE }) + text(210, 56 + i * 46, units, { size: 17 })).join(''),
    text(160, 186, 'An older system of measuring.', { size: 15 }),
  ),

  metric: fig(
    'A small table of metric units, sorted into length, mass and capacity, with a note that each unit is a set number of times another.',
    [['Length', 'mm  cm  m  km'], ['Mass', 'g  kg'], ['Capacity', 'ml  l']].map(([kind, units], i) => rect(14, 30 + i * 46, 100, 40, { fill: T_PURPLE })
      + text(64, 56 + i * 46, kind, { size: 17 }) + rect(114, 30 + i * 46, 192, 40, { fill: T_GREEN }) + text(210, 56 + i * 46, units, { size: 17 })).join(''),
    text(160, 188, 'Units change by 10, 100 or 1000.', { size: 15 }),
  ),

  convert: fig(
    'A length in one unit on the left and the same length in a smaller unit on the right, joined by arrows that multiply and divide.',
    rect(20, 56, 90, 54, { fill: T_BLUE }), text(65, 92, '6 km', { size: 24 }),
    rect(210, 56, 90, 54, { fill: T_GREEN }), text(255, 92, '6000 m', { size: 22 }),
    arrow(116, 72, 204, 72, { stroke: ORANGE, width: 4 }), text(160, 62, '&#215; 1000', { size: 17, fill: ORANGE }),
    arrow(204, 98, 116, 98, { stroke: BLUE, width: 4 }), text(160, 124, '&#247; 1000', { size: 17, fill: BLUE }),
    text(160, 170, 'The amount stays the same,', { size: 16 }), text(160, 192, 'only the unit changes.', { size: 16 }),
  ),

  temperature: (() => {
    const yAt = (degrees) => 150 - degrees * 2.75;
    return fig(
      'A thermometer with a scale of degrees up the side and a coloured column rising to a level, with notes about cold and warm days.',
      rect(94, 22, 28, 136, { fill: WHITE, width: 4, rx: 14 }), circle(108, 164, 20, { fill: ORANGE, stroke: INK, width: 4 }),
      rect(102, yAt(20), 12, 150 - yAt(20) + 4, { fill: ORANGE, width: 0 }),
      [0, 10, 20, 30, 40].map((d) => line(124, yAt(d), 138, yAt(d), { width: 3 }) + text(146, yAt(d) + 5, String(d), { size: 15, anchor: 'start' })).join(''),
      text(255, yAt(0) + 5, 'water freezes', { size: 15 }), text(255, yAt(20) + 5, 'a warm day', { size: 15 }),
      line(166, yAt(0), 196, yAt(0), { stroke: GREY, width: 2 }), line(166, yAt(20), 196, yAt(20), { stroke: GREY, width: 2 }),
      text(240, 190, 'measured in degrees', { size: 14 }),
    );
  })(),
};
