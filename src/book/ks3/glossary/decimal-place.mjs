// One glossary term per file, so a unit PR adds terms without touching a shared file.
export const TERM = {
  term: "decimal place (d.p.)",
  def: "The position of a digit after the decimal point. \"To 1 d.p.\" means one digit after the point.",
  example: "8.602 to 1 d.p. is 8.6. 7.2111 to 1 d.p. is 7.2. 3.95 to 1 d.p. is 4.0.",
  strand: 'n',
  watch: "Look only at the digit after the place you are rounding to: 5 or more rounds up, 4 or less rounds down. Keep the trailing zero (4.0) when asked for 1 d.p.",
};
