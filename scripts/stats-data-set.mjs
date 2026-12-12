// Pure helpers for the Statistics course's practice data set (src/book/stats/data-set.mjs): parse a CSV against its
// columns, and render rows as an HTML table. No file I/O here, so test-unit/stats-data-set.test.mjs can exercise them.
// Design: docs/alevel-statistics-engine-design.md, section 5.
//
// The CSV is third-party input, so the parser is strict: the header must be exactly the columns, every cell must have
// its column's type, and a cell that a spreadsheet would run as a formula (starting with =, +, @, a tab or a carriage
// return, or with - when it is not a number) is refused. The raw file's Met Office markers ("---", and "*" or "#"
// after a number) are accepted only when the schema lists them. Lines may end CRLF or LF.

const NUMBER = /^-?\d+(?:\.\d+)?$/;
const INTEGER = /^-?\d+$/;

/** Is this cell something a spreadsheet would run as a formula? */
export function looksLikeFormula(cell) {
  if (/^[=+@\t\r]/.test(cell)) return true;
  return cell.startsWith('-') && !NUMBER.test(cell);
}

function parseCell(cell, column, markers, where) {
  if (cell === '') {
    if (column.optional) return null;
    throw new Error(`${where}: ${column.name} is empty`);
  }
  if (markers && (column.type === 'number' || column.type === 'integer')) {
    if (cell === markers.missing) return null;
    const stripped = cell.replace(new RegExp(`[${markers.after.map((m) => `\\${m}`).join('')}]+$`), '');
    if (stripped !== cell) return parseCell(stripped, column, null, where);
  }
  if (looksLikeFormula(cell)) throw new Error(`${where}: ${column.name} "${cell}" looks like a spreadsheet formula`);
  switch (column.type) {
    case 'integer': {
      if (!INTEGER.test(cell)) throw new Error(`${where}: ${column.name} "${cell}" is not a whole number`);
      const value = Number(cell);
      if ((column.min !== undefined && value < column.min) || (column.max !== undefined && value > column.max)) throw new Error(`${where}: ${column.name} ${value} is out of range`);
      return value;
    }
    case 'number':
      if (!NUMBER.test(cell)) throw new Error(`${where}: ${column.name} "${cell}" is not a number`);
      return Number(cell);
    case 'enum':
      if (!column.values.includes(cell)) throw new Error(`${where}: ${column.name} "${cell}" is not one of ${column.values.join(', ')}`);
      return cell;
    case 'text':
      return cell;
    default:
      throw new Error(`${column.name}: unknown column type "${column.type}"`);
  }
}

/**
 * Parse a CSV file's text into rows (objects keyed by column name; a missing value is null).
 * @param {string} text
 * @param {{ fileName: string, columns: { name: string, type: string, optional?: boolean, values?: string[], min?: number, max?: number }[], markers?: { missing: string, after: string[] } }} schema
 */
export function parseDataSet(text, schema) {
  const lines = text.split(/\r?\n/);
  if (lines[lines.length - 1] === '') lines.pop();
  const names = schema.columns.map((c) => c.name);
  if (lines[0] !== names.join(',')) throw new Error(`${schema.fileName}: the header must be "${names.join(',')}"`);
  return lines.slice(1).map((line, i) => {
    const where = `${schema.fileName} line ${i + 2}`;
    if (line.includes('"')) throw new Error(`${where}: quoted cells are not expected`);
    const cells = line.split(',');
    if (cells.length !== names.length) throw new Error(`${where}: ${cells.length} cells, not ${names.length}`);
    return Object.fromEntries(schema.columns.map((column, j) => [column.name, parseCell(cells[j], column, schema.markers ?? null, where)]));
  });
}

const escapeHtml = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/**
 * The rows as an HTML table: a caption, a header cell per column (with its unit), and an empty cell for a missing value.
 * @param {Record<string, unknown>[]} rows
 * @param {{ columns: { name: string, unit?: string, decimals?: number }[] }} schema
 * @param {{ caption: string }} options
 */
export function renderDataTable(rows, schema, { caption }) {
  const head = schema.columns.map((c) => `<th scope="col">${escapeHtml(c.name)}${c.unit ? `<br><span class="unit">(${escapeHtml(c.unit)})</span>` : ''}</th>`).join('');
  const shown = (value, column) => (value === null ? '' : escapeHtml(column.decimals === undefined ? value : Number(value).toFixed(column.decimals)));
  const body = rows.map((row) => `<tr>${schema.columns.map((c) => `<td>${shown(row[c.name], c)}</td>`).join('')}</tr>`).join('\n');
  return `<table class="data-table">\n<caption>${escapeHtml(caption)}</caption>\n<thead><tr>${head}</tr></thead>\n<tbody>\n${body}\n</tbody>\n</table>`;
}

/** A file size in words, for a download link: "58 KB". */
export const describeFileSize = (bytes) => (bytes < 1024 ? `${bytes} bytes` : `${Math.round(bytes / 1024)} KB`);
