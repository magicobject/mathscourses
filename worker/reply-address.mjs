// The strict check on the optional reply address of the contact page. One source of truth, shared by the page (the
// build copies this file to public/js/reply-address.mjs) and the Worker, so the two can never disagree. Plain
// JavaScript so Node, the Worker and the browser can all import it.
//
// The address is only ever typed into the body of an email for a person to read: it is never a header, a recipient or
// a "reply-to". Even so it is held to a narrow shape: ASCII letters, digits and . _ % + - in the part before the "@",
// no spaces, quotes, commas, semicolons, angle brackets or line breaks, no display name, and exactly one address.
// Some real addresses (internationalised ones, or ones with quotes) are refused on purpose: the visitor can leave the
// box empty or use another address.

/** The longest address an email can carry. */
export const REPLY_ADDRESS_MAX_LENGTH = 254;
const LOCAL_PART_MAX_LENGTH = 64;
const DOMAIN_LABEL_MAX_LENGTH = 63;

const SHAPE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$/;
const DOMAIN_LABEL = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
const TOP_LEVEL_LABEL = /^[A-Za-z]{2,}$/;

/**
 * True when the text is exactly one plain address of the narrow shape above. Never trims: the page trims before it asks.
 * @param {unknown} text
 * @returns {boolean}
 */
export function isValidReplyAddress(text) {
  if (typeof text !== 'string' || text.length === 0 || text.length > REPLY_ADDRESS_MAX_LENGTH) return false;
  if (!SHAPE.test(text)) return false;
  const [localPart = '', domain = ''] = text.split('@');
  if (localPart.length > LOCAL_PART_MAX_LENGTH || localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) return false;
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  if (!labels.every((label) => label.length <= DOMAIN_LABEL_MAX_LENGTH && DOMAIN_LABEL.test(label))) return false;
  return TOP_LEVEL_LABEL.test(labels[labels.length - 1] ?? '');
}
