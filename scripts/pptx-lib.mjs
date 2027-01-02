// A small PowerPoint (.pptx) writer for the lesson slides: titles, paragraphs, pictures and speaker notes, nothing else.
// The bytes depend only on the input (fixed dates, no ids from the clock), so a rebuild changes nothing that did not change.

import { strToU8, zipSync } from 'fflate';

export const SLIDE = Object.freeze({ width: 12192000, height: 6858000 });
const EMU_PER_PT = 12700;

// The look of the slides. The rules are in docs/slide-standards.md; the colours are those of public/css/style.css.
export const COLOURS = Object.freeze({ navy: '0F2440', navyMid: '1C3A5E', gold: 'C19A49', goldLight: 'E4C886', paper: 'F8F5EE', inkSoft: '4A5568', line: 'DFD8C4', white: 'FFFFFF', routeGreen: '1E7A46', routePurple: '6B3FA0' });
const NAVY = COLOURS.navy;
/** Georgia is the site's own fallback for its heading font; both faces come with PowerPoint, so nothing is embedded. */
export const FONTS = Object.freeze({ heading: 'Georgia', body: 'Calibri' });
/** Points. `smallest` is the least a class can read from the back; only one very long paragraph may go under it. */
export const TEXT = Object.freeze({ smallest: 20, sizes: Object.freeze([36, 32, 28, 24, 22, 20]), tooLong: Object.freeze([18, 16]) });
/** The room between the title band and the footer. */
export const BODY = Object.freeze({ x: 411480, y: 1325880, width: 11369040, height: 5074920 });
/** A diagram is drawn no larger than this many points to a unit of its viewBox: bigger only makes the labels shout. */
const MOST_SCALE = 3.4;
const GAP = 182880;
const CARD_PADDING = 91440;
const CAPTION_HEIGHT = 320040;
const ROW_HEIGHT = 594360;
// A table that would leave its text too little room gives up height before the text gives up size.
const COMPACT_ROW_HEIGHT = 420624;
// Under the text, a picture needs at least this much height to be worth putting there.
const LEAST_PICTURE_HEIGHT = 1371600;

const xml = (text) => String(text)
  .replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PML = 'application/vnd.openxmlformats-officedocument.presentationml';

/** "x^2" and "10^(n+1)" as [{ text, sup }] runs, so powers print raised. */
export function runsOf(text) {
  const runs = [];
  let last = 0;
  for (const m of String(text).matchAll(/\^(\([^()]*\)|[\u2212-]?(?:\d+|[a-z]))|_\{([^{}]*)\}/g)) {
    if (m.index > last) runs.push({ text: text.slice(last, m.index), sup: false });
    runs.push(m[1] === undefined ? { text: m[2], sup: false, sub: true } : { text: m[1].replace(/^\((.*)\)$/, '$1'), sup: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), sup: false });
  return runs;
}

const runXml = (run, { size, bold, color, font, linkRel }) => `<a:r><a:rPr lang="en-GB" sz="${size * 100}"${bold ? ' b="1"' : ''}${run.sup ? ' baseline="30000"' : ''}${run.sub ? ' baseline="-25000"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill>${font ? `<a:latin typeface="${font}"/>` : ''}${linkRel ? `<a:hlinkClick r:id="${linkRel}"/>` : ''}</a:rPr><a:t>${xml(run.text)}</a:t></a:r>`;
const textRuns = (text, style) => runsOf(text).map((r) => runXml(r, style)).join('');

/** One paragraph: { text, size, bold, color, bullet, label, linkRel } (label is a bold lead-in such as "A"). */
function paragraphXml({ text, size = 24, bold = false, color = NAVY, bullet = false, label = '', linkRel = '', font = '', align = '' }) {
  const indent = bullet ? ' marL="342900" indent="-342900"' : ' marL="0" indent="0"';
  const mark = bullet ? `<a:buClr><a:srgbClr val="${COLOURS.gold}"/></a:buClr><a:buChar char="&#8226;"/>` : '<a:buNone/>';
  const lead = label ? runXml({ text: `${label}  `, sup: false }, { size, bold: true, color, font }) : '';
  return `<a:p><a:pPr${indent}${align ? ` algn="${align}"` : ''}><a:spcBef><a:spcPts val="${Math.round(size * 40)}"/></a:spcBef>${mark}</a:pPr>${lead}${textRuns(text, { size, bold, color, font, linkRel })}</a:p>`;
}

