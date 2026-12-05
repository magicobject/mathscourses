// The privacy page has lines only the site's owner can write (who runs the site, and how to contact them). While they
// are not decided the page can carry marked placeholders. This check makes the build FAIL if the site is live, or the
// feedback form or the contact page is approved to send, while a placeholder is still in the page, or while any part
// the contact page's privacy wording must have is missing from it. So nothing can go live or send with a gap.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_IS_LIVE } from '../site.config.mjs';
import { FEEDBACK_SENDING_APPROVED } from '../worker/sending-approved.mjs';
import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';

/** A square-bracketed placeholder such as "[CONTROLLER WORDING &mdash; owner to decide]" (any dash). */
const PLACEHOLDER = /\[(?:CONTROLLER WORDING|CONTACT ROUTE)[^\]]*owner to decide\]/g;

/**
 * What the built privacy page must say once the site is live or the contact page can send (decision, 5 Dec 2026): who
 * the controller is, what the contact form collects, the lawful bases, who else handles it, how long it is kept, each
 * right, "any way you like", and the regulator. Each entry is [what it is, a pattern that finds it in the page's text].
 * The controller's name is deliberately not here: it lives in src/pages/privacy.html only.
 */
export const REQUIRED_PRIVACY_PARTS = [
  ['the controller sentence', /The data controller for this site is [A-Z][a-z]+ [A-Z][a-z]+, who is responsible/],
  ['the "Contact form" section', /<h2>Contact form<\/h2>/],
  ['what the contact form collects', /what you chose the message is about[\s\S]*the words you typed[\s\S]*your email address, but only if you choose to give one[\s\S]*nearest hour/],
  ['the lawful basis for rights requests', /Article 6\(1\)\(c\)/],
  ['the lawful basis for other messages', /Article 6\(1\)\(f\)/],
  ['the recipients: Cloudflare', /Cloudflare[\s\S]*mailbox provider/],
  ['the general retention period', /deleted 90 days after the last message/],
  ['the rights request retention period', /kept for 12 months after we close it/],
  ['the "Your rights" section', /<h2>Your rights<\/h2>/],
  ['the right of access', /\(access\)/],
  ['the right of rectification', /\(rectification\)/],
  ['the right of erasure', /\(erasure\)/],
  ['the right of restriction', /\(restriction\)/],
  ['the right of objection', /\(objection\)/],
  ['"you can make a request any way you like"', /make a request any way you like/],
  ['the regulator', /Information Commissioner/],
];

export function findPrivacyPlaceholders(html) {
  return html.match(PLACEHOLDER) ?? [];
}

/** The names of the required parts that the page does not have. */
export function findMissingPrivacyParts(html) {
  return REQUIRED_PRIVACY_PARTS.filter(([, pattern]) => !pattern.test(html)).map(([name]) => name);
}

export function assertNoPrivacyPlaceholdersWhenLive(html, isLive = SITE_IS_LIVE) {
  const placeholders = findPrivacyPlaceholders(html);
  if (isLive && placeholders.length > 0) {
    throw new Error(`privacy: the site is live or the form is approved to send, but public/privacy.html still has ${placeholders.length} placeholder(s) for the owner to fill in: ${placeholders.join(' ')}`);
  }
}

export function assertRequiredPrivacyPartsWhenLive(html, isLive = SITE_IS_LIVE) {
  const missing = findMissingPrivacyParts(html);
  if (isLive && missing.length > 0) {
    throw new Error(`privacy: the site is live or a form is approved to send, but public/privacy.html is missing: ${missing.join('; ')}`);
  }
}

/**
 * True when the code-level go-live gate for the feedback form has been opened. The value is imported from
 * worker/sending-approved.mjs, the same module the Worker uses, so nothing is parsed and it cannot be misread.
 */
export function readSendingApproved() {
  return FEEDBACK_SENDING_APPROVED;
}

/** True when the contact page's own gate has been opened (worker/contact-sending-approved.mjs). */
export function readContactSendingApproved() {
  return CONTACT_SENDING_APPROVED;
}

/**
 * Reads the built privacy page and applies both checks. Called at the end of the build. The placeholders must be
 * filled in, and the required parts present, before the SITE goes live AND before either FORM can send anything,
 * whichever comes first.
 */
export function checkBuiltPrivacyPage(root, isLive = SITE_IS_LIVE || readSendingApproved() || readContactSendingApproved()) {
  const html = readFileSync(join(root, 'public/privacy.html'), 'utf8');
  assertNoPrivacyPlaceholdersWhenLive(html, isLive);
  assertRequiredPrivacyPartsWhenLive(html, isLive);
}
