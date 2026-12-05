// The contact page's own go-live switch, in plain JavaScript so the Worker (go-live-gate.ts), the build
// (scripts/privacy-placeholders.mjs, scripts/privacy-contact.mjs, the page's metadata) and the tests all import the same
// value instead of parsing it. It is separate from FEEDBACK_SENDING_APPROVED on purpose: opening one never opens the other.
// Set it to true only in its own PR, after security-architect and security-engineer have passed it and the owner has
// set the contact secrets (see CLAUDE.md, "The contact page").
export const CONTACT_SENDING_APPROVED = false;