/** The height in EMU the paragraphs take in a box this wide: a cautious estimate from their length. */
function heightOf(paragraphs, width, size) {
  const perLine = Math.max(8, Math.floor((width - 182880) / EMU_PER_PT / (size * 0.5)));
  const lines = paragraphs.reduce((n, p) => n + Math.max(1, Math.ceil((p.text.length + (p.label ? p.label.length + 2 : 0)) / perLine)), 0);
  return Math.ceil((lines * size * 1.2 + paragraphs.length * size * 0.4) * EMU_PER_PT) + 91440;
}

/** The largest size (points) at which the paragraphs fit a box of this size in EMU. */
export function fitSize(paragraphs, { width, height }, sizes = [...TEXT.sizes, ...TEXT.tooLong]) {
  return sizes.find((size) => heightOf(paragraphs, width, size) <= height) ?? sizes.at(-1);
}

/** Where a table goes under the text of a column, and its text size. */
function tableFrame({ rows }, column, compact = false) {
  const columns = Math.max(...rows.map((r) => r.length));
  const rowHeight = Math.min(compact ? COMPACT_ROW_HEIGHT : ROW_HEIGHT, Math.floor((column.height * 0.6) / rows.length));
  const size = compact || columns > 6 || column.width < 6000000 || rowHeight < 500000 ? (columns > 8 || rowHeight < 400000 ? 16 : 18) : 24;
  // A cell that wraps makes its row taller than asked, so the room a table takes is counted row by row.
  const unit = column.width / (columns + 1) / EMU_PER_PT;
  const linesOf = (row) => Math.max(1, ...row.map((cell, i) => Math.ceil((cell.length * size * 0.52) / (unit * (i === 0 ? 2 : 1) - 14))));
  const height = rows.reduce((total, row) => total + Math.max(rowHeight, Math.ceil((linesOf(row) * size * 1.2 + 14) * EMU_PER_PT)), 0);
  return { x: column.x, width: column.width, height, rowHeight, size };
}

/** A picture as large as an area holds, centred in it, on its white card. `scale` is in points to a viewBox unit. */
function fitPicture(image, area) {
  const caption = image.caption ? CAPTION_HEIGHT : 0;
  const room = { width: area.width - 2 * CARD_PADDING, height: area.height - 2 * CARD_PADDING - caption };
  const units = image.units ?? image.width;
  const emuPerPixel = Math.min(room.width / image.width, room.height / image.height, (MOST_SCALE * EMU_PER_PT * units) / image.width);
  const width = Math.round(image.width * emuPerPixel);
  const height = Math.round(image.height * emuPerPixel);
  const card = { width: Math.max(width, image.caption ? 2286000 : 0) + 2 * CARD_PADDING, height: height + 2 * CARD_PADDING + caption };
  card.x = area.x + Math.round((area.width - card.width) / 2);
  card.y = area.y + Math.round((area.height - card.height) / 2);
  return {
    card,
    picture: { x: card.x + Math.round((card.width - width) / 2), y: card.y + CARD_PADDING, width, height },
    caption: image.caption ? { x: card.x, y: card.y + CARD_PADDING + height, width: card.width, height: CAPTION_HEIGHT } : null,
    scale: width / EMU_PER_PT / units,
  };
}

/** The ways text (with any table) and a picture can share the body: side by side, or the picture underneath. */
function withPicture(slide, paragraphs) {
  const sides = [3840480, 4754880, 5669280].map((textWidth) => {
    const column = { ...BODY, width: textWidth };
    const table = slide.table ? tableFrame(slide.table, column) : null;
    const textHeight = BODY.height - (table ? table.height + GAP : 0);
    const size = fitSize(paragraphs, { width: textWidth, height: textHeight });
    const area = { x: BODY.x + textWidth + GAP, y: BODY.y, width: BODY.width - textWidth - GAP, height: BODY.height };
    return { size, text: { ...column, height: textHeight }, table: table && { ...table, y: BODY.y + textHeight + GAP }, ...fitPicture(slide.image, area) };
  });
  const stacked = [28, 24, TEXT.smallest].flatMap((size) => {
    const table = slide.table ? tableFrame(slide.table, BODY) : null;
    const textHeight = paragraphs.length ? heightOf(paragraphs, BODY.width, size) : 0;
    const used = textHeight + (table ? table.height + GAP : 0) + 45720;
    if (BODY.height - used < LEAST_PICTURE_HEIGHT) return [];
    const area = { x: BODY.x, y: BODY.y + used, width: BODY.width, height: BODY.height - used };
    return [{ size, text: { ...BODY, height: textHeight }, table: table && { ...table, y: BODY.y + textHeight + GAP }, ...fitPicture(slide.image, area) }];
  });
  // The diagram counts for most: a little of its size is given up only to keep the text at 24 points.
  const score = (layout) => layout.scale * Math.sqrt(Math.min(layout.size, 24) / 24);
  return [...sides, ...stacked].filter((layout) => layout.size >= TEXT.smallest || !stacked.length).sort((a, b) => score(b) - score(a) || b.size - a.size)[0]
    ?? sides.at(-1);
}

