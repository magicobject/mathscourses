// One glossary term per file, so a unit PR adds terms without touching a shared file.
export const TERM = {
  term: 'error interval',
  def: 'The range of values that a rounded number could have been before it was rounded. It is written with inequality signs, such as 335 ≤ x < 345.',
  example: 'A length of 46 cm to the nearest centimetre could be anything from 45.5 cm up to, but not including, 46.5 cm.',
  strand: 'n',
  watch: 'The lower limit can be reached. The upper limit cannot, because that value would round up.',
};
