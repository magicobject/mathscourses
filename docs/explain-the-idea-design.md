# "Explain the idea": pilot design

Plan: `docs/explain-it-plan.md`. This is the build design for the pilot (five GCSE topics: fractions, solving equations, Pythagoras, ratio, probability basics). Status: design, for `security-architect` review before any code (23 Dec 2026).

## What the student sees
A section at the end of the topic, before "I can...":
1. **Prompt:** one sentence naming the big idea, "use an example with numbers".
2. **Out loud or notes:** two choices. Out loud is the default and needs nothing. "Notes for future me" opens a text box.
3. **Check my explanation:** reveals a model explanation and a checklist of 3 or 4 points. The student ticks what they covered. Each point links back to the lesson section that teaches it.
4. Nothing is marked by a program. Nothing blocks moving on.

## Authoring
`<section class="explain-idea" data-explain="<topic-id>">` written in the topic's source page (`src/pages/courses/gcse/<topic>.html`): prompt paragraph, `<div class="explain-model">`, and `<ul class="explain-points">` whose items carry `data-back="#section-id"`. The model explanation goes through the same "answer printed nearby" checks as the rest of the page.

## Code
New module `public/js/book-explain.mjs`, imported by `book.mjs` (one module for every book). It only enhances an `.explain-idea` section; without script the model and checklist show in full.

## Data (the part to review)
- Stored in the existing per-book store (`mc-gcse-v1`) as two new fields, `notes` and `explain`:
  - `notes`: `{ topicId: string }`. `topicId` matches `^[a-z0-9-]{1,60}$`. Each note is a string cut to 1,500 characters when loaded and when saved. Anything else is dropped on load (same style as `cleanMarks`).
  - `explain`: `{ topicId: [0|1, ...] }`, at most 8 entries per topic: which checklist points were ticked.
- The note is written to the page only with `textContent` / `.value`, never as HTML.
- The textarea: `maxlength="1500"`, `autocomplete="off"`, `autocapitalize="off"`, no `name`, a visible label, a hint "Please do not write your name, your school or where you live". `spellcheck` is left to the browser.
- Saving: on input, debounced; storage errors are caught and ignored (as the rest of `book.mjs`); if saving fails, the box says so once.
- Nothing is sent anywhere: no `fetch`, no form, no analytics. The no-third-party-requests test covers the new pages.
- **Reset:** the existing "Clear my ticks on this device" button resets the whole store, so notes and ticks go with it. Its confirm text changes to say notes are deleted too.
- **Privacy page:** one sentence added under "What stays on your device": notes written in the "Explain the idea" box stay on this device only; anyone using the same browser can read them.
- Not in the pilot: the "My notes" page, printing notes, counting the box towards "Secure". Open owner decisions: whether notes print.

## Questions for the reviewer
1. Is the store the right place for free text, or should notes be in a separate key so they can be cleared alone?
2. Is the 1,500 character cap and the hint enough, given that no personal-details screen runs (nothing leaves the device)? Should the existing screen (`worker/personal-details.mjs`) warn on the page too?
3. A shared family device: is "anyone using this browser can read it" an acceptable disclosure?
4. Any injection or storage-exhaustion path in the load and save code above?

## Review result and changes (security-architect, 23 Dec 2026): BLOCK until B1 to B3, now adopted
- **B1, spellcheck:** the box has `spellcheck="false"` (a browser's enhanced spellcheck can send typed text to Google or Microsoft). `docs/explain-it-plan.md` is corrected to match.
- **B2, a separate key:** notes and ticks live in `mc-<book>-notes-v1`, not the progress store, so a stale tab or a page restored by Back cannot write a deleted note back. Each write re-reads the key and changes only that topic. On the `storage` event and on `pageshow` with `persisted`, a pending save is cancelled and the box refreshed from storage. A pending save is flushed on `pagehide`, except after a clear. Reset calls `removeItem` on the key. The save returns success or failure, so "not saved" can be shown. On load only known topic ids are kept (`Object.hasOwn`), ticks must be 0 or 1, notes are cut to 1,500 characters in code as well as by `maxlength`.
- **B3, said at the box, deletable:** beside the box: "Saved in this browser. Anyone who uses it can read this." A "Delete this note" button removes one note and keeps progress. The privacy page, `gcse/how-to-use.html` and `gcse/parents.html` wording is updated to say this site does not send notes and to name both ways to delete.
- **R1:** a note is never rendered inside `.key`, `.qtext` or `.g-entry` (Listen reads those). **R4:** only the GCSE front page has the clear button, so only GCSE gets notes in the pilot. The personal-details screen is not run (nothing is submitted).
- **DPIA:** no new one, because the site never receives the notes; `docs/dpia-page-feedback.md` gets one line saying so. "My notes" and printing need their own review.
- **Release:** `security-engineer` checks B1 to B3 before the pilot goes out.