/** A slide with room to spare may ask for bigger text: `room: 'big'`, or 'statement' for one short question in the middle. */
const ROOMY_SIZES = Object.freeze({ big: Object.freeze([44, 40]), statement: Object.freeze([72, 60, 54, 48, 44, 40]) });

function withoutPicture(slide, paragraphs) {
  const roomUnder = (frame) => BODY.height - (frame ? frame.height + GAP : 0);
  let table = slide.table ? tableFrame(slide.table, BODY) : null;
  if (table && heightOf(paragraphs, BODY.width, TEXT.smallest) > roomUnder(table)) table = tableFrame(slide.table, BODY, true);
  const room = roomUnder(table);
  const size = fitSize(paragraphs, { width: BODY.width, height: room }, [...(ROOMY_SIZES[slide.room] ?? []), ...TEXT.sizes, ...TEXT.tooLong]);
  const textHeight = table ? Math.min(room, heightOf(paragraphs, BODY.width, size)) : room;
  return { size, text: { ...BODY, height: textHeight }, table: table && { ...table, y: BODY.y + (paragraphs.length ? textHeight + GAP : 0) } };
}

/** The paragraphs in as few pages as keep every one at a readable size. */
function pagesOf(slide) {
  const reference = { width: slide.image ? 5669280 : BODY.width, height: BODY.height - (slide.table ? tableFrame(slide.table, BODY, true).height + GAP : 0) };
  const pages = [[]];
  for (const paragraph of slide.body ?? []) {
    const page = pages.at(-1);
    if (page.length && heightOf([...page, paragraph], reference.width, TEXT.smallest) > reference.height) pages.push([paragraph]);
    else page.push(paragraph);
  }
  return pages;
}

const CARD_HEADING = 411480;
/** Points of text on a card; the big sizes are for a short choice, such as the options of an opening question. */
const CARD_SIZES = Object.freeze({ tasks: Object.freeze([28, 24, 22, 20]), big: Object.freeze([44, 36, 32, 28, 24, 22, 20]) });

/** Two to four cards side by side under the text, every card at the same size of text. Too much text is an error, not small print. */
function withCards(slide, paragraphs) {
  const { cards } = slide;
  const width = Math.floor((BODY.width - GAP * (cards.length - 1)) / cards.length);
  const sizes = cards.every((card) => card.isBig) ? CARD_SIZES.big : CARD_SIZES.tasks;
  for (const size of [36, 32, 28, 24, TEXT.smallest]) {
    const textHeight = paragraphs.length ? heightOf(paragraphs, BODY.width, size) : 0;
    const top = BODY.y + textHeight + (paragraphs.length ? GAP : 0);
    const room = BODY.y + BODY.height - top;
    const inside = { width, height: room - CARD_HEADING - CARD_PADDING };
    const cardSize = sizes.find((s) => cards.every((card) => heightOf(card.lines, width, s) <= inside.height));
    // The cards are what the class works from, so the line above them gives way first.
    if (!cardSize || (size > 24 && cardSize < 24)) continue;
    return { size, text: { ...BODY, height: textHeight }, cardSize, cardBoxes: cards.map((_, i) => ({ x: BODY.x + i * (width + GAP), y: top, width, height: room })) };
  }
  throw new Error(`slide "${slide.title}": the text on its cards does not fit at ${TEXT.smallest} points; shorten "${cards.map((c) => c.lines.map((l) => l.text).join(' ')).sort((a, b) => b.length - a.length)[0].slice(0, 80)}..."`);
}

/** The slides one entry of a deck becomes, each with the places of its parts. The notes go with the first. */
export function laidOut(slide) {
  if (slide.layout === 'title') return [{ ...slide, paragraphs: slide.body ?? [] }];
  if (slide.cards) return [{ ...slide, paragraphs: slide.body ?? [], ...withCards(slide, slide.body ?? []) }];
  return pagesOf(slide).map((paragraphs, i) => ({
    ...slide,
    title: i ? `${slide.title} (continued)` : slide.title,
    notes: i ? [] : slide.notes,
    paragraphs,
    ...(slide.image ? withPicture(slide, paragraphs) : withoutPicture(slide, paragraphs)),
  }));
}

