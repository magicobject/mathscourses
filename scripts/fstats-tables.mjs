// Renders the statistical tables of the Further Statistics course (src/book/fstats/tables.mjs says what each shows;
// scripts/fstats-distributions.mjs computes every value). Each table is a real <table> with a caption and th scope,
// inside a focusable, labelled scrolling region (as the Statistics data table), so a keyboard user can scroll it.
// Design: docs/further-statistics-plan.md, section 5 (E5). Pinned by test-unit/fstats-tables.test.mjs.

import { TABLES } from '../src/book/fstats/tables.mjs';
import {
  normalUpper, chiSquaredUpper, tUpper, fUpper, pmccCritical, spearmanCritical, signedRankCritical, rankSumCritical,
} from './fstats-distributions.mjs';

const DASH = '&ndash;';
/** 0.05 -> "5%", 0.025 -> "2.5%", 0.005 -> "0.5%". */
const asPercent = (p) => `${Number((p * 100).toPrecision(6))}%`;
const fixed = (decimals) => (value) => (value === undefined ? DASH : value.toFixed(decimals));
/**
 * Significant figures. toPrecision switches to an exponent (such as 1.234e+4) for a value below 1e-6 or at least
 * 10 to the power `figures`; the chi-squared table runs from about 0.00004 to about 80, so it never does, and this
 * refuses a value that would.
 */
const significant = (figures) => (value) => {
  const text = value.toPrecision(figures);
  if (text.includes('e')) throw new Error(`fstats tables: ${value} cannot be printed to ${figures} significant figures without an exponent`);
  return text;
};

const oneAndTwoTailHeads = (tails) => tails.map((p) => `<th scope="col">${asPercent(p)} one tail<br>(${asPercent(2 * p)} two tails)</th>`);

function region(label, tableHtml) {
  return `<div class="data-region fstats-table" role="region" aria-label="${label}" tabindex="0">\n${tableHtml}\n</div>`;
}

function table({ caption, headCells, rows }) {
  const head = `<thead><tr>${headCells.join('')}</tr></thead>`;
  const body = rows.map(({ header, cells }) => `<tr><th scope="row">${header}</th>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('\n');
  return `<table class="data-table">\n<caption>${caption}</caption>\n${head}\n<tbody>\n${body}\n</tbody>\n</table>`;
}

const rule = (spec) => `<p class="table-rule">${spec.rule}</p>`;

/** The HTML of one table spec: the table (or tables) in a labelled region, then the rule for reading it. */
export function renderCriticalValueTable(spec) {
  switch (spec.kind) {
    case 'normal': {
      const format = fixed(spec.decimals);
      return `${region(spec.label, table({
        caption: spec.caption,
        headCells: ['<th scope="col">Tail probability p</th>', ...spec.tails.map((p) => `<th scope="col">${p}</th>`)],
        rows: [{ header: 'z', cells: spec.tails.map((p) => format(normalUpper(p))) }],
      }))}\n${rule(spec)}`;
    }
    case 'chi-squared':
    case 't': {
      const value = spec.kind === 't' ? tUpper : chiSquaredUpper;
      const format = spec.significantFigures ? significant(spec.significantFigures) : fixed(spec.decimals);
      return `${region(spec.label, table({
        caption: spec.caption,
        headCells: ['<th scope="col">&nu;</th>', ...spec.tails.map((p) => `<th scope="col">${spec.percentHeads ? asPercent(p) : `p = ${p}`}</th>`)],
        rows: spec.rows.map((nu) => ({ header: String(nu), cells: spec.tails.map((p) => format(value(p, nu))) })),
      }))}\n${rule(spec)}`;
    }
    case 'f': {
      const format = fixed(spec.decimals);
      const tables = spec.tails.map((p) => region(`${spec.label}, p = ${p}`, table({
        caption: `${spec.caption}: p = ${p}`,
        headCells: ['<th scope="col">&nu;<sub>2</sub> down, &nu;<sub>1</sub> across</th>', ...spec.numerator.map((nu1) => `<th scope="col">${nu1}</th>`)],
        rows: spec.rows.map((nu2) => ({ header: String(nu2), cells: spec.numerator.map((nu1) => format(fUpper(p, nu1, nu2))) })),
      })));
      return `${tables.join('\n')}\n${rule(spec)}`;
    }
    case 'pmcc':
    case 'spearman':
    case 'signed-rank': {
      const value = { pmcc: pmccCritical, spearman: spearmanCritical, 'signed-rank': signedRankCritical }[spec.kind];
      const format = spec.decimals === undefined ? (v) => (v === undefined ? DASH : String(v)) : fixed(spec.decimals);
      return `${region(spec.label, table({
        caption: spec.caption,
        headCells: ['<th scope="col">n</th>', ...oneAndTwoTailHeads(spec.tails)],
        rows: spec.rows.map((n) => ({ header: String(n), cells: spec.tails.map((p) => format(value(p, n))) })),
      }))}\n${rule(spec)}`;
    }
    case 'rank-sum': {
      const format = (v) => (v === undefined ? DASH : String(v));
      return `${region(spec.label, table({
        caption: spec.caption,
        headCells: ['<th scope="col">Sizes</th>', ...oneAndTwoTailHeads(spec.tails)],
        rows: spec.pairs.map(([m, n]) => ({ header: `m = ${m}, n = ${n}`, cells: spec.tails.map((p) => format(rankSumCritical(p, m, n))) })),
      }))}\n${rule(spec)}`;
    }
    default:
      throw new Error(`fstats tables: unknown kind "${spec.kind}"`);
  }
}

/** The {table-...} tokens for build-fstats.mjs: each renders its table once, when a page first asks for it. */
export const FSTATS_TABLE_TOKENS = Object.fromEntries(TABLES.map((spec) => {
  let html;
  return [spec.token, () => (html ??= renderCriticalValueTable(spec))];
}));
