// What every new numeric question in the shapes, time/units and counting sections must have as its key and as its
// wrong-answer slips. Each value is worked out here from the numbers in the question (clock arithmetic, exact
// counting by listing, and so on) and never copied from the page: test-unit/book-shapes-time-counting.test.mjs
// compares the page against this file.
//
// find     a phrase that is in exactly one question of the page (after the tags and entities are removed)
// mode     value | exact, as on the page
// key      what data-answers must list (a number, a string or an array of accepted forms)
// slips    what each wrong-answer message (data-if) must list; `because` says which slip it is
// choice   (multiple choice) the words of the one correct option

// ---------- clock helpers (whole minutes since midnight) ----------
const minutesOf = (hours, minutes) => hours * 60 + minutes;
const fromMinutes = (total) => {
  const wrapped = ((total % 1440) + 1440) % 1440;
  return { hours: Math.floor(wrapped / 60), minutes: wrapped % 60 };
};
const pad = (value) => String(value).padStart(2, '0');
/** The ways a student may write a 24-hour time: 08:20, 0820, 8:20, 820. */
export const clockForms = (hours, minutes) => {
  const padded = [`${pad(hours)}:${pad(minutes)}`, `${pad(hours)}${pad(minutes)}`];
  return hours < 10 ? [...padded, `${hours}:${pad(minutes)}`, `${hours}${pad(minutes)}`] : padded;
};
const clockAfter = (hours, minutes, plusMinutes) => {
  const { hours: h, minutes: m } = fromMinutes(minutesOf(hours, minutes) + plusMinutes);
  return clockForms(h, m);
};
/** Whole minutes from one 24-hour time to a later one, over midnight if need be. */
const minutesBetween = (fromHours, fromMinutes_, toHours, toMinutes) =>
  (minutesOf(toHours, toMinutes) - minutesOf(fromHours, fromMinutes_) + 1440) % 1440;
const roundTo = (value, places) => Number(value.toFixed(places));
// A slip typed to more than one number of places is accepted at each of them: 27.7, 27.69 and 27.692.
const spread = (value, placesList) => placesList.map((places) => roundTo(value, places));

// ---------- counting helpers (exact, by listing) ----------
/** Every code of `length` symbols from `symbols`, optionally with no symbol used twice, filtered by `allowed`. */
const countCodes = (symbols, length, { repeats = true, allowed = () => true } = {}) => {
  let count = 0;
  const walk = (prefix) => {
    if (prefix.length === length) { if (allowed(prefix)) count += 1; return; }
    for (const symbol of symbols) {
      if (!repeats && prefix.includes(symbol)) continue;
      walk([...prefix, symbol]);
    }
  };
  walk([]);
  return count;
};
const digits = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// ---------- the timetable on the page (24-hour times, minutes after midnight) ----------
const BUS_LEGS = { stationToMarket: 18, marketToHospital: 18, hospitalToCollege: 23 };
const STATION_DEPARTURES = [minutesOf(7, 50), minutesOf(8, 20), minutesOf(9, 5)];
const stopTime = (departure, ...legs) => departure + legs.reduce((sum, leg) => sum + leg, 0);

