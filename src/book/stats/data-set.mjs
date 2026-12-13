// The Statistics course's practice data set: the single source for everything said about it (title, source, licence,
// columns, known issues). Decision (the owner, 12 Dec 2026): Met Office historic station data, monthly, for Lerwick,
// Tiree and Oxford, 1991 to 2020, retrieved 12 Dec 2026, under the Open Government Licence v3.0. It is aggregate
// weather data, with no personal data in it.
//
// Two files, both permanent once released (their names carry a version, and a change is a new version):
//  - the CLEAN file moves the Met Office markers into their own columns (`estimated`, `sun_sensor`), and leaves a
//    missing value empty;
//  - the RAW file keeps the markers as the Met Office prints them, for practice at cleaning data: "---" for a missing
//    value, "*" after an estimated value and "#" after a sunshine value from the automatic sensor.
// scripts/stats-data-set.mjs parses both against the columns below at build time (a wrong header, a wrong type or a
// cell that a spreadsheet would run as a formula fails the build), and the build copies the files byte for byte to
// public/courses/a-level-statistics/. Addresses are plain text: the course never links to another website.

const MEASUREMENTS = [
  { name: 'tmax_degC', type: 'number', decimals: 1, unit: 'degrees Celsius', description: 'Mean daily maximum temperature' },
  { name: 'tmin_degC', type: 'number', decimals: 1, unit: 'degrees Celsius', description: 'Mean daily minimum temperature' },
  { name: 'airfrost_days', type: 'integer', unit: 'days', description: 'Days of air frost' },
  { name: 'rain_mm', type: 'number', decimals: 1, unit: 'millimetres', description: 'Total rainfall' },
  { name: 'sun_hours', type: 'number', decimals: 1, unit: 'hours', description: 'Total sunshine', optional: true },
];

const KEYS = [
  { name: 'station', type: 'enum', values: ['Lerwick', 'Tiree', 'Oxford'], description: 'The weather station' },
  { name: 'year', type: 'integer', min: 1991, max: 2020, description: 'The year' },
  { name: 'month', type: 'integer', min: 1, max: 12, description: 'The month, 1 for January to 12 for December' },
];

export const DATA_SET = {
  title: 'Monthly weather at three UK stations, 1991 to 2020',
  stations: ['Lerwick (Shetland)', 'Tiree (Inner Hebrides)', 'Oxford'],
  rowCount: 1080,
  sourceName: 'Met Office historic station data',
  sourceAddress: 'https://www.metoffice.gov.uk/research/climate/maps-and-data/historic-station-data',
  licenceName: 'Open Government Licence v3.0',
  licenceAddress: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
  attribution: 'Contains public sector information licensed under the Open Government Licence v3.0. Source: Met Office.',
  retrieved: '12 December 2026',
  knownIssues: [
    'Three months at Tiree have no sunshine value (September 2002, February 2004 and January 2007).',
    'Some values are estimates by the Met Office; the clean file marks each such row "yes" in the estimated column.',
    'Sunshine was first measured with a Campbell-Stokes recorder and later with an automatic sensor, which reads differently; the sun_sensor column says which.',
  ],
  clean: {
    fileName: 'met-office-stations-v1.csv',
    label: 'the clean file',
    columns: [
      ...KEYS,
      ...MEASUREMENTS,
      { name: 'estimated', type: 'enum', values: ['yes', 'no'], description: 'Whether the Met Office marked any value in the row as an estimate' },
      { name: 'sun_sensor', type: 'enum', values: ['Campbell-Stokes', 'automatic'], optional: true, description: 'How the sunshine was measured (empty when there is no sunshine value)' },
    ],
  },
  raw: {
    fileName: 'met-office-stations-raw-v1.csv',
    label: 'the raw file',
    detail: 'with the Met Office markers left in',
    columns: [...KEYS, ...MEASUREMENTS],
    // Only the raw file may hold these in a numeric column.
    markers: { missing: '---', after: ['*', '#'] },
  },
};
