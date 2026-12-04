// One glossary term per file, so a unit PR adds terms without touching a shared file.
export const TERM = {
  term: "significant figure (s.f.)",
  def: "The digits of a number that matter, counting from the first digit that is not zero. \"To 2 s.f.\" keeps the first two of them.",
  example: "4,372 to 2 s.f. is 4,400. 0.003862 to 2 s.f. is 0.0039.",
  strand: 'n',
  watch: "Zeros at the start do not count. Zeros that hold the place value at the end are still needed (4,400, not 44).",
};
