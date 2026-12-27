// The pages' own SVG diagrams as PNG pictures for the lesson slides. The pages style them from public/css/book.css, which a
// picture does not load, so the rules that name a drawing class are copied into each SVG with their variables filled in.

import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { unzlibSync } from 'fflate';
import { plainText } from './book-lib.mjs';

// The pages' font, and a maths font for the root signs and small figures it does not have.
const FONTS = [
  ...['latin', 'latin-ext', 'greek'].flatMap((set) => [400, 700].map((weight) => ['source-sans-3', `source-sans-3-${set}-${weight}-normal.woff`])),
  ['noto-sans-math', 'noto-sans-math-math-400-normal.woff'],
];
const SCALE = 2;

/** A WOFF 1 font as the plain TrueType/OpenType file the renderer reads. */
export function woffToSfnt(woff) {
  const view = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
  const count = view.getUint16(12);
  const tables = Array.from({ length: count }, (_, i) => {
    const at = 44 + i * 20;
    const offset = view.getUint32(at + 4);
    const packed = view.getUint32(at + 8);
    const length = view.getUint32(at + 12);
    const bytes = woff.subarray(offset, offset + packed);
    return { tag: view.getUint32(at), checksum: view.getUint32(at + 16), data: packed < length ? unzlibSync(bytes) : bytes };
  });
  const padded = (n) => (n + 3) & ~3;
  const out = new Uint8Array(12 + 16 * count + tables.reduce((n, t) => n + padded(t.data.length), 0));
  const o = new DataView(out.buffer);
  const log = Math.floor(Math.log2(count));
  o.setUint32(0, view.getUint32(4));
  o.setUint16(4, count);
  o.setUint16(6, 2 ** log * 16);
  o.setUint16(8, log);
  o.setUint16(10, count * 16 - 2 ** log * 16);
  let offset = 12 + 16 * count;
  tables.forEach((t, i) => {
    o.setUint32(12 + i * 16, t.tag);
    o.setUint32(16 + i * 16, t.checksum);
    o.setUint32(20 + i * 16, offset);
    o.setUint32(24 + i * 16, t.data.length);
    out.set(t.data, offset);
    offset += padded(t.data.length);
  });
  return out;
}

/** The rules of a style sheet that draw figures, with variables resolved and the `font` shorthand written out. */
export function figureCss(css) {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const variables = new Map();
  for (const [, body] of plain.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) if (!variables.has(name)) variables.set(name, value.trim());
  }
  const resolve = (value) => value.replace(/var\((--[\w-]+)(?:,\s*([^()]*))?\)/g, (_, name, fallback) => resolve(variables.get(name) ?? fallback ?? '#0f2440'));
  // Rules inside @media blocks are for screens and printers of particular kinds, not for a picture.
  const topLevel = plain.replace(/@[\w-]+[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const rules = [];
  for (const [, selectors, body] of topLevel.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const kept = selectors.split(',').map((s) => s.trim().replace(/^(\.qfig|\.figure)\s+(?=\.)/, ''))
      .filter((s) => /-svg|\.svg-t|\.flipfig|\.fl-|\.qfig \.tri|^\.tri/.test(s) && !/[:[>+~]/.test(s))
      .map((s) => s.replace(/^\.flipfig\s+/, ''));
    if (!kept.length) continue;
    const declarations = resolve(body).replace(/(^|;)\s*font\s*:\s*(\d{3})\s+(\d+px)\s+([^;]+)/g, '$1font-weight:$2;font-size:$3;font-family:$4').trim();
    rules.push(`${kept.join(',')}{${declarations}}`);
  }
  return { css: rules.join('\n'), resolve };
}

/** A tag that names an attribute twice keeps the first, as a browser does; a picture's XML would refuse it. */
export const firstOfEachAttribute = (svg) => svg.replace(/<[a-zA-Z][^<>]*>/g, (tag) => {
  const seen = new Set();
  return tag.replace(/\s([\w:-]+)="[^"]*"/g, (attribute, name) => (seen.has(name) ? '' : (seen.add(name), attribute)));
});

/** A renderer: `render(svgSource)` gives { png, width, height, alt }, once per distinct figure. */
export function figureRenderer(root) {
  const require = createRequire(join(root, 'package.json'));
  // The renderer takes font files by path, and the packages ship only web fonts.
  const unpacked = mkdtempSync(join(tmpdir(), 'deck-fonts-'));
  const fontFiles = FONTS.map(([family, name]) => {
    const file = join(unpacked, name.replace('.woff', '.ttf'));
    writeFileSync(file, woffToSfnt(readFileSync(join(require.resolve(`@fontsource/${family}/package.json`), '..', 'files', name))));
    return file;
  });
  const { css, resolve } = figureCss(['style.css', 'book.css'].map((name) => readFileSync(join(root, 'public/css', name), 'utf8')).join('\n'));
  const done = new Map();
  return function render(source) {
    if (done.has(source)) return done.get(source);
    const alt = plainText(/<title[^>]*>([\s\S]*?)<\/title>/.exec(source)?.[1] ?? 'Diagram');
    const svg = resolve(firstOfEachAttribute(source))
      .replace(/<svg\b(?![^>]*\sxmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"')
      .replace(/<svg\b[^>]*>/, (open) => `${open}<style>svg{font-family:'Source Sans 3';fill:#000}\n${css}</style>`)
      // The pages' entities are HTML's; a picture is XML, which knows only five.
      .replace(/&(?!amp;|lt;|gt;|quot;|apos;|#)([a-zA-Z0-9]+);/g, (entity) => `&#${plainText(entity).codePointAt(0) ?? 32};`);
    const width = Number(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+)/.exec(source)?.[1] ?? 360);
    const rendered = new Resvg(svg, {
      fitTo: { mode: 'width', value: Math.round(width * SCALE) },
      background: 'white',
      font: { loadSystemFonts: false, fontFiles, defaultFontFamily: 'Source Sans 3' },
    }).render();
    const figure = { png: new Uint8Array(rendered.asPng()), width: rendered.width, height: rendered.height, alt };
    done.set(source, figure);
    return figure;
  };
}
