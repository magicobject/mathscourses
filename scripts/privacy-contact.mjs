// The one line of the privacy page that depends on the contact page's go-live gate (CONTACT_SENDING_APPROVED in
// worker/contact-sending-approved.mjs). While the gate is closed the page says the contact page is coming and links
// nowhere; once it is open the page links to /contact.html. The build fills {{CONTACT_ROUTE}} in src/pages/privacy.html
// with this, and test-unit/privacy-page.test.mjs checks the built page against the flag.
import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';
import { FEEDBACK_SENDING_APPROVED } from '../worker/sending-approved.mjs';

export const CONTACT_ROUTE_TOKEN = '{{CONTACT_ROUTE}}';

/** The paragraph for "How to contact us". */
export function contactRouteHtml(isApproved = CONTACT_SENDING_APPROVED) {
  if (isApproved) {
    return '<p>You can write to us on the <a href="contact.html">contact page</a>. You do not have to use it: a request about your own information can be made in any way you like.</p>';
  }
  return '<p>The contact page is not open yet. Until it opens, please use the email address below.</p>';
}

export const CONTACT_STATUS_TOKEN = '{{CONTACT_STATUS}}';

/** The first line of the "Contact form" part: says plainly when the form is not open yet, and nothing once it is. */
export function contactStatusHtml(isApproved = CONTACT_SENDING_APPROVED) {
  if (isApproved) return '';
  return '<p><strong>The contact page is not open yet.</strong> Nothing described in this part is collected until it opens. This part says what will happen then.</p>';
}

export const FEEDBACK_STATUS_TOKEN = '{{FEEDBACK_STATUS}}';

/** The note box's line under "How to contact us": says it is off while its gate is closed, and that notes cannot be answered once it is open. */
export function feedbackStatusHtml(isApproved = FEEDBACK_SENDING_APPROVED) {
  if (isApproved) {
    return '<p>The note box on each page sends what you type to us, but it cannot tell us who you are, so we cannot reply to a note. If you want an answer, use the contact page or the email address below.</p>';
  }
  return '<p>The note box on each page is switched off for now, so nothing you type there is sent.</p>';
}

/** Fills the token in a page's source. Throws if the token is missing, so the wording can never silently disappear. */
export function fillContactRoute(html, isApproved = CONTACT_SENDING_APPROVED, isFeedbackApproved = FEEDBACK_SENDING_APPROVED) {
  if (!html.includes(CONTACT_ROUTE_TOKEN)) throw new Error(`privacy: the page source has no ${CONTACT_ROUTE_TOKEN} to fill`);
  if (!html.includes(CONTACT_STATUS_TOKEN)) throw new Error(`privacy: the page source has no ${CONTACT_STATUS_TOKEN} to fill`);
  if (!html.includes(FEEDBACK_STATUS_TOKEN)) throw new Error(`privacy: the page source has no ${FEEDBACK_STATUS_TOKEN} to fill`);
  return html
    .replaceAll(FEEDBACK_STATUS_TOKEN, () => feedbackStatusHtml(isFeedbackApproved))
    .replaceAll(CONTACT_ROUTE_TOKEN, () => contactRouteHtml(isApproved))
    .replaceAll(CONTACT_STATUS_TOKEN, () => contactStatusHtml(isApproved));
}
