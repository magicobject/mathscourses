// The one line of the privacy page that depends on the contact page's go-live gate (CONTACT_SENDING_APPROVED in
// worker/contact-sending-approved.mjs). While the gate is closed the page says the contact page is coming and links
// nowhere; once it is open the page links to /contact.html. The build fills {{CONTACT_ROUTE}} in src/pages/privacy.html
// with this, and test-unit/privacy-page.test.mjs checks the built page against the flag.
import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';

export const CONTACT_ROUTE_TOKEN = '{{CONTACT_ROUTE}}';

/** The paragraph for "How to contact us". */
export function contactRouteHtml(isApproved = CONTACT_SENDING_APPROVED) {
  if (isApproved) {
    return '<p>You can write to us on the <a href="contact.html">contact page</a>. You do not have to use it: a request about your own information can be made in any way you like.</p>';
  }
  return '<p>The contact page is not open yet. Until it opens, there is nothing on this site to send a message with.</p>';
}

export const CONTACT_STATUS_TOKEN = '{{CONTACT_STATUS}}';

/** The first line of the "Contact form" part: says plainly when the form is not open yet, and nothing once it is. */
export function contactStatusHtml(isApproved = CONTACT_SENDING_APPROVED) {
  if (isApproved) return '';
  return '<p><strong>The contact page is not open yet.</strong> Nothing described in this part is collected until it opens. This part says what will happen then.</p>';
}

/** Fills the token in a page's source. Throws if the token is missing, so the wording can never silently disappear. */
export function fillContactRoute(html, isApproved = CONTACT_SENDING_APPROVED) {
  if (!html.includes(CONTACT_ROUTE_TOKEN)) throw new Error(`privacy: the page source has no ${CONTACT_ROUTE_TOKEN} to fill`);
  if (!html.includes(CONTACT_STATUS_TOKEN)) throw new Error(`privacy: the page source has no ${CONTACT_STATUS_TOKEN} to fill`);
  return html
    .replaceAll(CONTACT_ROUTE_TOKEN, () => contactRouteHtml(isApproved))
    .replaceAll(CONTACT_STATUS_TOKEN, () => contactStatusHtml(isApproved));
}
