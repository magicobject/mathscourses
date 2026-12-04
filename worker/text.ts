// Cleaning and describing text typed by an anonymous visitor (spec 3.3 "Text cleaning", AC46, AC47).

/** The zero-width joiner holds emoji sequences (a family, a flag) together, so cleaning keeps it. */
const ZERO_WIDTH_JOINER = String.fromCodePoint(0x200d);

/** Removed from notes: every control character except the line break, plus format, line and paragraph separators (not the joiner). */
const REMOVED_CHARACTERS = new RegExp(`(?![\\n${ZERO_WIDTH_JOINER}])[\\p{Cc}\\p{Cf}\\p{Zl}\\p{Zp}]`, 'gu');

/** Blanked in single-line text: all of the above including the line break. */
const SINGLE_LINE_CHARACTERS = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

/** Invisible format characters (including the joiner) and combining marks: a probe drops them so they cannot hide a link. */
const PROBE_IGNORED_CHARACTERS = /[\p{Cf}\p{M}]/gu;

/**
 * Full stops that look like dots: one dot leader (U+2024), small full stop (U+FE52), ideographic full stop (U+3002),
 * fullwidth full stop (U+FF0E), halfwidth ideographic full stop (U+FF61).
 */
const LOOKALIKE_DOTS = new RegExp(`[${String.fromCodePoint(0x2024, 0xfe52, 0x3002, 0xff0e, 0xff61)}]`, 'g');

/** A dotted IPv4 address such as 192.168.1.1, possibly followed by a path. Three-part numbers such as 1.2.3 or a date do not match. */
const DOTTED_IPV4_ADDRESS = /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?!\d)/;

/** How many code points the text has once normalised: one emoji counts as one, a letter plus accent as one. */
export function countCodePoints(text: string): number {
  return [...text.normalize('NFC')].length;
}

/** NFC-normalise, make every line break a single "\n", and remove control, format and separator characters. */
export function cleanText(text: string): string {
  return text.normalize('NFC').replace(/\r\n?/g, '\n').replace(/\t/g, ' ').replace(REMOVED_CHARACTERS, '');
}

/** Removes every control character, including line breaks (for text that must stay on one line, such as a title). */
export function toSingleLine(text: string): string {
  return text.normalize('NFC').replace(SINGLE_LINE_CHARACTERS, ' ').trim();
}

/**
 * Makes links that the visitor typed unclickable in the email, word by word (words are separated by whitespace).
 * Each word gets a throwaway "probe": NFKC-normalised, with format characters and combining marks removed, lookalike
 * full stops turned into ".", and lowercased. A word is link-like when its probe holds "://", a "." followed by a
 * letter, or a dotted IPv4 address. A link-like word is written as its probe with every "." shown as "[.]" and
 * "http"/"ftp" broken into "hxxp"/"fxp"; any other word is left exactly as typed. Links are not checked, only defanged.
 */
export function defangLinks(text: string): string {
  return text
    .split(/(\s+)/)
    .map((piece, index) => (index % 2 === 1 ? piece : defangWord(piece)))
    .join('');
}

function defangWord(word: string): string {
  const probe = word
    .normalize('NFKC')
    .replace(PROBE_IGNORED_CHARACTERS, '')
    .replace(LOOKALIKE_DOTS, '.')
    .toLowerCase();
  const isLinkLike = probe.includes('://') || /\.\p{L}/u.test(probe) || DOTTED_IPV4_ADDRESS.test(probe);
  if (!isLinkLike) return word;
  return probe
    .replace(/http(s?):\/\//g, 'hxxp$1://')
    .replace(/ftp(s?):\/\//g, 'fxp$1://')
    .replaceAll('.', '[.]');
}
