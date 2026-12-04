// The contact form's go-live switch, in plain JavaScript so the Worker (go-live-gate.ts), the build
// (scripts/privacy-placeholders.mjs) and the tests all import the same value instead of parsing it.
// Set it to true only in its own PR, after the security-engineer release check has passed and the
// privacy page has no placeholders left (the build refuses otherwise). See CLAUDE.md, "Go-live steps".
export const FEEDBACK_SENDING_APPROVED = false;
