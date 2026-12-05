// Fills the contact page's source (src/pages/contact.html) from the shared limits, so the page and the Worker use the
// same topic list, wording and numbers (worker/limits.mjs). The page's other text is written in the source itself.
import { CONTACT_MESSAGE_MAX_CODE_POINTS, CONTACT_TOPICS, CONTACT_TOPIC_LABELS, TICKET_CLIENT_WAIT_MS } from '../worker/limits.mjs';

const escapeText = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** The topic <option> lines, in the shared order, each with the shared wording. */
export function contactTopicOptions() {
  return CONTACT_TOPICS.map((topic) => `          <option value="${topic}">${escapeText(CONTACT_TOPIC_LABELS[topic])}</option>`).join('\n');
}

export function fillContactPage(html) {
  const filled = html
    .replaceAll('{{CONTACT_TOPIC_OPTIONS}}', () => contactTopicOptions())
    .replaceAll('{{CONTACT_MAX_CODE_POINTS}}', () => String(CONTACT_MESSAGE_MAX_CODE_POINTS))
    .replaceAll('{{CONTACT_WAIT_MS}}', () => String(TICKET_CLIENT_WAIT_MS));
  if (/\{\{CONTACT_/.test(filled)) throw new Error('contact page: an unfilled {{CONTACT_...}} token is left in src/pages/contact.html');
  return filled;
}