export const SPEC = {
  // =========================== shapes-angles ===========================
  'shapes-angles': [
    { id: 'sq1', find: 'equal in length and bisect each other, but they do not cross', mode: 'value', key: () => 2, slips: [
      { because: 'a square has four', value: () => 4 }, { because: 'no lines at all', value: () => 0 }] },
    { id: 'sq2', find: 'bisect each other, and it has no lines of symmetry', mode: 'value', key: () => 2, slips: [
      { because: 'no rotational symmetry (order 1)', value: () => 1 }, { because: 'the order of a square', value: () => 4 }] },
    { id: 'sq3', find: 'true for a rectangle that is not a square, but not true for a rhombus', choice: 'They are equal in length' },
    { id: 'sq4', find: 'always has four equal sides', choice: 'A rhombus' },
    { id: 'sq5', find: 'exactly one line of symmetry and exactly one pair of equal opposite angles', choice: 'A kite' },
    { id: 'sq6', find: 'lengths of the two diagonals add up to 38 cm', mode: 'value', key: () => (38 - 2 * 12) / 2, slips: [
      { because: 'only AP taken from the total', value: () => 38 - 12 }, { because: 'the whole of BD', value: () => 38 - 2 * 12 },
      { because: 'AP taken away once, then halved', value: () => (38 - 12) / 2 }] },
    { id: 'sq7', find: 'pairs of parallel sides does a trapezium', mode: 'value', key: () => 1, slips: [
      { because: 'two pairs, as in a parallelogram', value: () => 2 }, { because: 'no parallel sides', value: () => 0 }] },
    { id: 'sq8', find: 'How many of the six always have four right angles', mode: 'value',
      key: () => ['square', 'rectangle'].length,
      slips: [{ because: 'a rhombus counted as having right angles', value: () => ['square', 'rectangle', 'rhombus'].length },
        { because: 'every shape with equal or parallel sides', value: () => ['square', 'rectangle', 'rhombus', 'parallelogram'].length }] },
    // angles in the special quadrilaterals
    { id: 'qa1', find: 'In parallelogram ABCD, angle DAB = 68', mode: 'value', key: () => 180 - 68, slips: [
      { because: 'the opposite angle, not the next one', value: () => 68 }, { because: 'taken from 90', value: () => 90 - 68 },
      { because: 'taken from 360', value: () => 360 - 68 }] },
    { id: 'qa2', find: 'In parallelogram ABCD, angle ABC = 123', mode: 'value', key: () => 123, slips: [
      { because: 'the angle next to it', value: () => 180 - 123 }, { because: 'taken from 360', value: () => 360 - 123 }] },
    { id: 'qa3', find: 'rhombus ABCD, angle DAB = 54', mode: 'value', key: () => 180 - 54, slips: [
      { because: 'the same angle, as if it were opposite', value: () => 54 }, { because: 'a rhombus read as having right angles', value: () => 90 }, { because: 'taken from 90', value: () => 90 - 54 },
      { because: 'taken from 360', value: () => 360 - 54 }] },
    { id: 'qa4', find: 'Angle DAB of the rhombus ABCD is 70', mode: 'value',
      // the diagonal AC halves angle A, the diagonals cross at 90 degrees, so ABP = 180 - 90 - 70/2
      key: () => 180 - 90 - 70 / 2, slips: [
        { because: 'angle BAP, half of the angle at A', value: () => 70 / 2 }, { because: 'the whole angle at B', value: () => 180 - 70 },
        { because: 'taken from 90 without halving', value: () => 90 - 70 }] },
    { id: 'qa5', find: 'angle at A is 110', mode: 'value', key: () => (360 - 110 - 50) / 2, slips: [
      { because: 'angles B and D together', value: () => 360 - 110 - 50 }, { because: 'angles A and C together', value: () => 110 + 50 }] },
    { id: 'qa6', find: 'angle at A is 90', mode: 'value', key: () => 360 - 90 - 2 * 105, slips: [
      { because: 'only one of the equal angles taken away', value: () => 360 - 90 - 105 }, { because: 'taken from 180', value: () => 180 - 105 }] },
    { id: 'qa7', find: 'isosceles trapezium ABCD has AB parallel to DC', mode: 'value', key: () => 180 - 72, slips: [
      { because: 'the equal angle at the other end of the same parallel side', value: () => 72 },
      { because: 'taken from 90', value: () => 90 - 72 }, { because: 'taken from 360', value: () => 360 - 72 }] },
    { id: 'qa8', find: 'angle A = 3x and angle B = 2x', mode: 'value',
      // adjacent angles add to 180, so 5x = 180, x = 36 and angle A = 3x
      key: () => 3 * (180 / (3 + 2)), slips: [
        { because: 'angle B', value: () => 2 * (180 / (3 + 2)) }, { because: 'x', value: () => 180 / (3 + 2) },
        { because: 'the sum of the two angles', value: () => 180 }] },
    // flip it
    { id: 'qf1', find: 'two pairs of parallel sides. Its diagonals are different lengths', choice: 'A parallelogram' },
    { id: 'qf2', find: 'exactly one pair of parallel sides and no line of symmetry', choice: 'A trapezium' },
    { id: 'qf3', find: 'In triangle ABP, angle APB is 90', mode: 'value', key: () => 2 * 32, slips: [
      { because: 'half the angle at A', value: () => 32 }, { because: 'the third angle of the small triangle', value: () => 180 - 90 - 32 },
      { because: 'taken from 180', value: () => 180 - 32 }] },
    { id: 'qf4', find: 'How many of its four angles are 108', mode: 'value',
      key: () => [72, 108, 72, 108].filter((angle) => angle === 108).length, slips: [
        { because: 'only the one next to the 72', value: () => 1 }, { because: 'all but the 72', value: () => 3 }] },
    { id: 'qf5', find: 'kite has a perimeter of 56 cm', mode: 'value', key: () => (56 - 2 * 20) / 2, slips: [
      { because: 'both short sides together', value: () => 56 - 2 * 20 }, { because: 'only one long side taken away', value: () => 56 - 20 },
      { because: 'half the perimeter', value: () => 56 / 2 }] },
    { id: 'qf6', find: 'rhombus has a perimeter of 52 cm', mode: 'value', key: () => 52 / 4, slips: [
      { because: 'multiplied by 4', value: () => 52 * 4 }, { because: 'half the perimeter', value: () => 52 / 2 }] },
  ],

  // =========================== compound-measures ===========================
  'compound-measures': [
    { id: 'tc1', find: 'Write 6:15 pm as a 24-hour', mode: 'exact', key: () => clockForms(6 + 12, 15), slips: [
      { because: 'pm read as am', value: () => clockForms(6, 15) }] },
    { id: 'tc2', find: 'Write 12:05 am', mode: 'exact', key: () => clockForms(0, 5), slips: [
      { because: '12 am read as 12 pm', value: () => clockForms(12, 5) }, { because: 'hour 24', value: () => [`24:05`, '2405'] }] },
    { id: 'tc3', find: 'Which of these is 20:45', choice: '8:45 pm' },
    { id: 'tc4', find: 'Which of these is the same time as 12:30 pm', choice: '12:30' },
    { id: 'tc5', find: 'Write 3:07 pm as a 24-hour', mode: 'exact', key: () => clockForms(3 + 12, 7), slips: [
      { because: 'pm read as am', value: () => clockForms(3, 7) }, { because: '1 pm hour', value: () => clockForms(13, 7) }] },
    { id: 'tc6', find: 'Write 11:45 pm as a 24-hour', mode: 'exact', key: () => clockForms(11 + 12, 45), slips: [
      { because: 'pm read as am', value: () => clockForms(11, 45) }] },
    { id: 'tc7', find: 'Write 00:40 as a 12-hour time', choice: '12:40 am' },
    // durations and decimal hours
    { id: 'td1', find: 'A film starts at 14:35 and ends at 16:10', mode: 'value', key: () => minutesBetween(14, 35, 16, 10), slips: [
      { because: 'minutes taken the wrong way round', value: () => 2 * 60 + (35 - 10) }, { because: '100 minutes to the hour', value: () => 1610 - 1435 }] },
    { id: 'td2', find: 'leaves at 22:50 and arrives at 01:20', mode: 'value', key: () => minutesBetween(22, 50, 1, 20), slips: [
      { because: 'only the part before midnight', value: () => minutesBetween(22, 50, 0, 0) }, { because: 'only the part after midnight', value: () => minutesBetween(0, 0, 1, 20) }] },
    { id: 'td3', find: 'unpaid break of 45 minutes', mode: 'value', key: () => (minutesBetween(7, 15, 15, 45) - 45) / 60, slips: [
      { because: 'the break not taken off', value: () => minutesBetween(7, 15, 15, 45) / 60 },
      { because: '7 hours 45 written as 7.45', value: () => 7 + 45 / 100 },
      { because: '45 minutes taken off as 0.45 hours', value: () => roundTo(minutesBetween(7, 15, 15, 45) / 60 - 0.45, 2) }] },
    { id: 'td4', find: 'Write 4 hours 36 minutes as a number of hours', mode: 'value', key: () => 4 + 36 / 60, slips: [
      { because: 'minutes written straight after the point', value: () => 4 + 36 / 100 }] },
    { id: 'td5', find: 'How many minutes are there in 1.7 hours', mode: 'value', key: () => 1.7 * 60, slips: [
      { because: '0.7 read as 70 minutes', value: () => 1 * 60 + 70 }, { because: 'multiplied by 100', value: () => 1.7 * 100 }] },
    { id: 'td6', find: 'cyclist rides 27 km in 1 hour 48 minutes', mode: 'value', key: () => 27 / (60 + 48) * 60, slips: [
      { because: '1 hour 48 written as 1.48 hours', value: () => spread(27 / 1.48, [1, 2]) }, { because: 'multiplied instead of divided', value: () => 27 * 1.8 }] },
    { id: 'td7', find: 'A bus travels 70 miles in 2 hours 20 minutes', mode: 'value', key: () => 70 / ((2 * 60 + 20) / 60), slips: [
      { because: '2 hours 20 written as 2.2 hours', value: () => spread(70 / 2.2, [1, 2, 3]) }, { because: 'minutes ignored', value: () => 70 / 2 }] },
    { id: 'td8', find: 'Which of these is the same as 0.9 hours', choice: '54 minutes' },
    // timetables
    { id: 'tt1', find: 'Bus 2 take to go from the Station to the College', mode: 'value',
      key: () => stopTime(minutesOf(8, 20), BUS_LEGS.stationToMarket, BUS_LEGS.marketToHospital, BUS_LEGS.hospitalToCollege) - minutesOf(8, 20), slips: [
        { because: 'times subtracted as decimals', value: () => 919 - 820 }] },
    { id: 'tt2', find: 'latest bus from the Station that gets her there before 09:00', mode: 'exact',
      key: () => { const latest = STATION_DEPARTURES.filter((d) => stopTime(d, BUS_LEGS.stationToMarket, BUS_LEGS.marketToHospital) < minutesOf(9, 0)).at(-1); return clockForms(Math.floor(latest / 60), latest % 60); },
      slips: [
        { because: 'the arrival time at the Hospital', value: () => clockForms(...[8, 56]) },
        { because: 'an earlier bus', value: () => clockForms(7, 50) }, { because: 'the next bus, which is too late', value: () => clockForms(9, 5) }] },
    { id: 'tt3', find: 'Dev arrives at the Station at 08:39', mode: 'value',
      key: () => { const next = STATION_DEPARTURES.find((d) => d >= minutesOf(8, 39)); return next - minutesOf(8, 39); },
      slips: [{ because: 'time since the bus before', value: () => minutesOf(8, 39) - STATION_DEPARTURES.filter((d) => d < minutesOf(8, 39)).at(-1) }] },
    { id: 'tt4', find: 'running 12 minutes late', mode: 'exact',
      key: () => { const due = stopTime(STATION_DEPARTURES[2], BUS_LEGS.stationToMarket, BUS_LEGS.marketToHospital, BUS_LEGS.hospitalToCollege); return clockAfter(Math.floor(due / 60), due % 60, 12); },
      slips: [{ because: '12 minutes early', value: () => { const due = stopTime(STATION_DEPARTURES[2], BUS_LEGS.stationToMarket, BUS_LEGS.marketToHospital, BUS_LEGS.hospitalToCollege); return clockAfter(Math.floor(due / 60), due % 60, -12); } }] },
    { id: 'tt5', find: 'A tram runs every 15 minutes', mode: 'value',
      key: () => { let trams = 0; for (let t = minutesOf(6, 0); t <= minutesOf(23, 45); t += 15) trams += 1; return trams; }, slips: [
        { because: 'the gaps between trams, not the trams', value: () => (minutesOf(23, 45) - minutesOf(6, 0)) / 15 },
        { because: 'whole hours times 4', value: () => 17 * 4 }] },
    { id: 'tt6', find: 'connecting bus leaves at 11:05', mode: 'exact', key: () => clockAfter(11, 5, 55), slips: [
      { because: 'minutes passing 59', value: () => ['11:60', '1160'] }] },
    // metric and imperial
    { id: 'mi1', find: '14 inches', mode: 'value', key: () => 14 * 2.5, slips: [{ because: 'divided instead of multiplied', value: () => roundTo(14 / 2.5, 1) }] },
    { id: 'mi2', find: 'road sign shows 40 miles', mode: 'value', key: () => 40 * 1.6, slips: [{ because: 'divided instead of multiplied', value: () => 40 / 1.6 }] },
    { id: 'mi3', find: 'cyclist rides 72 km', mode: 'value', key: () => 72 / 1.6, slips: [{ because: 'multiplied instead of divided', value: () => roundTo(72 * 1.6, 1) }] },
    { id: 'mi4', find: 'parcel has a mass of 15 kg', mode: 'value', key: () => 15 * 2.2, slips: [
      { because: 'divided instead of multiplied', value: () => spread(15 / 2.2, [1, 2, 3]) }, { because: 'added instead of multiplied', value: () => roundTo(15 + 2.2, 1) }] },
    { id: 'mi5', find: 'tank holds 54 litres', mode: 'value', key: () => 54 / 4.5, slips: [
      { because: 'multiplied instead of divided', value: () => 54 * 4.5 }, { because: 'added instead of divided', value: () => 54 + 4.5 }] },
    { id: 'mi6', find: 'recipe needs 6 ounces', mode: 'value', key: () => 6 * 28, slips: [
      { because: 'divided instead of multiplied', value: () => spread(6 / 28, [2, 3, 4]) }, { because: 'added instead of multiplied', value: () => 6 + 28 }] },
    { id: 'mi7', find: 'Which is longer, 5 miles or 7 km', choice: '5 miles is longer' },
    { id: 'mi8', find: 'runner runs 5 miles every day for 4 days', mode: 'value', key: () => 5 * 4 * 1.6, slips: [
      { because: 'miles never converted', value: () => 5 * 4 }, { because: 'divided instead of multiplied', value: () => (5 * 4) / 1.6 }] },
    // flip it
    { id: 'tf1', find: 'film ends at 21:35 and lasts 115 minutes', mode: 'exact', key: () => clockAfter(21, 35, -115), slips: [
      { because: 'the length added on', value: () => clockAfter(21, 35, 115) }, { because: '115 minutes read as 1 hour 15 minutes', value: () => clockAfter(21, 35, -75) }] },
    { id: 'tf2', find: 'car travels at 60 mph for 1 hour 24 minutes', mode: 'value', key: () => 60 * ((1 * 60 + 24) / 60), slips: [
      { because: '1 hour 24 written as 1.24 hours', value: () => roundTo(60 * 1.24, 1) }, { because: 'minutes ignored', value: () => 60 * 1 }] },
    { id: 'tf3', find: 'comes to 80 km', mode: 'value', key: () => 80 / 1.6, slips: [{ because: 'multiplied instead of divided', value: () => 80 * 1.6 }] },
    { id: 'tf4', find: 'picture is 30 cm wide', mode: 'value', key: () => 30 / 2.5, slips: [{ because: 'multiplied instead of divided', value: () => 30 * 2.5 }] },
    { id: 'tf5', find: 'meeting lasted 1.75 hours', mode: 'exact', key: () => clockAfter(15, 10, -105), slips: [
      { because: '0.75 hours read as 15 minutes', value: () => clockAfter(15, 10, -75) }, { because: 'length added on', value: () => clockAfter(15, 10, 105) }] },
  ],

  // =========================== probability-basics ===========================
  'probability-basics': [
    { id: 'pc1', find: '3 sizes and 5 toppings', mode: 'value', key: () => 3 * 5, slips: [{ because: 'added', value: () => 3 + 5 }] },
    { id: 'pc2', find: '5 shirts, 4 skirts and 2 pairs of shoes', mode: 'value', key: () => 5 * 4 * 2, slips: [
      { because: 'added', value: () => 5 + 4 + 2 }, { because: 'one choice left out', value: () => 5 * 4 }] },
    { id: 'pc3', find: 'padlock has 3 dials', mode: 'value', key: () => countCodes(digits(0, 9), 3), slips: [
      { because: 'added', value: () => 10 + 10 + 10 }, { because: 'no repeats allowed', value: () => countCodes(digits(0, 9), 3, { repeats: false }) },
      { because: 'one dial left out', value: () => countCodes(digits(0, 9), 2) }] },
    { id: 'pc4', find: 'bike lock code has 4 digits', mode: 'value', key: () => countCodes(digits(0, 9), 4), slips: [
      { because: 'added', value: () => 10 + 10 + 10 + 10 }, { because: 'one digit left out', value: () => countCodes(digits(0, 9), 3) }] },
    { id: 'pc5', find: 'password is 2 capital letters followed by 1 digit', mode: 'value', key: () => 26 * 26 * 10, slips: [
      { because: 'added', value: () => 26 + 26 + 10 }, { because: 'the digit left out', value: () => 26 * 26 }] },
    { id: 'pc6', find: 'coin is tossed 5 times', mode: 'value', key: () => countCodes(['H', 'T'], 5), slips: [
      { because: '2 times 5', value: () => 2 * 5 }, { because: '5 squared', value: () => 5 ** 2 }] },
    { id: 'pc7', find: 'a dice with 20 faces (1 to 20) are rolled', mode: 'value', key: () => digits(1, 12).length * digits(1, 20).length, slips: [
      { because: 'added', value: () => 12 + 20 }] },
    // with restrictions
    { id: 'pr1', find: 'How many 3-digit numbers are there from 100 to 999', mode: 'value',
      key: () => countCodes(digits(0, 9), 3, { allowed: ([first]) => first !== 0 }), slips: [
        { because: 'a leading zero allowed', value: () => countCodes(digits(0, 9), 3) }, { because: 'counted to 999 from 1', value: () => 999 }] },
    { id: 'pr2', find: 'with no digit used more than once', mode: 'value', key: () => countCodes(digits(1, 9), 3, { repeats: false }), slips: [
      { because: 'repeats allowed', value: () => countCodes(digits(1, 9), 3) }, { because: 'added', value: () => 9 + 8 + 7 }] },
    { id: 'pr3', find: 'using the digits 1 to 5', mode: 'value',
      key: () => countCodes(digits(1, 5), 3, { allowed: (code) => code[2] % 2 === 1 }), slips: [
        { because: 'the restriction forgotten', value: () => countCodes(digits(1, 5), 3) },
        { because: 'repeats not allowed, and odd forgotten', value: () => countCodes(digits(1, 5), 3, { repeats: false }) }] },
    { id: 'pr4', find: 'How many even 3-digit numbers are there', mode: 'value',
      key: () => countCodes(digits(0, 9), 3, { allowed: (code) => code[0] !== 0 && code[2] % 2 === 0 }), slips: [
        { because: 'the restriction forgotten', value: () => countCodes(digits(0, 9), 3, { allowed: (code) => code[0] !== 0 }) },
        { because: 'a leading zero allowed', value: () => countCodes(digits(0, 9), 3, { allowed: (code) => code[2] % 2 === 0 }) }] },
    { id: 'pr5', find: 'Four runners', mode: 'value', key: () => countCodes([1, 2, 3, 4], 4, { repeats: false }), slips: [
      { because: 'repeats allowed', value: () => countCodes([1, 2, 3, 4], 4) }, { because: 'added', value: () => 4 + 3 + 2 + 1 }] },
    { id: 'pr6', find: 'chair, a secretary and a treasurer', mode: 'value', key: () => countCodes(digits(1, 8), 3, { repeats: false }), slips: [
      { because: 'repeats allowed', value: () => countCodes(digits(1, 8), 3) }, { because: 'added', value: () => 8 + 7 + 6 }] },
    { id: 'pr7', find: 'PIN has 4 digits and no digit is used twice', mode: 'value', key: () => countCodes(digits(0, 9), 4, { repeats: false }), slips: [
      { because: 'repeats allowed', value: () => countCodes(digits(0, 9), 4) },
      { because: 'only 9 digits to choose from', value: () => countCodes(digits(1, 9), 4, { repeats: false }) }] },
    { id: 'pr8', find: 'PIN has 4 digits, cannot start with 0', mode: 'value',
      key: () => countCodes(digits(0, 9), 4, { allowed: ([first]) => first !== 0 }), slips: [
        { because: 'restriction forgotten', value: () => countCodes(digits(0, 9), 4) },
        { because: 'the restriction applied to every digit', value: () => countCodes(digits(1, 9), 4) }] },
    { id: 'pr9', find: 'probability that the code is 777', mode: 'exact', key: () => `1/${countCodes(digits(0, 9), 3)}`, slips: [
      { because: 'the chance for one digit only', value: () => '1/10' }, { because: 'added', value: () => `1/${10 + 10 + 10}` }] },
    // flip it
    { id: 'pf1', find: '24 different two-course meals', mode: 'value', key: () => 24 / 4, slips: [
      { because: 'subtracted', value: () => 24 - 4 }, { because: 'multiplied', value: () => 24 * 4 }] },
    { id: 'pf2', find: 'There are 1200 possible codes', mode: 'value', key: () => 1200 / (10 * 10), slips: [
      { because: 'divided by 10 once', value: () => 1200 / 10 }, { because: 'subtracted', value: () => 1200 - 10 * 10 }] },
    { id: 'pf3', find: 'There are 512 possible codes', mode: 'value', key: () => Math.round(Math.cbrt(512)), slips: [
      { because: 'shared between 3 dials', value: () => ['170.67', '170.7', '171'] }, { because: 'the number of dials', value: () => 3 }] },
    { id: 'pf4', find: 'in 210 different ways', mode: 'value',
      key: () => { for (let people = 3; people < 30; people += 1) if (people * (people - 1) * (people - 2) === 210) return people; return NaN; },
      slips: [{ because: 'shared between the 3 jobs', value: () => 210 / 3 }, { because: 'the number of jobs', value: () => 3 }] },
    { id: 'pf5', find: '1 in 729', mode: 'value', key: () => Math.round(Math.cbrt(729)), slips: [
      { because: 'shared between 3 dials', value: () => 729 / 3 }, { because: 'the number of dials', value: () => 3 }] },
  ],
};
