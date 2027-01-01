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
4. **Built 30 Dec 2026.** **Pictures inside the reasons (R4).** The 18 Year 1 number missions (PR #878), then the other 48 missions.
   Every picture was checked against its question by someone other than its author. A reason has no picture where one would only
   repeat the question's, or where nothing can draw it yet. New kinds that would fill gaps: pairs past 10, the 12 months, two
   figures side by side, a ten exchanged for ten ones, bars up to 100 with a unit, a solid with every corner or edge numbered.
5. **Built 30 Dec 2026.** **The number track on a phone (R22).** The squares were 33px wide at 390px. The track now takes the whole
   width of a phone, so they are 39px, with bigger numbers. It keeps rows of ten: "10 more" is the square below.
6. **Built 30 Dec 2026.** **The tool is the answer (R15).** Every mission now has at least one question answered by setting its tool
   and pressing Check, in a step of its own; 48 were added. Many turn the idea round ("Start on 70. Get to 90 in 4 hops."). Each was
   solved, and worked in a browser with the tool's own buttons, by someone other than its author. Left: "Tap 3 squares" in y1-bonds-10
   still asked for a typed number; it uses a "make" part-whole tool since 31 Dec 2026.
7. **Built 30 Dec 2026.** **Questions waiting for a new picture or tool.** "Which tally is right?" chooses between three drawn tallies.
   "Dot looks at you" shows Dot face on, with Dot's left hand named in the reason. The Year 1 shapes "Play first" is a corner finder
   (`public/js/ks1-corners.mjs`): tap each corner, hear the count, go on to a new shape. Looked at and left as they are: the cake and bun
   (its reason has a number line) and the cone (its reason shows the round flat face).
8. **Built 30 Dec 2026.** **Pip, Dot and Duck are seen more (R18).** One small, still picture beside the heading of the story, of "Pip shows
   you" and of the last step, never beside the child's own work (`src/book/ks1/characters.mjs`). Dot beside a slip message is not built.
9. **Built 30 Dec 2026.** **Ready for Year 3.** The check already existed: "Ready for Year 3?" (`/courses/ks2/y3-ready.html`), a warm-up on Year 2.
   The last KS1 mission now hands over to it, and so does the parents' guide. Left (KS2 plan): a "Missed Year 2? Start here" link back.
10. **Built 30 Dec 2026.** **"Hide the Listen buttons" in Reading options does nothing on a mission** (`.ks1 .ks1-step > .ks1-listen` in `ks1.css` outranked the shared rule). It works now.
11. **Built 30 Dec 2026.** **Tidy up.** Removed the Courses page's unused "coming soon" card code (`data-double-click-href` in `main.js`, `.card-soon`
    in `style.css`), and "a work in progress" from the description of the course map on the Introduction page.
12. **Built 30 Dec 2026 (owner's request).** **A page for teachers** (`/courses/ks1/teachers.html`): a mission as a lesson, the board, shared
    devices, printing, what a screen cannot teach, and generated tables of what each mission covers and builds on. Linked from the KS1
    home page and the Teachers page; the footer now names KS1. Every statement in it must stay true (`test/ks1-teachers.spec.ts`).
13. **Built 31 Dec 2026.** **Print with answers leaves some out.** Questions answered with a tool and "Is it true?" print no answer (the page for teachers says
    so). Print them, or make the answer keys the plan had (`docs/ks1-plan.md` section 11).
14. **Built 31 Dec 2026.** **A mission does not grow on a wide screen**, as KS2's do at 1200px. The page for teachers says to use the browser's zoom.

## 2. Needs a device

- Sound on an iPad and an iPhone: the first tap must unlock the voice (R23). Not checked on a real device.
- The pace of the voice, heard by a child.

## 3. Decided by the owner (built 31 Dec 2026)

The owner agreed the recommended change for each. The search box was not folded away with the other controls.

- **R13.** "Is it true?" for Year 1: Yes or No only, in place of "always, sometimes, never".
- **R8.** Fold Calm, Play and Reading options behind one Options button, so the lesson starts higher on a phone.
- **R17.** The list of missions remembers which are finished (kept on the device only).
- The fourteen points at the end of `docs/ks1-recommendations.md` (single questions whose wording or difficulty is a
  matter of judgement).
