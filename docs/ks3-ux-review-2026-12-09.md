# KS3 UX review (9 Dec 2026)

Built in the main checkout (`npm run build` writes only gitignored `public/`; `git status` stayed clean). Served `public/` on 127.0.0.1:4791 with a small path-checked server, now stopped. Screenshots are in `C:\Users\magic\AppData\Local\Temp\claude\e30a5f0fd78e430d\a8964b13-8187-48cc-9ca1-c6afb0994614\scratchpad\ux-ks3\shots\` (called "shots/" below). Units used: Y7 `y7-negatives-calc` (number line), Y8 `y8-straight-line-graphs` and `y8-real-graphs` (figures, plotter), Y9 `y9-line-equations` (plotter) and `y9-surds` (optional preview). 320 and 1280, light and dark, reduced motion.

Not finished: Listen audio could not be heard in headless Chromium (the button changes to "Stop" correctly); I did not complete a whole unit to see the "unit complete" state; I did not test the Y8 algebra-tiles page or the number line in depth; Print output itself not checked; a cream strip at the top of two dark 320 screenshots (shots/y7-320-dark-5-wrong.png, -6-right.png) could not be reproduced, so I treated it as a capture artefact; dark focus rings need a human eye beyond my view below.

## New MUST

### M1. Figures are the wrong size at both ends (Y8 real graphs, straight-line graphs, scatter; likely every unit with `figure.qfig`)
- State: question with a graph, 1280 and 320, light and dark.
- 1280: the figure is about 900 x 800 px. A question card is 1067 px tall, so on a laptop the pupil cannot see the question, the graph and the answer box together. The "Top" button also sits over the card. shots/y8q-1280-light.png, shots/y8fig-1280-light-tool.png.
- 320: the same figure is about 226 px wide and its tick and axis labels measure 7.5 to 7.9 px (the design doc promises about 14.9 px). Unreadable for the weak readers this site is for. shots/y8q-320-dark.png, shots/y8fig-320-dark-tool.png.
- Fix: cap question figures at about 480 px wide and 420 px tall at 1280. At 320, use the same hide-every-other-label rule the graph tool uses and grow label units so the minimum is 11 px or more. Extend the 320 label-size test to `qfig` graphs, not only the tool.
- Effort: M.

## SHOULD

### S1. Graph plotter pushes its own controls off screen (Y9 line equations, Y8 gradient and straight line, Y7 coordinates)
- State: tool open, 320 and 1280. shots/y9-1280-dark-tool.png, shots/y9-320-light-tool.png.
- The graph is about 640 px tall at 1280, so the m and c boxes and the Trace slider are below the fold: the pupil changes a number and cannot see the line move.
- Fix: at 900 px and up put the controls beside the graph; below that, put them above the graph and cap the graph height to about 60vh.
- Effort: M.

### S2. Skip link is nearly invisible when focused (all pages)
- Tab 1, shots/focus-unit-1280-dark-1.png. It has no background, overlaps the logo ("aths Courses") and its focus ring is navy (15,36,64) on the navy header, so the ring cannot be seen.
- Fix: solid paper background, ink text, gold 3px outline, positioned clear of the logo.
- Effort: S.

### S3. "On this page" list double-numbers (all unit pages)
- shots/onthispage-320-light.png. An ordered list shows "2. 1. Exact values..." and "4. 2. Multiples of pi", so list number and section number disagree; a screen reader says both.
- Fix: use a plain `ul`, or drop the section number from the list text.
- Effort: S.

### S4. "(optional preview)" headings: unclear and inconsistent (11 units, e.g. Y9 surds, Y8 algebra indices, Y8 3D shapes)
- A screen reader says "heading level 2, 5. Simplifying roots, optional preview": it says optional but not what a preview is. The paragraph under it says "GCSE preview ... not part of the KS3 programme"; the hub says "GCSE preview". Three phrasings for one thing, and "programme" is adult jargon. The next heading, "Check: simplifying roots", has no marker, so someone navigating by headings does not know those questions are optional. shots/preview-320-light.png.
- Fix: one phrase everywhere. Heading "5. Simplifying roots (optional, GCSE topic)"; first line "This is GCSE work. You can skip it and come back later."; give the matching Check heading the same suffix. Say whether optional questions count in "0 of 33 questions" (they do now).
- Effort: S to M (template plus unit text).

### S5. The hero Voice switch is read twice and is visually heavy (all units)
- A button with `aria-pressed` and text "Voice: on" is announced "Voice: on, toggle button, pressed". When off it is "Voice: off, not pressed". Visually it is a solid filled pill almost as heavy as the primary "Start the unit" (shots/focus-unit-1280-dark-9.png). Code: `public/js/book.mjs` near line 738.
- Fix: a fixed label with `aria-pressed`, or a changing label without it, not both. Restyle as an outline pill so Start is the one primary action. Name what it does: "Listen buttons: on".
- Effort: S.

### S6. First screen on a phone is half site header (hub and units)
- 320: logo, four nav links ("Teachers" wraps alone) and the search box take about 215 px before the title. shots/hub-320-light-top.png, shots/y7-320-light-top.png. At 1280 the gold "See the courses" button sits on unit pages and competes with "Start the unit". Search says "Search the whole book" but KS3 is a course.
- Fix: one-row nav or a "Menu" disclosure on phones; search label "Search the courses"; drop "See the courses" on unit pages.
- Effort: M (shared header, touches other courses).

### S7. Hub: no sign of where to start or what is done (hub)
- Year 7 is 32 cards; the page is 18,449 px tall at 320. Cards show no progress. At 1280 the first screen shows no card at all: about 990 px of title, chips, filter and switch come first (shots/hub-1280-light-top.png).
- Fix: a "Started" or "Done" word on a card from `mc-ks3-v1`; tighten the vertical gaps so the first card row is visible in 800 px; a line "Not sure where to start? Try Ready for Year 7."
- Effort: M.

### S8. Small tap targets (units)
- Measured under 44 px: inline links in "What to know first" and the words strip (34 to 37 px high), the breadcrumb link, and the "I can" checkboxes (24 x 24 px). The design doc says 44 px. At 320 the box sits level with the last line of wrapped text (shots/tail-320-light-a.png).
- Fix: `min-height:44px` with inline-flex on those links; make the whole "I can" row the tap target and align the box to the first line.
- Effort: S.

### S9. Symbol keys appear only on focus and suit few questions (all questions)
- The "- / . %" row appears after the box gains focus, so the layout jumps on a phone (compare shots/y7-320-dark-3-clue1.png with the unfocused state). "Which is greater: -6 or -2?" shows "/" and "%".
- Fix: reserve the row's height; show only keys the question can use (a data attribute per question, default "-").
- Effort: M.

### S10. Fallback wrong-answer message gives no next step
- "Not yet. Read the question again, then have another go." (shots/y7-1280-light-5-wrong.png). Units carry about 40 slip messages each, so this is the fallback, but a weak reader gets no route forward.
- Fix: "Not yet. Tap Give me a clue, or try again."
- Effort: S.

## COULD

- C1. Page-feedback block starts at x=240 while content starts at x=104 (1280, shots/tail-1280-dark-b.png): align left edges. S.
- C2. Breadcrumb is about 14 px and 6 px off the content edge at 1280: make it 16 px and align. S.
- C3. "Know the basics?" row also holds Print, which is not about basics: give Print its own group. S.
- C4. Dark mode: strand chips (ALGEBRA, NUMBER) in "What this unlocks" stay pastel; use the dark tint tokens. S.
- C5. Hub year chips look like buttons but are underlined links, and are all Year 8 blue: add a visible "Jump to:" label. S.
- C6. "Ready for Year 7?" is labelled Number; call it "Check-up". S.
- C7. 30 to 33 questions per unit; "Finished?" says "0 of 30 answered so far" though not all 30 are required. Say how many are core. M.
- C8. At 1280 the hero uses only the left half; leave, or add a short "what you will do" list. S.
- C9. Worked-example figure labels collide with plotted points at 1280 ("-1" and "1" under the dots, shots/y8fig-1280-light-tool.png): offset labels or add halos. S.
- C10. Jargon in stems: "integers" (Y7 negatives Challenge). Prefer "whole numbers". S.

## Keyboard and focus (human eye needed)
- Tab order is logical: skip link, header (6 links, search), in-page controls, prerequisites, words, Listen, answer box, Check, clue. 24 stops before the first question; "Start the unit" correctly moves focus to the first lesson heading. Hub: 8 header stops, then Reading options, year chips, strand buttons.
- Dark focus ring: 3px pale ring (#e6e9ff or #eef1f6) with a dark gap; header links get a gold ring. My view: clearly visible on Start, On this page and header links (shots/focus-unit-1280-dark-9.png, -12.png). The weakest is the skip link (S2). A human should still check the teal Voice switch and the dashed clue button.
- No horizontal scroll at 320 on any page tested.
