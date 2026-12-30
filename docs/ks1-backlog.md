# KS1 backlog

What is left to improve in the KS1 course (`/courses/ks1/`) now it is live (owner decision, 29 Dec 2026). The reasons
behind each item, and the evidence, are in `docs/ks1-recommendations.md` (the R numbers). Work from the top. Tick an
item off here in the PR that builds it.

Every item that changes a mission page follows the usual rule: someone other than its author works every answer, clue
and reason again, and every new line is recorded before it is pushed.

## 1. To build, in order

1. **Built 29 Dec 2026, checked by a second reviewer and recorded.** Small page fixes left over:
   - `y2-length`: the last "Try it" picture is described as 20 and 10 steps, but the question says 30 centimetres.
   - `y1-shapes-2d`: the "On this page" line of the first step asks about a window; the story is a wheel and a door.
   - `y2-md-facts`: add a missing-number question, as the other times pages have.
   - `y2-count-steps`: the "Try it" line in "On this page" says "what comes next", and two questions ask something else.
   - `y1-fact-families`: a clue is written with a bare "?" and is read badly aloud.
2. **Built 29 Dec 2026.** **A guide for parents and carers** (`/courses/ks1/parents.html`), as KS2, KS3 and GCSE have: how a mission works,
   what the voice does, what is kept on the device, how to sit alongside. The Parents page then links to the guide in
   place of the missions.
3. **Built 29 Dec 2026.** **The tools say their number (R7).** A counter moved, a square tapped or a hop made says the new number aloud when
   Play is on. All twelve tools speak; what each says is in `docs/ks1-design.md` section 12, item 13 (647 recordings).
4. **Pictures inside the reasons (R4).** Built 30 Dec 2026 for the 18 Year 1 number missions (124 reasons, PR #878); still to do for the other Year 1 missions and Year 2. Where a reason says "count them" or "look at the frame", show the picture it
   means, drawn from the same tokens as the page.
5. **The number track on a phone (R22).** The squares are 56px tall but about 32px wide at 390px. Wrap the track onto
   two rows, or let it scroll with the square on show kept in view.
6. **The tool is the answer (R15).** Where a question says "tap 3 squares" and then asks for a number, mark the tool
   itself.
7. **Questions waiting for a new picture or tool.** The shapes "Play first" tool; a cake and bun picture; a picture for
   "Dot looks at you"; a cone seen from its base; tally pictures as the things to choose.
8. **Pip, Dot and Duck are seen more (R18).** (Captain Count is in no KS1 mission; the hub no longer names him.) A small picture of who is speaking beside the story lines.
9. **A check that a child is ready for Year 3**, linking on to the KS2 missions, as KS3 and GCSE have for their start.
10. **"Hide the Listen buttons" in Reading options does nothing on a mission** (`.ks1 .ks1-step > .ks1-listen` in `ks1.css` outranks the shared rule). Make it work or take the option off KS1.
11. **Tidy up.** The Courses page's unused "coming soon" card code (`data-double-click-href` in `main.js`, `.card-soon`
    in `style.css`).

## 2. Needs a device

- Sound on an iPad and an iPhone: the first tap must unlock the voice (R23). Not checked on a real device.
- The pace of the voice, heard by a child.

## 3. For the owner to decide

These change an earlier decision, so nothing is built until the owner says.

- **R13.** "Is it true?" for Year 1: Yes or No only, in place of "always, sometimes, never".
- **R8.** Fold Calm, Play and Reading options behind one Options button, so the lesson starts higher on a phone.
- **R17.** The list of missions remembers which are finished (kept on the device only).
- The fourteen points at the end of `docs/ks1-recommendations.md` (single questions whose wording or difficulty is a
  matter of judgement).
