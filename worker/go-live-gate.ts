// The contact form's go-live gate. The form ("Tell us about this page"), the quick ratings and the daily digest ship
// switched off: nothing is emailed or counted until the security review has passed. This one constant is the code-level
// gate. While it is false the Worker ignores the FEEDBACK_ENABLED and RATING_ENABLED secrets and every route answers
// "paused", so a stray secret cannot switch the form on early. After the review passes, set it to true; the secrets
// then decide, as before (see CLAUDE.md, "Go-live steps").
import type { FeedbackSettings } from './types.ts';

export const FEEDBACK_SENDING_APPROVED = false;

export function applyGoLiveGate(settings: FeedbackSettings, approved: boolean = FEEDBACK_SENDING_APPROVED): FeedbackSettings {
  if (approved) return settings;
  return { ...settings, feedbackEnabled: undefined, ratingEnabled: undefined };
}
