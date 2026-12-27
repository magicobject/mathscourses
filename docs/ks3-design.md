# KS3 book: design (draft 1, 30 Nov 2026)

Plan: [ks3-plan.md](ks3-plan.md) (section 2, "Audience and tone", and section 4, what changes compared with KS2). Units: [ks3-syllabus.md](ks3-syllabus.md). Compare [ks2-design.md](ks2-design.md).

## Principles
- **Older, calmer, cleaner.** Students are 11 to 14. A plain system font for text and headings (the book loads no web fonts), more white space, compact "unit cards", a quiet accent. The site hero's decorative gold circle is dropped on KS3 (it is not needed, and on a phone it sat over the Start button and took its taps).
- **No mascots.** No Pip, Dot or Captain Count; the page and the guide voice are just the book. A test checks the pages for the old names.
- **One accent per year**, three of them: Year 7 teal, Year 8 blue, Year 9 plum. They are muted, so a unit page does not shout. The strand (Number, Algebra, Ratio, Geometry, Probability, Statistics) is shown by its word on every card, never by colour (the plan's "one colour per strand" was changed to one per year for the build brief; the strand stays a word and a filter on the hub).
- **Light and dark both first-class.** book.css has no dark mode, so inside `.ks3` its own tokens (`--white`, `--paper`, `--ink`, `--line` ...) flip too, as KS2 does, and the shared parts (question cards, hero, clues, progress bar) follow.
- **Quiet rewards.** A right answer gets a green border and a tick badge ("Right"), the Check button switches off, the message says "Well done. Here is why:". The badge animates only under `prefers-reduced-motion: no-preference`. No streaks, timers or confetti.
- **The tools are operated, not just looked at** (plan section 5): number line with negatives and decimals, algebra tiles, graph plotter. Each is keyboard operable, says what changed in words in a polite live region, and has a plain `<p>` inside its box that shows without JavaScript.

## Colours: one per year, computed against WCAG AA
Ink `#1b2330` on paper `#ffffff` is 15.79:1. Dark mode ink `#eef1f6` on `#12151c` is 16.13:1. Ink on the tinted page `#fdf1d6` (reading options) is 14.09:1.

| Year | accent (light) | tint (light) | accent on white | ink on tint | accent on tint | accent on tinted page | accent (dark) | tint (dark) | accent on dark bg | dark ink on dark tint | dark accent on dark tint |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Y7 teal | `#0b6770` | `#e4f2f3` | 6.59 | 13.76 | 5.74 | 5.87 | `#6cd0d6` | `#10282b` | 10.12 | 13.63 | 8.55 |
| Y8 blue | `#2f4fa2` | `#e8edf9` | 7.61 | 13.47 | 6.49 | 6.78 | `#9fb6ff` | `#151d38` | 9.23 | 14.67 | 8.39 |
| Y9 plum | `#8a3a7a` | `#f5e8f2` | 7.08 | 13.32 | 5.97 | 6.31 | `#e8a5da` | `#2b1727` | 9.42 | 14.78 | 8.63 |

All pairings clear 4.5:1 (normal text). Where a fill is the accent and the text on it is paper (the question number badge, the voice switch when on, a hovered Start button) the ratio is the same as accent on paper: 6.59 / 7.61 / 7.08 light, 10.12 / 9.23 / 9.42 dark. Any new pairing is computed (relative luminance) and added here before use.

### Shared tokens flipped in dark mode
| Pairing | Where | Ratio |
|---|---|---|
| dark ink `#eef1f6` on card `#1a1f2b` | question cards, fold summaries | 14.55 |
| soft ink `#c3cad8` on `#1f2531` | disabled Check button | 9.33 |
| right-answer green `#7be0a0` on card `#1a1f2b`, and the card colour on the green badge | green border, "Right" badge | 10.21 |
| wrong-answer salmon `#ffb0a0` on card `#1a1f2b` | wrong-answer messages | 9.39 |
| `--white` on `--c-right` `#15702f`, light mode (unchanged from KS2) | "Right" badge | 6.19 |

### Hero controls and the hub
| Pairing | Where | Light | Dark |
|---|---|---|---|
| white ring on the navy hero `#0f2440` | focus ring, progress track and fill in the unit hero | 15.59 | |
| dark card colour `#1a1f2b` on the pale hero `#e6e9ff` | same, in dark mode | | 13.70 |
| ink on paper | Start button, strand filter, "what each unit covers" switch, fold summaries | 15.79 | 16.13 |
| paper on ink | the strand filter and the switch when pressed (they also gain a tick, so state is never colour alone) | 15.79 | 16.13 |
| ink on a planned card's tint (worst year: Y9 light) | hub card text | 13.32 | 13.63 (Y7 dark, worst) |
| ink on the "Coming soon" and "GCSE preview" chips | chips on a tint | 13.32 | 13.63 |

### Graphs and the number line
Axes, ticks, the zero mark and every label are ink (15.79 light, 16.13 dark). The line is the accent with a round cap and 4px weight (at least 6.59 on white, 5.74 on the tint). The trace dot is paper with an ink ring. The grid lines are `#c9d1de` on white (1.54) and `#3d4658` on `#12151c` (1.93): they are decoration, not information, because the axes, tick labels and the written description and point readout say everything the grid shows (a student who cannot see the grid loses nothing). The algebra tiles use shape as well as colour: an x tile is long and filled with the accent, a one tile is a small paper square, and a negative tile is dashed with hatching and a minus sign.

- **Two dark-mode states (27 Dec 2026).** The "nearly" message is `#ffd27a` on the question card `#1a1f2b` (11.57:1; book.css's `#7a4a00` was about 2.2:1). With "Tinted page" on in the dark, cards keep the dark surface, not the tint's cream (the pale ink was 1.06:1 on it).

## Hub
Hero (h1, one-line lead, privacy note, "Coming soon" and "GCSE preview" note), a "Jump to a year" row, then a "Show: All strands / Number / Algebra ..." filter (toggle buttons, by keyboard, with a polite "Showing 32 units" count), a switch for each card's curriculum wording, then Year 7, 8 and 9 sections of cards. A card is: title (the whole card links once the unit is live), strand word, optional dashed "GCSE preview" chip, "Coming soon" chip, one plain line (`blurb`, at most 70 characters), and the curriculum wording behind the switch. Planned cards are dashed on a year tint; live cards are solid on paper with a coloured left edge.

## Unit page (same markup contract as KS2 missions)
`<main class="book ks3 ks3-y7" data-book-page="topic" data-topic="...">` with a hero (eyebrow, h1, `<p class="lead">`, progress line), breadcrumb, `{prereqs}` (KS2 missions it needs link into the KS2 book), `{words}`, sections, `{unlocks}`. The build adds the Start button ("Start the unit", after the lead paragraph) and the Voice on/off switch; `ks3.mjs` folds "What to know first", "Words you need" and the skip/print bar into closed `<details>` on a phone (600px or less) and moves focus to the first lesson heading when Start is pressed.

Sizes: tap targets at least 44px; body text 17px (16px at 320px, 20px from 1200px up for a classroom board); no horizontal scroll at 320px; the symbol keys under the answer box stay on (students type negatives, fractions and percentages).

## Private working pages
`/courses/ks3/tools.html` shows every tool on its own, with a question card, so each tool and the success state are tested before a unit uses them. `/courses/ks3/audio-review.html` is the recordings review page. Both are noindex, not in the sitemap or the search index, and not linked from anywhere.

## Review fixes (30 Nov 2026)
- **Unit hero in dark mode.** book.css flips `--navy` to a pale colour in dark mode, which left the lead and the gold eyebrow unreadable. The KS3 hero now keeps its own colours (`--hero-bg`, `--hero-fg`, `--hero-soft` in ks3.css): the navy gradient in light mode, a dark panel `#1f2531` in dark mode, with the year accent as the bottom rule. Hero controls (focus ring, progress bar, voice switch ring) use `--hero-fg`.

| Pairing | Where | Light | Dark |
|---|---|---|---|
| hero text `#ffffff` on navy `#0f2440` / `#eef1f6` on `#1f2531` | h1, progress line, focus ring | 15.59 | 13.57 |
| hero soft text `#d9e0ea` / `#c3cad8` on the same | lead paragraph | 11.73 | 9.33 |
| eyebrow `#e4c886` on its translucent gold chip over the hero | "Year 7 - Number" | 7.58 | 7.31 |
| Y9 accent `#e8a5da` on the dark hero `#1f2531` | bottom rule (widest need: 3:1) | | 7.92 |
| `--ink-soft` `#4a5568` on `--paper-dim` `#efe9db` | disabled Check button text | 6.22 | |
| `--ink-soft` `#c3cad8` on `--paper-dim` `#1f2531`, and the same colour as its 2px border | disabled Check text and border | | 9.33 |

- Check is ink on paper (`#1b2330` on `#ffffff`, 15.79) with an accent hover (paper on the accent, 6.59 or more); no cream pill, no emoji icon. A disabled Check is a pale panel with soft ink text and a 2px soft-ink border, so it reads as switched off and still has a visible edge.
- **Labels on a phone.** The pictures scale down with the screen, so labels grow in picture units: number line 44 units (about 14.9px at a 320px screen), graph 29 units. To make room, every other number-line label (counting from zero) and every odd graph label is hidden at 500px and below. A test measures the rendered size at 320 and 375px.
- **Hub.** Titles 20px bold, blurbs 15px regular. The legend explains "Coming soon" and "GCSE preview" once, beside the filter. Filter chips follow the strand order (Number, Algebra, Ratio, Geometry, Probability, Statistics), and each year's count follows the filter ("0 of 9 Algebra units ready").
- **Tools.** The number line takes a click, tap or drag (snapping to the hop size). The graph plotter says out loud when a value is clamped, in the polite region and as text by the field. Algebra tiles use short grouped buttons (+1, -1, +x, -x, divide by 2, divide by 3) with full spoken names, and stack the two sides with the equals sign between them below 500px.

## Pilot review fixes, round 2 (30 Nov 2026)
- **A wrong multiple-choice option in dark mode** used the pale light-mode pink (about 1.2:1). Dark mode now fills it `#4a1f1a` (KS3 and KS2): ink `#eef1f6` on it is 12.35:1, the label and border `#ffb0a0` 7.97:1. The "Not this one" label is on its own line under the option's words.
- **Phones:** the floating Top button is hidden at 600px and below (it covered Check); Start sits straight under the title and the lead follows; side padding is smaller at 400px and below.
- **Reading:** questions are 1.2rem or bigger, Listen and clue buttons 15px or bigger, key paragraphs and steps at most 68ch wide, short expressions never wrap (`.m`).
- **Quiet extras:** a "Challenge" or "Problem" badge (paper on ink, 15.79 light and 16.13 dark), tickable "I can" and "Did you say" lists (accent ticks), "Your five areas" and "Finished?" cards on a year tint (ink on tint, at least 13.32).

## UX review, must-fix items (7 Dec 2026)
- **Hub legend and counts come from the data** (`scripts/ks3-hub-lib.mjs`). The legend explains "Coming soon" only while a card carries that chip, and "GCSE preview" only while a card has it; with neither there is no legend. A year's count is "32 units" once every unit is live and "11 of 32 units ready" while some are not (a filtered count follows the same rule: "9 Algebra units").
- **Hub first screen on a phone** (600px or less): title, one-line lead and privacy note, the Year chips, then the filter, then the first cards. The strand buttons fold into one "Filter by strand" disclosure (open, summary hidden, on a bigger screen). "Showing all 94 units." is for screen readers until a strand is chosen. The legend and the "Parent, carer or teacher?" line sit below the cards. Headings stay h1, h2 (Year), h3 (card).
- **Cards** run in unit-number order, the entry check "Ready for Year N?" first (Year 7 has one; "Ready for GCSE?" closes Year 9 and keeps its number), and each shows "Unit N" before the strand word.
- **Answer boxes** show "Your answer" above the box. The label's full text is still "Your answer to question N" (the rest is screen-reader-only), so the accessible name is unchanged and contains the visible words. A unit hint ("Answer in degrees") is not added: there is no reliable data for it.
- **Unit page, wide screens:** from 801px the page body is left-aligned with the header and the hero's words (it was centred in an 800px or 62rem column), so one left edge runs down the page. The hero stays a band.
- **Top controls:** Reading options and On this page share one row (an open one takes the whole row). The two print buttons are one "Print" disclosure beside "Skip the basics"; on a phone they stay open inside "Skip ahead or print". "Jump to the checklist" uses the same colour as its neighbours.

| Pairing | Where | Light | Dark |
|---|---|---|---|
| ink on the question card | "Your answer" label | 15.79 | 14.55 |
| navy (`--navy`) on white (`--white`) | Print summary, "Jump to the checklist", beside "Skip the basics" (same pairing as before) | 15.59 | 13.70 |
| ink on paper | "Filter by strand" summary (border and text) | 15.79 | 16.13 |

## UX review, round 2 (9 Dec 2026)
Review: [ks3-ux-review-2026-12-09.md](ks3-ux-review-2026-12-09.md). Done here: M1, S2, S3, S4, S5, S8, S10.
- **M1, question figures.** `figure.qfig` is at most 480 x 420 px (it was as wide as the page, about 900 x 800 at 1280px). The cap is in `ks3.css` under `.ks3`, so GCSE, A-level and Further Pure figures are unchanged (they share `book.css`'s `.qfig`, but the figures' own inline `max-width` already overrode it, and their tests are untouched). On a phone (500px and below), `ks3.mjs` marks graphs (figures with grid lines) `.qfig-graph`, their number labels `.qfig-tick` (any font size) and every other tick label, counting back from the largest, `.qfig-label-minor` (hidden). Labels are sized in screen pixels, 13px for numbers and 12px for axis titles and point labels (`--qfig-unit`, picture units per pixel, is set per graph). Then, per graph, a number that would overlap an earlier one is hidden (the two origin labels), the y title and x title are moved clear of the numbers, and the viewBox grows just enough that no label is cut off. Wider screens restore the original picture. Tests check size at 320 and 375px, and that no label overlaps another or the edge on six graph units.
- **S2, skip link.** In `book.css`, so every course gets it: on focus it sits in the page above the header (never over the logo) as a white block. Ink `#1b2430` on white 15.65:1; 3px navy `#0f2440` outline against the page's paper `#f8f5ee` 14.32:1; an inner gold band `#c19a49` is decoration only (gold on white is 2.63:1, so it is never the only sign of focus).
- **S3.** The "On this page" list has no numbers of its own on KS3 (its headings already begin "2. Exact values"). Other courses are unchanged.
- **S4.** One phrase, "optional, GCSE topic", on section headings, the matching Check heading, the note under it ("This section is GCSE work. You can skip it and come back later."), the "I can" line, question tags, eyebrow, hub chip and legend, and the `covers` wording. No "preview" and no "programme" in unit text.
- **S5.** The hero switch reads "Listen buttons: on" or "off" and has no `aria-pressed` (KS3 only; KS2 keeps its toggle). It is an outline pill in the hero's own text colour: `#ffffff` on `#0f2440` 15.59, `#eef1f6` on `#1f2531` 13.57. Hover adds a 12% white wash, which only lightens the ground behind the text.
- **S8.** Inline links keep a small visible padding (.1rem), so a tinted term and its focus ring stay on their own line (`box-decoration-break: clone`); the 44px tap area is an invisible `::after` that reaches .7rem above and below. The "On this page" links and fast-route links are 44px; an "I can" row is a 44px label with the box on the first line of text.
- **S10.** The fallback wrong-answer message is "Not yet. Tap Give me a clue, or try again." (shared `book-answer.mjs`, so every course).

## UX review, round 3a (9 Dec 2026)
Review: [ks3-ux-review-2026-12-09.md](ks3-ux-review-2026-12-09.md). Done here: S1, S7, S9, C5, C6, C7. Another branch does S6, C1 to C4 and C8 to C10.
- **S1, graph plotter.** `graphPlotter` in `ks3.mjs` now builds a `.gp-layout` of three parts: `.gp-panel` (equation, m and c boxes, trace slider, sample points), `.gp-wrap` (the picture) and `.gp-readout` (the spoken description and the live region). The panel comes first in reading order. Below 900px they stack: controls above the graph, and the graph is at most `min(28rem, 60vh)` wide, so it is never taller than 60% of the screen. From 900px the controls sit in a second column beside a 28rem graph, so the graph and every control fit in one 800px-tall screen. `.gp-field-wide + .manip-points` is unchanged.
- **S7, hub progress.** The build (`scripts/build-ks3.mjs`; `countQuestions` and `compactRanges` in `scripts/ks3-hub-lib.mjs`) reads each built unit page and writes `data-questions` (how many) and `data-core` (which numbers are core, as ranges such as `1-24`) on its hub card and on the unit's "Finished?" line. A question under a heading that says "optional" is not core, until the next heading; nor is a later question whose own text says "Optional, GCSE topic" (22 Dec 2026). `ks3.mjs` reads `mc-ks3-v1` (`done` only; a damaged store counts as no answers) and marks a card **Done** (every core question answered) or **Started** (any answered); when nothing at all is answered it marks "Ready for Year 7?" **Start here**. A line under the title says where to start; with progress it becomes "Pick up where you left off" (or "Next up") with a link, and a one-line count. Nothing is stored or sent. The static line "Not sure where to start? Try Ready for Year 7?" is in the HTML for visitors without JavaScript. At 601px and wider the filter and the wording switch share a row, the legend and grown-ups lines sit below the cards (as on a phone) and the gaps are tighter, so the first row of cards is on a 1280 x 800 screen (the first card's top is at about 710px; it was at 1100px).
  Colours (computed, WCAG relative luminance): the badge is ink on paper with a 2px year-accent border; **Done** is paper on the year accent. Light: ink `#1b2330` on `#ffffff` 15.79:1; paper on accent (and accent border on paper, which needs 3:1) Y7 6.59, Y8 7.61, Y9 7.08. Dark: ink `#eef1f6` on `#12151c` 16.13:1; Y7 10.12, Y8 9.23, Y9 9.42. Done also has a tick, so the state is never colour alone. Chip hover (ink on year tint): 13.3 to 14.8 in both modes.
- **S9, symbol keys.** The row was already hidden with `visibility` (its 44 to 54px was reserved, so nothing moved on focus), but the keys only appeared once the box had focus and a phone showed four of them on every question. On KS3 the keys are now always visible and always take their row (`min-height: 44px`), and `keysForAnswers` in `book.mjs` picks them from the question: minus always; the fraction bar and decimal point together when an answer has a point or a bar (a pupil may type either form); percent only when an answer or the question text has a percent sign or the word "percent". `data-keys`, `^`, `:` and the complex, matrix and mod-arg keys work as before. GCSE, A-level and Further Pure keep the four default keys and their focus-only behaviour; KS2 still hides the row. Keys are 44px or more.
- **C5, year chips.** A visible "Jump to:" label; each chip's border is its year's accent (Y7 teal, Y8 blue, Y9 plum), its words are ink, and it is 44px high. Same pairings as above.
- **C6.** "Ready for Year 7?" and "Ready for GCSE?" are labelled "Check-up" on the hub (`isCheckUp`). Their `data-strand` stays, so the Number filter still lists them.
- **C7.** "Finished?" says "0 of 33 questions answered so far. 27 core questions finish the unit; the other 6 are optional." A unit with no optional questions says "Every question counts towards finishing the unit." "Unit complete" now means every core question is answered; optional ones are mentioned, not required.

## UX review, round 3b (9 Dec 2026)
Done here: S6, C1, C2, C3, C4, C9. Tests: `test/ks3-ux-round3-b.spec.ts`. (S1, S7, S9, C5, C6, C7 are round 3a.)
- **S6, compact header on a phone (700px and below, every course and the main pages).** Shared CSS (style, book): the tagline is hidden, the four menu links are one row of 44px tall links (smaller text, 10px gaps), the header scrolls away instead of sticking (main pages too), and the header button that only repeats "Courses" is hidden. The header is about 158px with the search box, down from about 215px; the search box ("Search the whole course") is unchanged. Tested at 320 and 375px on the main pages, the Courses page, the KS3 hub and a unit, and the KS2, GCSE, A-level and Further Pure homes. 1280px is unchanged. Not done: dropping "See the courses" on unit pages at 1280px (the review's suggestion; left for the owner).
- **C1.** From 801px, on KS3 unit pages the feedback block starts at the content's left edge (the page-feedback stylesheet); other courses keep the centred column.
- **C2.** KS3 breadcrumb is 16px and its first word starts at the content edge (the tap area stays 44px tall).
- **C3.** Print is its own group (`role="group"`, "Print") in the controls row beside Reading options and On this page, at every screen size; on a phone it is a closed "Print" disclosure. The "Know the basics?" bar holds only the jump links and "Skip the basics"; on a phone its fold is now called "Skip ahead" (KS2 still says "Skip ahead or print"). The KS3 parents and teachers pages were updated.
- **C4.** Dark mode strand tints for KS3, ink on tint / ink on card #1a1f2b: number #9fc4ff on #14243d 8.75 / 9.27; algebra #cfb0f2 on #261a38 8.66 / 8.74; ratio #f0b98a on #3a2410 8.34 / 9.42; geometry #8fd9a4 on #12301c 8.62 / 9.91; probability #f5a3c8 on #3a1526 8.33 / 8.59; statistics #e6cc7a on #33290d 9.07 / 10.42.
- **C9.** An axis number that covers a plotted point steps to the other side of its axis (x numbers above, y numbers to the right) when that place is clear (`ks3.mjs`). Touching only the empty line space of a number's box (about 2px) is not counted.
- **C8, left alone.** No short "what you will do" data exists for the hero: `covers` is teacher wording, and the "I can" list is far down the page. A list would be new content and would repeat "I can".
- **C10, done 10 Dec 2026 (stems changed and re-recorded).** Two stems said "integer" in `y7-negatives-calc` ("When you multiply a negative integer by a positive integer..." and "Two negative integers have a product of 24..."): they should say "whole number" and "whole numbers". Both are Listen sentences, so the test "every KS3 Listen sentence has a recording" fails until they are re-recorded, and the Piper voice is not on this machine. Edit the stems, run `npm run book:audio -- todo`, record, then prune. "integer" stays where it is taught (`y7-place-value-decimals`).

### Glossary diagrams and the glossary call-out
The large glossary diagrams (`src/book/ks3/term-figures/`) use one small palette, set as `--tf-*` tokens in `public/css/ks3.css`. Light: ink #1b2330; accents #b42318, #0b6770, #2f4fa2, #8a3a7a; fills #dbe7fa, #d9f0e0, #fbefc4, #f9dfeb; paper #ffffff (and the read tint #fdf1d6). Dark: ink #eef1f6; accents #ff9a8d, #6cd0d6, #9fb6ff, #e8a5da; fills #1f3358, #17402a, #4a3b0c, #4d1d33; paper #12151c. `test-unit/ks3-term-figures.test.mjs` computes that the ink and every accent are at least 4.5:1 on the paper and on every fill, in both modes. The home page's glossary call-out is ink on the blue fill, so it is covered by the same check.
