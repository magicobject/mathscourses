// The privacy page has two lines only the site's owner can write (who runs the site, and how to contact them). They
// are left as marked placeholders while the site is not live. This check makes the build FAIL if the go-live switch
// (SITE_IS_LIVE in site.config.mjs) is on while either placeholder is still in the page, so the site cannot go live
// with a placeholder on it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_IS_LIVE } from '../site.config.mjs';
import { FEEDBACK_SENDING_APPROVED } from '../worker/sending-approved.mjs';

/** A square-bracketed placeholder such as "[CONTROLLER WORDING &mdash; owner to decide]" (any dash). */
const PLACEHOLDER = /\[(?:CONTROLLER WORDING|CONTACT ROUTE)[^\]]*owner to decide\]/g;

export function findPrivacyPlaceholders(html) {
  return html.match(PLACEHOLDER) ?? [];
}

export function assertNoPrivacyPlaceholdersWhenLive(html, isLive = SITE_IS_LIVE) {
  const placeholders = findPrivacyPlaceholders(html);
  if (isLive && placeholders.length > 0) {
    throw new Error(`privacy: the site is live or the form is approved to send, but public/privacy.html still has ${placeholders.length} placeholder(s) for the owner to fill in: ${placeholders.join(' ')}`);
  }
}

/**
 * True when the code-level go-live gate for the form has been opened. The value is imported from
 * worker/sending-approved.mjs, the same module the Worker uses, so nothing is parsed and it cannot be misread.
 */
export function readSendingApproved() {
  return FEEDBACK_SENDING_APPROVED;
}

/**
 * Reads the built privacy page and applies the check. Called at the end of the build. The placeholders must be filled
 * in before the SITE goes live AND before the FORM can send anything, whichever comes first.
 */
export function checkBuiltPrivacyPage(root, isLive = SITE_IS_LIVE || readSendingApproved()) {
  assertNoPrivacyPlaceholdersWhenLive(readFileSync(join(root, 'public/privacy.html'), 'utf8'), isLive);
}
