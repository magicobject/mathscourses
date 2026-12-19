// Glossary diagrams for telling the time, calendars and timetables.
import {
  INK, BLUE, ORANGE, GREEN, PURPLE, GREY, T_ORANGE, T_GREEN, T_BLUE, T_PURPLE, WHITE,
  fig, text, line, rect, circle, dot, poly, path, arrow,
} from './lib.mjs';
import { clockFace } from './angles.mjs';

const SKY = INK;

/** A tiny four-point star (a diamond with pinched sides) for the night sky. */
function star(x, y, size) {
  return poly([[x, y - size], [x + size * 0.35, y - size * 0.35], [x + size, y], [x + size * 0.35, y + size * 0.35], [x, y + size], [x - size * 0.35, y + size * 0.35], [x - size, y], [x - size * 0.35, y - size * 0.35]], { fill: WHITE, stroke: WHITE, width: 1 });
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const TIME_FIGURES = {
  'analogue-clock': fig(
    'A round clock face with the numbers 1 to 12 round the edge, a short hand and a long hand, each named.',
    clockFace(105, 100, 76, 305, 60, { hourColour: ORANGE, minuteColour: BLUE }),
    text(255, 70, 'short hand', { size: 16, fill: ORANGE }), text(255, 92, 'hour hand', { size: 14 }),
    text(255, 130, 'long hand', { size: 16, fill: BLUE }), text(255, 152, 'minute hand', { size: 14 }),
  ),

  'hour-hand': fig(
    'A clock face with the short hand coloured and named, and the long hand pointing straight up.',
    clockFace(105, 100, 76, 120, 0, { hourColour: ORANGE, minuteColour: GREY }),
    text(255, 80, 'hour hand', { size: 20, fill: ORANGE }), text(255, 106, 'the short hand', { size: 15 }), text(255, 128, 'shows the hour', { size: 15 }),
  ),

  'minute-hand': fig(
    'A clock face with the long hand coloured and named, and the short hand between two numbers.',
    clockFace(105, 100, 76, 105, 180, { hourColour: GREY, minuteColour: BLUE }),
    text(255, 80, 'minute hand', { size: 20, fill: BLUE }), text(255, 106, 'the long hand', { size: 15 }), text(255, 128, 'counts minutes', { size: 15 }),
  ),

  'digital-clock': fig(
    'A digital clock showing the time as numbers, with the hours and the minutes named underneath.',
    rect(40, 30, 240, 100, { fill: INK, width: 0, rx: 14 }),
    text(160, 108, '8:25', { size: 72, fill: WHITE }),
    arrow(110, 172, 110, 138, { stroke: ORANGE, width: 3.5 }), text(110, 192, 'hours', { size: 16, fill: ORANGE }),
    arrow(210, 172, 210, 138, { stroke: BLUE, width: 3.5 }), text(210, 192, 'minutes', { size: 16, fill: BLUE }),
  ),

  'twenty-four-hour-clock': fig(
    'A table matching times on the 12-hour clock with the same times on the 24-hour clock, using a.m. and p.m. on one side.',
    text(98, 30, '12-hour', { size: 16 }), text(236, 30, '24-hour', { size: 16 }),
    [['9:00 a.m.', '09:00'], ['12 noon', '12:00'], ['3:30 p.m.', '15:30'], ['11:00 p.m.', '23:00']].map(([a, b], i) => rect(22, 42 + i * 34, 152, 30, { fill: T_BLUE, width: 2.5 })
      + rect(196, 42 + i * 34, 102, 30, { fill: T_ORANGE, width: 2.5 })
      + text(98, 64 + i * 34, a, { size: 17 }) + text(247, 64 + i * 34, b, { size: 19 })
      + arrow(176, 57 + i * 34, 194, 57 + i * 34, { stroke: INK, width: 2.5, head: 8 })).join(''),
    text(160, 194, 'The hours count from 00 to 23.', { size: 15 }),
  ),

  noon: fig(
    'A bright sun high in the sky above the ground, beside the time twelve o clock written in numbers.',
    rect(10, 150, 300, 36, { fill: T_GREEN, width: 0, rx: 6 }),
    circle(100, 82, 28, { fill: T_ORANGE, stroke: ORANGE, width: 4 }),
    Array.from({ length: 8 }, (_, i) => { const a = i * 45; return line(100 + 38 * Math.cos((a * Math.PI) / 180), 82 - 38 * Math.sin((a * Math.PI) / 180), 100 + 52 * Math.cos((a * Math.PI) / 180), 82 - 52 * Math.sin((a * Math.PI) / 180), { stroke: ORANGE, width: 4 }); }).join(''),
    text(240, 92, '12:00', { size: 40 }), text(240, 126, 'noon', { size: 24, fill: ORANGE }),
    text(160, 174, 'the middle of the day', { size: 16 }),
  ),

  midnight: fig(
    'A night sky with a crescent moon and stars, beside the time twelve o clock written in numbers.',
    rect(10, 12, 300, 176, { fill: SKY, width: 0, rx: 12 }),
    circle(96, 90, 38, { fill: WHITE, stroke: WHITE, width: 1 }), circle(112, 78, 34, { fill: SKY, stroke: SKY, width: 1 }),
    star(170, 44, 11), star(50, 40, 8), star(60, 150, 9), star(176, 140, 8),
    text(246, 98, '12:00', { size: 40, fill: WHITE }), text(246, 132, 'midnight', { size: 22, fill: WHITE }), text(246, 156, '(00:00)', { size: 18, fill: WHITE }),
    text(160, 176, 'the middle of the night', { size: 15, fill: WHITE }),
  ),

  duration: fig(
    'A time line with a start time and an end time, and a bracket over the stretch between them.',
    line(40, 112, 280, 112, { width: 4 }),
    [[40, '4:00'], [88, '4:15'], [136, '4:30'], [184, '4:45'], [232, '5:00'], [280, '5:15']].map(([x, label]) => line(x, 102, x, 122, { width: 3.5 }) + text(x, 144, label, { size: 16 })).join(''),
    path('M40 88 L40 70 L280 70 L280 88', { stroke: ORANGE, width: 5 }),
    text(160, 54, 'duration', { size: 22, fill: ORANGE }),
    text(160, 180, 'How long something takes,', { size: 15 }), text(160, 198, 'from start to end.', { size: 15 }),
  ),

  calendar: (() => {
    const weeks = [[null, 1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11, 12, 13], [14, 15, 16, 17, 18, 19, 20], [21, 22, 23, 24, 25, 26, 27], [28, 29, 30, null, null, null, null]];
    return fig(
      'A month on a calendar: the names of the days across the top and the dates in rows, one row for each week, with one week row coloured in.',
      rect(20, 104, 280, 26, { fill: T_ORANGE, width: 0 }),
      WEEKDAYS.map((name, i) => rect(20 + i * 40, 28, 40, 24, { fill: T_PURPLE, width: 2 }) + text(40 + i * 40, 46, name, { size: 14 })).join(''),
      weeks.map((week, row) => week.map((day, i) => rect(20 + i * 40, 52 + row * 26, 40, 26, { width: 1.5, stroke: GREY })
        + (day === null ? '' : text(40 + i * 40, 71 + row * 26, String(day), { size: 15 }))).join('')).join(''),
      text(160, 20, 'One month', { size: 16 }),
    );
  })(),

  'leap-year': fig(
    'Four years in a row: three ordinary years and then a leap year with one extra day, shown as a bigger number of days.',
    [0, 1, 2, 3].map((i) => text(46 + i * 76, 38, i === 3 ? 'leap year' : `year ${i + 1}`, { size: 14, fill: i === 3 ? ORANGE : INK })
      + rect(10 + i * 76, 46, 72, 62, { fill: i === 3 ? T_ORANGE : T_BLUE, width: i === 3 ? 5 : 3 })
      + text(46 + i * 76, 84, i === 3 ? '366' : '365', { size: 26 }) + text(46 + i * 76, 102, 'days', { size: 14 })).join(''),
    text(160, 142, 'The extra day is 29 February.', { size: 17, fill: ORANGE }),
    text(160, 172, 'A leap year comes round every 4 years.', { size: 15 }),
  ),

  timetable: fig(
    'A table of the times a bus leaves from three stops, with the name of each stop on the left and the times across.',
    text(160, 24, 'Bus timetable', { size: 16 }),
    [['Town centre', '09:20', '09:50', '10:20'], ['Library', '09:30', '10:00', '10:30'], ['School', '09:45', '10:15', '10:45']].map((row, r) => row.map((cell, c) => (c === 0
      ? rect(12, 36 + r * 38, 100, 36, { fill: T_PURPLE, width: 2.5 }) + text(62, 60 + r * 38, cell, { size: 14 })
      : rect(112 + (c - 1) * 66, 36 + r * 38, 66, 36, { fill: r === 0 ? T_ORANGE : T_BLUE, width: 2.5 }) + text(145 + (c - 1) * 66, 60 + r * 38, cell, { size: 16 }))).join('')).join(''),
    text(160, 176, 'A list of when things happen.', { size: 16 }),
  ),
};