const solid = (colour) => `<a:solidFill><a:srgbClr val="${colour}"/></a:solidFill>`;
const xfrm = ({ x, y, width, height }) => `<a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${width}" cy="${height}"/></a:xfrm>`;
const preset = (name) => `<a:prstGeom prst="${name}"><a:avLst/></a:prstGeom>`;

/** A plain filled shape, with no text. */
const shape = (id, name, box, { fill, line, geometry = preset('rect') }) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>${xfrm(box)}${geometry}${fill ? solid(fill) : '<a:noFill/>'}${line ? `<a:ln w="${line.width}" cap="rnd">${solid(line.colour)}<a:round/></a:ln>` : '<a:ln><a:noFill/></a:ln>'}</p:spPr></p:sp>`;

/** A text box of its own (not a placeholder). */
const label = (id, name, box, text, { size, color, bold = false, align = 'l', font }) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr txBox="1"/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>${xfrm(box)}${preset('rect')}<a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" tIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="${align}"/>${textRuns(text, { size, color, bold, font })}</a:p></p:txBody></p:sp>`;

/** The site's mark (public/img/favicon.svg), drawn as shapes. */
function brandMark(id, { x, y, width }) {
  const unit = width / 48;
  const at = (px, py) => `<a:pt x="${px * 100}" y="${py * 100}"/>`;
  const path = `<a:custGeom><a:avLst/><a:gdLst/><a:pathLst><a:path w="4800" h="4800" fill="none"><a:moveTo>${at(10, 32)}</a:moveTo><a:lnTo>${at(18, 24)}</a:lnTo><a:lnTo>${at(26, 28)}</a:lnTo><a:lnTo>${at(38, 12)}</a:lnTo></a:path></a:pathLst></a:custGeom>`;
  const dot = { x: Math.round(x + 34.8 * unit), y: Math.round(y + 8.8 * unit), width: Math.round(6.4 * unit), height: Math.round(6.4 * unit) };
  const square = { x, y, width, height: width };
  return shape(id, 'Mark', square, { fill: COLOURS.navyMid, geometry: preset('roundRect') })
    + shape(id + 1, 'Mark line', square, { geometry: path, line: { colour: COLOURS.gold, width: Math.round(3.5 * unit) } })
    + shape(id + 2, 'Mark dot', dot, { fill: COLOURS.gold, geometry: preset('ellipse') });
}

// PowerPoint's own shrink-to-fit cuts further than it needs, so it is off everywhere, the template included.
const NO_SHRINK = '<a:noAutofit/>';

