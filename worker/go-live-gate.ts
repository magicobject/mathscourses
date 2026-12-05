// The go-live gates. The form ("Tell us about this page"), the quick ratings and the daily digest ship switched off:
// nothing is emailed or counted until the security review has passed. FEEDBACK_SENDING_APPROVED is the code-level gate
// for those. While it is false the Worker ignores the FEEDBACK_ENABLED and RATING_ENABLED secrets and every route
// answers "paused", so a stray secret cannot switch the form on early. After the review passes, set it to true; the
// secrets then decide, as before (see CLAUDE.md, "Go-live steps").
//
// The contact page (/contact.html) has its own gate, CONTACT_SENDING_APPROVED, and its own secret, CONTACT_ENABLED.
// The two gates are independent: opening one never opens the other.
// The values themselves live in .mjs files so the build and the tests import them rather than parse this file.
import type { FeedbackSettings } from './types.ts';
import { FEEDBACK_SENDING_APPROVED } from './sending-approved.mjs';
import { CONTACT_SENDING_APPROVED } from './contact-sending-approved.mjs';

export { FEEDBACK_SENDING_APPROVED, CONTACT_SENDING_APPROVED };

export function applyGoLiveGate(settings: FeedbackSettings, approved: boolean = FEEDBACK_SENDING_APPROVED): FeedbackSettings {
  if (approved) return settings;
  return { ...settings, feedbackEnabled: undefined, ratingEnabled: undefined };
}

/** Forces the contact page's switch off while its own gate is closed, whatever the CONTACT_ENABLED secret says. */
export function applyContactGate(settings: FeedbackSettings, approved: boolean = CONTACT_SENDING_APPROVED): FeedbackSettings {
  if (approved) return settings;
  return { ...settings, contactEnabled: undefined };
}
