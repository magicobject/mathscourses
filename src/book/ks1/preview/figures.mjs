// Pictures for the stage preview, drawn from data so a picture can never disagree with its question
// (docs/ks1-plan.md section 10). `desc` gives the counts a blind child needs and never the answer to a question.

/** A ten frame (two rows of five) with `filled` counters on it. */
export function tenFrameSvg(filled, id = `tf-${filled}`) {
  if (!Number.isInteger(filled) || filled < 0 || filled > 10) throw new Error(`ten frame: filled must be 0 to 10, got ${filled}`);
  const cell = 52;
  const cells = [];
  for (let place = 0; place < 10; place += 1) {
    const x = 2 + (place % 5) * cell;
    const y = 2 + Math.floor(place / 5) * cell;
    cells.push(`<rect class="ks1-tf-cell" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="8"/>`);
    if (place < filled) cells.push(`<circle class="ks1-tf-counter" cx="${x + cell / 2}" cy="${y + cell / 2}" r="17"/>`);
  }
  return `<svg class="ks1-figure ks1-tenframe" viewBox="0 0 ${5 * cell + 4} ${2 * cell + 4}" role="img" aria-labelledby="${id}-title ${id}-desc">`
    + `<title id="${id}-title">A ten frame</title>`
    + `<desc id="${id}-desc">A ten frame with ${filled} counters on it. It has ten places in two rows of five.</desc>`
    + `${cells.join('')}</svg>`;
}