/** A placeholder of a layout, a master or a slide. */
const placeholder = (id, name, ph, box, paragraphs = '<a:p><a:endParaRPr lang="en-GB"/></a:p>', { anchor = 't', style = '', fit = NO_SHRINK } = {}) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr>${box ? xfrm(box) : ''}</p:spPr><p:txBody><a:bodyPr wrap="square" anchor="${anchor}">${fit}</a:bodyPr><a:lstStyle>${style}</a:lstStyle>${paragraphs}</p:txBody></p:sp>`;

const TITLE_BOX = Object.freeze({ x: 411480, y: 64008, width: 10424160, height: 969264 });
const BAND = Object.freeze({ x: 0, y: 0, width: SLIDE.width, height: 1097280 });
const FOOTER_BOX = Object.freeze({ x: 411480, y: 6473952, width: 5486400, height: 274320 });
const COVER_TITLE = Object.freeze({ x: 822960, y: 1874520, width: 10546080, height: 2011680 });
const COVER_TEXT = Object.freeze({ x: 822960, y: 4343400, width: 10546080, height: 1463040 });
const titleSizeOf = (title) => (title.length > 70 ? 24 : title.length > 48 ? 28 : 34);
const coverSizeOf = (title) => (title.length > 60 ? 36 : 44);
const coverStyle = (size, colour) => `<a:lvl1pPr marL="0" indent="0" algn="l"><a:buNone/><a:defRPr sz="${size * 100}">${solid(colour)}</a:defRPr></a:lvl1pPr>`;

/** A title slide is navy all over; every other slide is paper with a navy band behind its title. */
const LAYOUTS = Object.freeze({
  title: Object.freeze({
    name: 'Title slide', type: 'title', background: COLOURS.navy,
    shapes: () => brandMark(2, { x: 822960, y: 685800, width: 731520 })
      + label(5, 'Site name', { x: 1691640, y: 685800, width: 4572000, height: 731520 }, 'Maths Courses', { size: 24, color: COLOURS.white, bold: true, font: FONTS.heading })
      + shape(6, 'Rule', { x: 914400, y: 4114800, width: 1828800, height: 64008 }, { fill: COLOURS.gold })
      + placeholder(8, 'Title', 'type="ctrTitle"', COVER_TITLE, undefined, { anchor: 'b', style: coverStyle(44, COLOURS.white) })
      + placeholder(9, 'Subtitle', 'type="subTitle" idx="1"', COVER_TEXT, undefined, { style: coverStyle(24, COLOURS.goldLight) }),
  }),
  content: Object.freeze({ name: 'Title and content', type: 'obj', placeholders: () => placeholder(11, 'Text', 'type="body" idx="1"', BODY) }),
  diagram: Object.freeze({
    name: 'Title, text and large diagram', type: 'twoObj',
    placeholders: () => placeholder(11, 'Text', 'type="body" idx="1"', { ...BODY, width: 3840480 })
      + placeholder(12, 'Diagram', 'sz="half" idx="2"', { ...BODY, x: BODY.x + 3840480 + GAP, width: BODY.width - 3840480 - GAP }),
  }),
});
const LAYOUT_ORDER = Object.keys(LAYOUTS);

const header = () => shape(2, 'Title band', BAND, { fill: COLOURS.navy })
  + shape(3, 'Gold rule', { x: 0, y: BAND.height, width: SLIDE.width, height: 54864 }, { fill: COLOURS.gold })
  + brandMark(4, { x: 11155680, y: 228600, width: 640080 })
  + label(7, 'Footer', FOOTER_BOX, 'Maths Courses  \u00b7  mathscourses.uk', { size: 12, color: COLOURS.inkSoft });

const background = (colour) => `<p:bg><p:bgPr>${solid(colour)}<a:effectLst/></p:bgPr></p:bg>`;
const tree = (shapes, colour) => `<p:cSld>${colour ? background(colour) : ''}<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapes}</p:spTree></p:cSld>`;

const pictureXml = (id, rel, alt, box) => `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="Diagram ${id}" descr="${xml(alt)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rel}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(box)}${preset('rect')}</p:spPr></p:pic>`;

/** A native table, its first row and column bold, with its caption as the name a screen reader gets. */
function tableXml(id, { caption, rows }, { x, y, width, height, rowHeight, size }) {
  const columns = Math.max(...rows.map((r) => r.length));
  // The first column usually holds the row's name, so it is twice as wide as the others.
  const unit = Math.floor(width / (columns + 1));
  const widths = Array.from({ length: columns }, (_, i) => (i === 0 ? unit * 2 : unit));
  const line = (side) => `<a:${side} w="12700">${solid(NAVY)}</a:${side}>`;
  const cell = (value, head) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="ctr"/>${textRuns(value, { size, bold: head, color: NAVY })}</a:p></a:txBody><a:tcPr marL="45720" marR="45720" anchor="ctr">${['lnL', 'lnR', 'lnT', 'lnB'].map(line).join('')}${solid(head ? COLOURS.line : COLOURS.white)}</a:tcPr></a:tc>`;
  const body = rows.map((row, r) => `<a:tr h="${rowHeight}">${widths.map((_, i) => cell(row[i] ?? '', r === 0 || i === 0)).join('')}</a:tr>`).join('');
  return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table" descr="${xml(caption)}"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${width}" cy="${height}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>${widths.map((w) => `<a:gridCol w="${w}"/>`).join('')}</a:tblGrid>${body}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
}

const CARD_IDS = 20;
/** A card: a coloured heading strip with its name in white, and its lines on white below. */
function cardXml(card, i, box, size) {
  const id = CARD_IDS + i * 4;
  const strip = { ...box, height: CARD_HEADING };
  const inside = { x: box.x, y: box.y + CARD_HEADING, width: box.width, height: box.height - CARD_HEADING };
  const lines = card.lines.map((line) => paragraphXml({ size, font: FONTS.body, align: card.isBig ? 'ctr' : '', ...line })).join('');
  return shape(id, `Card ${i + 1}`, box, { fill: COLOURS.white, line: { colour: card.colour, width: 19050 } })
    + shape(id + 1, `Card ${i + 1} strip`, strip, { fill: card.colour })
    + label(id + 2, `Card ${i + 1} heading`, strip, card.heading, { size: 22, color: COLOURS.white, bold: true, align: 'ctr', font: FONTS.heading })
    + `<p:sp><p:nvSpPr><p:cNvPr id="${id + 3}" name="Card ${i + 1} text"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(inside)}${preset('rect')}<a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" anchor="${card.isBig ? 'ctr' : 't'}">${NO_SHRINK}</a:bodyPr><a:lstStyle/>${lines}</p:txBody></p:sp>`;
}
/** Which part of the lesson this is, at the foot of the slide on the right. */
const STAGE_BOX = Object.freeze({ x: 6035040, y: FOOTER_BOX.y, width: 5745480, height: FOOTER_BOX.height });

const slideTitle = (title, size, colour, type, box, anchor) => placeholder(2, 'Title', `type="${type}"`, box, `<a:p>${textRuns(title, { size, bold: true, color: colour })}</a:p>`, { anchor });

function slideXml(slide, imageRel, links) {
  const paragraphs = slide.paragraphs.map((p) => (p.link ? { ...p, linkRel: links.get(p.link) } : p));
  let shapes;
  if (slide.layout === 'title') {
    const lines = paragraphs.map((p) => paragraphXml({ ...p, size: 24, color: COLOURS.goldLight })).join('');
    shapes = slideTitle(slide.title, coverSizeOf(slide.title), COLOURS.white, 'ctrTitle', COVER_TITLE, 'b')
      + (lines ? placeholder(3, 'Subtitle', 'type="subTitle" idx="1"', COVER_TEXT, lines) : '');
  } else {
    const text = paragraphs.length ? placeholder(3, 'Text', 'type="body" idx="1"', slide.text, paragraphs.map((p) => paragraphXml({ size: slide.size, align: slide.room === 'statement' ? 'ctr' : '', ...p })).join(''), { anchor: slide.room === 'statement' ? 'ctr' : 't' }) : '';
    const picture = slide.image ? shape(6, 'Card', slide.card, { fill: COLOURS.white, line: { colour: COLOURS.line, width: 12700 } })
      + pictureXml(4, imageRel, slide.image.alt, slide.picture)
      + (slide.caption ? label(7, 'Scale note', slide.caption, slide.image.caption, { size: 14, color: COLOURS.inkSoft, align: 'ctr' }) : '') : '';
    const table = slide.table ? tableXml(5, slide.tableData, slide.table) : '';
    shapes = slideTitle(slide.title, titleSizeOf(slide.title), COLOURS.white, 'title', TITLE_BOX, 'ctr') + text + table + picture
      + (slide.cards ?? []).map((card, i) => cardXml(card, i, slide.cardBoxes[i], slide.cardSize)).join('')
      + (slide.stage ? label(8, 'Stage', STAGE_BOX, slide.stage, { size: 12, color: COLOURS.inkSoft, align: 'r' }) : '');
  }
  return `${HEAD}<p:sld ${NS}>${tree(shapes)}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}

const notesXml = (notes) => `${HEAD}<p:notes ${NS}>${tree(`<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide image"/><p:cNvSpPr/><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${notes.map((line) => `<a:p>${textRuns(line, { size: 12, color: '000000' })}</a:p>`).join('')}</p:txBody></p:sp>`)}</p:notes>`;

const relsXml = (rels) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.map(([id, type, target, mode]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${xml(target)}"${mode ? ` TargetMode="${mode}"` : ''}/>`).join('')}</Relationships>`;

const CLR_MAP = 'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"';

function themeXml() {
  const colour = (name, value) => `<a:${name}><a:srgbClr val="${value}"/></a:${name}>`;
  const colours = [['dk1', NAVY], ['lt1', COLOURS.white], ['dk2', NAVY], ['lt2', COLOURS.paper], ['accent1', NAVY], ['accent2', COLOURS.gold], ['accent3', '1E7A46'], ['accent4', 'AD1F5C'], ['accent5', '6B3FA0'], ['accent6', 'B45309'], ['hlink', '0B5CAD'], ['folHlink', '6B3FA0']];
  const font = (face) => `<a:latin typeface="${face}"/><a:ea typeface=""/><a:cs typeface=""/>`;
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const line = `<a:ln w="9525">${fill}</a:ln>`;
  const effect = '<a:effectStyle><a:effectLst/></a:effectStyle>';
  return `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Maths Courses"><a:themeElements><a:clrScheme name="Maths Courses">${colours.map(([n, v]) => colour(n, v)).join('')}</a:clrScheme><a:fontScheme name="Maths Courses"><a:majorFont>${font(FONTS.heading)}</a:majorFont><a:minorFont>${font(FONTS.body)}</a:minorFont></a:fontScheme><a:fmtScheme name="Maths Courses"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${line.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${effect.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
}

const styleLevel = (size, face, extra = '', before = '') => `<a:lvl1pPr algn="l" ${extra || 'marL="0" indent="0"'}>${before}<a:defRPr sz="${size * 100}"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="${face}"/></a:defRPr></a:lvl1pPr>`;
const TX_STYLES = `<p:txStyles><p:titleStyle>${styleLevel(34, '+mj-lt')}</p:titleStyle><p:bodyStyle>${styleLevel(28, '+mn-lt', 'marL="342900" indent="-342900"', '<a:spcBef><a:spcPts val="1000"/></a:spcBef><a:buChar char="&#8226;"/>')}</p:bodyStyle><p:otherStyle>${styleLevel(18, '+mn-lt')}</p:otherStyle></p:txStyles>`;

function fixedParts() {
  const master = `${HEAD}<p:sldMaster ${NS}>${tree(header() + placeholder(10, 'Title', 'type="title"', TITLE_BOX, undefined, { anchor: 'ctr', style: coverStyle(34, COLOURS.white) }) + placeholder(11, 'Text', 'type="body" idx="1"', BODY), COLOURS.paper)}<p:clrMap ${CLR_MAP}/><p:sldLayoutIdLst>${LAYOUT_ORDER.map((_, i) => `<p:sldLayoutId id="${2147483649 + i}" r:id="rId${i + 1}"/>`).join('')}</p:sldLayoutIdLst>${TX_STYLES}</p:sldMaster>`;
  const parts = {
    'ppt/theme/theme1.xml': themeXml(),
    'ppt/theme/theme2.xml': themeXml(),
    'ppt/slideMasters/slideMaster1.xml': master,
    'ppt/slideMasters/_rels/slideMaster1.xml.rels': relsXml([...LAYOUT_ORDER.map((_, i) => [`rId${i + 1}`, 'slideLayout', `../slideLayouts/slideLayout${i + 1}.xml`]), [`rId${LAYOUT_ORDER.length + 1}`, 'theme', '../theme/theme1.xml']]),
    'ppt/notesMasters/notesMaster1.xml': `${HEAD}<p:notesMaster ${NS}>${tree(placeholder(2, 'Slide image', 'type="sldImg"', { x: 381000, y: 685800, width: 6096000, height: 3429000 }) + placeholder(3, 'Notes', 'type="body" idx="1"', { x: 685800, y: 4343400, width: 5486400, height: 4114800 }))}<p:clrMap ${CLR_MAP}/></p:notesMaster>`,
    'ppt/notesMasters/_rels/notesMaster1.xml.rels': relsXml([['rId1', 'theme', '../theme/theme2.xml']]),
  };
  LAYOUT_ORDER.forEach((key, i) => {
    const layout = LAYOUTS[key];
    // A title slide leaves the master's band out and draws its own shapes.
    const own = layout.shapes ? layout.shapes() : placeholder(10, 'Title', 'type="title"', TITLE_BOX, undefined, { anchor: 'ctr' }) + layout.placeholders();
    parts[`ppt/slideLayouts/slideLayout${i + 1}.xml`] = `${HEAD}<p:sldLayout ${NS} type="${layout.type}"${layout.shapes ? ' showMasterSp="0"' : ''} preserve="1">${tree(own, layout.background).replace('<p:cSld>', `<p:cSld name="${layout.name}">`)}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
    parts[`ppt/slideLayouts/_rels/slideLayout${i + 1}.xml.rels`] = relsXml([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]);
  });
  return parts;
}

const ZIP_DATE = new Date(Date.UTC(2020, 0, 1, 12));

/**
 * A .pptx file, or with `template` a .potx one. A slide with layout "title" is a title slide; the others are laid out here,
 * and one whose text will not fit at a readable size carries on to another.
 * @param {{ title: string, template?: boolean, slides: { layout?: 'title', title: string, body?: object[], table?: { caption: string, rows: string[][] } | null, notes?: string[], stage?: string, room?: 'big' | 'statement', cards?: { heading: string, colour: string, lines: object[], isBig?: boolean }[], image?: { png: Uint8Array, width: number, height: number, units?: number, alt: string, caption?: string } }[] }} deck
 * @returns {Uint8Array}
 */
export function writePptx({ title, template = false, slides: entries }) {
  const slides = entries.flatMap((entry) => laidOut({ ...entry, tableData: entry.table }));
  const parts = fixedParts();
  const media = new Map();
  const overrides = [
    ['ppt/presentation.xml', `${PML}.${template ? 'template' : 'presentation'}.main+xml`],
    ['ppt/slideMasters/slideMaster1.xml', `${PML}.slideMaster+xml`],
    ...LAYOUT_ORDER.map((_, i) => [`ppt/slideLayouts/slideLayout${i + 1}.xml`, `${PML}.slideLayout+xml`]),
    ['ppt/notesMasters/notesMaster1.xml', `${PML}.notesMaster+xml`],
    ['ppt/theme/theme1.xml', 'application/vnd.openxmlformats-officedocument.theme+xml'],
    ['ppt/theme/theme2.xml', 'application/vnd.openxmlformats-officedocument.theme+xml'],
    ['docProps/core.xml', 'application/vnd.openxmlformats-package.core-properties+xml'],
    ['docProps/app.xml', 'application/vnd.openxmlformats-officedocument.extended-properties+xml'],
  ];

  slides.forEach((slide, i) => {
    const n = i + 1;
    const layout = slide.layout ?? (slide.image ? 'diagram' : 'content');
    const rels = [['rId1', 'slideLayout', `../slideLayouts/slideLayout${LAYOUT_ORDER.indexOf(layout) + 1}.xml`]];
    if (slide.image) {
      if (!media.has(slide.image.png)) media.set(slide.image.png, `image${media.size + 1}.png`);
      rels.push(['rId2', 'image', `../media/${media.get(slide.image.png)}`]);
    }
    if (slide.notes?.length) {
      rels.push(['rId3', 'notesSlide', `../notesSlides/notesSlide${n}.xml`]);
      parts[`ppt/notesSlides/notesSlide${n}.xml`] = notesXml(slide.notes);
      parts[`ppt/notesSlides/_rels/notesSlide${n}.xml.rels`] = relsXml([['rId1', 'notesMaster', '../notesMasters/notesMaster1.xml'], ['rId2', 'slide', `../slides/slide${n}.xml`]]);
      overrides.push([`ppt/notesSlides/notesSlide${n}.xml`, `${PML}.notesSlide+xml`]);
    }
    // A web address is a relationship of the slide that points outside the file.
    const links = new Map();
    for (const { link } of slide.paragraphs) {
      if (!link || links.has(link)) continue;
      links.set(link, `rIdLink${links.size + 1}`);
      rels.push([links.get(link), 'hyperlink', link, 'External']);
    }
    parts[`ppt/slides/slide${n}.xml`] = slideXml(slide, 'rId2', links);
    parts[`ppt/slides/_rels/slide${n}.xml.rels`] = relsXml(rels);
    overrides.push([`ppt/slides/slide${n}.xml`, `${PML}.slide+xml`]);
  });

  const masterRel = 'rId1';
  parts['ppt/presentation.xml'] = `${HEAD}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="${masterRel}"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 4}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${SLIDE.width}" cy="${SLIDE.height}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`;
  parts['ppt/_rels/presentation.xml.rels'] = relsXml([[masterRel, 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'notesMaster', 'notesMasters/notesMaster1.xml'], ['rId3', 'theme', 'theme/theme1.xml'], ...slides.map((_, i) => [`rId${i + 4}`, 'slide', `slides/slide${i + 1}.xml`])]);
  parts['docProps/core.xml'] = `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xml(title)}</dc:title><dc:creator>Maths Courses</dc:creator><cp:lastModifiedBy>Maths Courses</cp:lastModifiedBy></cp:coreProperties>`;
  parts['docProps/app.xml'] = `${HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Maths Courses</Application></Properties>`;
  parts['_rels/.rels'] = `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${REL}/extended-properties" Target="docProps/app.xml"/></Relationships>`;
  parts['[Content_Types].xml'] = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${overrides.map(([part, type]) => `<Override PartName="/${part}" ContentType="${type}"/>`).join('')}</Types>`;

  const files = {};
  for (const name of Object.keys(parts).sort()) files[name] = strToU8(parts[name]);
  for (const [png, name] of media) files[`ppt/media/${name}`] = [png, { level: 0 }];
  return zipSync(files, { mtime: ZIP_DATE, level: 6 });
}
