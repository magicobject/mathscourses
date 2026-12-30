# KS2 book: design (draft 1, 30 Nov 2026)

Plan: [ks2-plan.md](ks2-plan.md). Missions: [ks2-syllabus.md](ks2-syllabus.md).

## Characters (original; the owner approved Claude's choice for now)
- **Pip** — a small round robot, the guide. Explains Key ideas, says "Give me a clue" lines. Calm, kind.
- **Dot** — a curious hedgehog who makes the common mistakes in Spot the mistake ("Dot added the bottom numbers. Can you help?"). Never mocked; Dot always learns.
- **Duck** — the rubber duck from the GCSE book, for "Explain it to the Duck".
- **Captain Count** — a cheerful explorer on the mission map; appears in hooks and stickers.

All drawn as simple inline SVG (no images from elsewhere), each with a `title`; decorative copies `aria-hidden`.

## Colours: one per year, computed against WCAG AA
Body ink `#1d1b2e` on paper `#ffffff`: 16.82:1. Dark mode ink `#f4f2ff` on `#15131f`: 16.59:1.

| Year | accent (light) | tint (light) | accent on white | ink on tint | accent on tint | accent (dark) | tint (dark) | accent on dark bg | dark ink on dark tint | dark accent on dark tint |
|---|---|---|---|---|---|---|---|---|---|---|
| Y3 orange | `#a3400a` | `#ffe3cc` | 6.37 | 13.71 | 5.19 | `#ff9a5c` | `#3a2010` | 8.76 | 13.62 | 7.19 |
| Y4 green | `#1f7a3a` | `#d6f5df` | 5.38 | 14.41 | 4.61 | `#5fd68a` | `#11301c` | 10.02 | 12.98 | 7.84 |
| Y5 blue | `#1a5fb4` | `#d8e8ff` | 6.29 | 13.54 | 5.06 | `#7fb4ff` | `#0f2440` | 8.63 | 14.10 | 7.33 |
| Y6 purple | `#7a2db3` | `#efdfff` | 7.36 | 13.35 | 5.84 | `#c79bff` | `#2a1640` | 8.35 | 14.75 | 7.43 |

All pairings clear 4.5:1 (normal text). Strands are shown by **icon and label**, never colour alone. Any new pairing is computed and added here before use.

### Added with backlog 8a (30 Nov 2026)
| Pairing | Where | Light | Dark |
|---|---|---|---|
| ink on paper | Start button, hub "grown-ups" switch, fold summaries | 16.82 | 16.59 |
| paper on ink | hub switch when pressed | 16.82 | 16.59 |
| ink on tint | hub card child line and curriculum line (worst year: Y3) | 13.71 | 13.62 |
| ink on card/bys background | fold summaries | 16.82 on #ffffff | 15.38 on #1d1a2b |
| tick text `--white` on `--c-right` | "Right!" badge on a correct question | 6.19 (#ffffff on #15702f) | 10.54 (#1d1a2b on #7be0a0) |
| `--c-right` on the question card | green border of a correct question | 6.19 on #ffffff, 5.95 on the tinted page #fffaf0 | 10.54 on #1d1a2b |

### Added 3 Dec 2026: hero intro paragraph and the "Swipe sideways" hint
| Pairing | Where | Light | Dark |
|---|---|---|---|
| `--white` on the hero gradient | `.hero p.lead` (mission, parents, teachers) | 15.59 (#ffffff on navy #0f2440); 14.99 on the cream reading tint | 14.14 / 15.38 (#1d1a2b on #e6e9ff / #f4f2ff) |
| ink on paper or year tint | `.ks2-scroll-hint` (above a chart or number line that scrolls) | 16.82 on paper; 13.5 or better on the tints | 16.59 on paper; 14.1 or better on the tints |

The lead paragraph was book.css's fixed `#d9e0ea`: 1.11:1 on the pale dark-mode hero. `test/ks2-layout.spec.ts` now computes the contrast of every hero paragraph on the gradient's colour stops, in both colour schemes.

Hero controls (Start, Voice) and the progress track use `--white` for their ring, border and fill: white on the navy hero in light mode, dark ink `#1d1a2b` on the pale hero in dark mode, both far above 3:1 (about 15:1). An ink ring would vanish on the navy hero. The fold summaries and the hub switch are ink on paper (16.82 / 16.59) with an ink border. The badge animation runs only under `prefers-reduced-motion: no-preference`.

### Added 16 Dec 2026: the Challenge section and the "Explain it to the duck" clue
The Challenge section (marked by `scripts/build-ks2.mjs`) and the duck clue (`public/js/book.mjs`); colours in `public/css/ks2.css`, checked in `test/ks2-book.spec.ts`.

| Pairing | Where | Light | Dark |
|---|---|---|---|
| year accent on year tint | "Challenge" heading (large text) | 4.61 (Y4) to 5.84 (Y6) | 7.19 (Y3) to 7.84 (Y4) |
| paper on year accent | "Extra hard" badge | #ffffff: 5.38 (Y4) to 7.36 (Y6); cream reading tint #fdf1d6: 4.80 (Y4) | #15131f: 8.35 (Y6) to 10.02 (Y4) |
| ink on paper | the Challenge note | 16.82; 15.00 on the cream reading tint | 16.59 |
| year accent on year tint | the section's top and bottom borders (3:1 for UI) | 4.61 or more | 7.19 or more |
| duck yellow #ffd23f, outline #3b2a00 | the duck picture (decorative, aria-hidden) | outline on the clue box #fff7d6: 12.87 | yellow on the clue box #33290d: 9.94 |

The badge carries the words "Extra hard" and the note says what it means, so the section is never marked by colour alone.

- **Two dark-mode states (27 Dec 2026).** The "nearly" message is `#ffd27a` on the question card `#1d1a2b` (11.95:1; book.css's `#7a4a00` was about 2.2:1). With "Tinted page" on in the dark, cards keep the dark surface, not the tint's cream (the pale ink was 1.06:1 on it).

## Mission page (top to bottom)
1. Hook with Captain Count, one tap-to-try question.
2. **Remember?** 3 warm-up questions from earlier missions.
3. Chunks (5 minutes each): Pip's Key idea → manipulative to play with → worked example step by step → faded example → Check-your-knowledge (6–8 questions).
4. Flip it.
5. Spot Dot's mistake.
6. Always, sometimes, never? and Explain it to the Duck.
7. Challenge (deepen, not race ahead).
8. I can… ticks → sticker → back to the map.

Sizes: tap targets ≥ 44px; body text 20px (18px at 320px); line length ≤ 60ch; one question per screen at 320px. Audio switch in the header (remembered in localStorage); Listen button on every block when on. Celebrations respect `prefers-reduced-motion`.

## Placeholders
Every mission in the syllabus appears on the map from day one. Unwritten ones show "Coming soon" with the mission title and what it covers, no questions, and are excluded from progress.

### Added with backlog 15: stickers, filled map, confetti (1 Dec 2026)
A mission is finished when every question outside its Challenge section is done (`mc-ks2-v1`, read by `public/js/ks2-rewards.mjs`). It then wins one sticker, kept as a list of mission ids under `mc-ks2-stickers-v1` (its own key, because `book.mjs` rewrites `mc-ks2-v1` from memory on every save). "Clear my stickers and answers" on the hub (My stickers, under the last year) clears both keys after an in-page two-step (Yes, delete them / No, keep them; no pop-up). Each sticker is a drawn medal (14-point star edge) with one of the four cast (Pip, Dot, Duck, Captain Count), chosen from the mission id, never at random, in the year colours. Its name is "Sticker: <mission title>, with <cast>".

Confetti: 28 paper squares falling once (CSS animation, no sound, nothing to click). It is not drawn at all under `prefers-reduced-motion: reduce` (the message is shown instead), and a second CSS rule also hides it. There is no separate motion setting on the site, so the media query is the only switch. No streaks, timers, leaderboards or random rewards.

The map: on the hub, plain cards are paper; a finished card is filled with its year tint, gets a thick double border, a tick and the word "Finished", and its sticker (not colour alone).

| Pairing | Light | Dark |
|---|---|---|
| sticker outlines and faces: ink on paper | 16.82 | 16.59 |
| sticker medal edge: accent on tint (Y3 / Y4 / Y5 / Y6) | 5.19 / 4.61 / 5.06 / 5.84 | 7.19 / 7.84 / 7.33 / 7.43 |
| sticker accent parts (hat, spikes, beak) against the medal tint: same as above, so they read as shapes; ink on accent (2.3 to 3.1 light, 1.7 to 2.0 dark) is only an outline and carries no meaning | | |
| "Finished", earned message, sticker panel text: ink on tint (worst year) | 13.35 (Y6) | 12.98 (Y4) |
| plain hub card: ink on paper; accent border on paper (lowest Y4) | 16.82; 5.38 | 16.59; 8.35 |
| links in the panel and message: accent on tint (lowest Y4) | 4.61 | 7.19 |
| Clear my stickers and answers button and the two-step: ink on paper, ink border | 16.82 | 16.59 |

### Added with backlog 7a: put-in-order rows
Row text and Up/Down buttons: ink on paper (16.82 light, 16.59 dark). Row border: accent on paper (lowest Y4: 5.38 light; dark 8.35). Position badge: paper on accent (same pairing as the question number, 5.38 to 7.36 light, 8.35 to 10.02 dark). Disabled Up/Down are shown by a dashed border as well as aria-disabled, not by colour.

### Added 19 Dec 2026: glossary diagrams and the "Maths words" box on the hub
**Diagrams** (`src/book/ks2/term-figures.mjs`, drawn by `src/book/ks2/term-figures/lib.mjs`). Each picture is a 320 by 200 card with its own white background, so it reads the same in the glossary page (light or dark) and in the white pop-up. Colours are fixed and are the year colours above:

| Pairing | Where | Ratio |
|---|---|---|
| ink #1d1b2e on white | all labels and lines | 16.82 |
| blue #1a5fb4, orange #a3400a, green #1f7a3a, purple #7a2db3 on white | coloured words and numbers | 6.29, 6.37, 5.38, 7.36 |
| ink on the four tints | labels inside shaded shapes | 13.71, 14.41, 13.54, 13.35 |
| a colour on its own tint | coloured words inside a shaded shape | 5.19 (orange), 4.61 (green), 5.06 (blue), 5.84 (purple) |
| white on ink #1d1b2e | the digital clock and the night sky | 16.82 |
| grid grey #8c88a3 on white | grid lines and hidden-edge guides (never the only carrier of meaning) | 3.41 |

Text is 14 to 40 units (pop-up: shown 280px wide, so 14 units is about 12px; the glossary page shows it 480px wide). A picture never relies on colour alone: every coloured part is also named in words. `test-unit/ks2-term-figures.test.mjs` checks the palette, the text size, that no id or non-ASCII character is used, and that no label carries a digit a question could ask for.

**Hub box.** `.ks2-words` (the "Maths words" box under the hero): ink on the Year 5 tint, 13.54 in light mode and 14.10 in dark mode; the link is paper on ink, 16.82 and 16.59 (15.0 on the cream reading tint), with a 3px ink border. The link is at least 44px tall.

### Added 30 Dec 2026: warmer feedback, the filling sticker and the Challenge ribbon
From [ks2-visual-challenges-plan.md](ks2-visual-challenges-plan.md), section 2A. The words are in `public/js/book-praise.mjs`, the drawings in `public/js/ks2-stickers.mjs`, and what happens when in `public/js/ks2-rewards.mjs`.
- **A wrong typed answer.** The mission's own message for the slip comes first, then the checker's guess ("10 times too big"). With neither, the line changes with each try. After the second wrong answer with no clue open, the first clue opens by itself.
- **The end of a part** says one thing that is true of how the child got there, and shows the sticker with one more slice coloured in. If any of the part was answered on an earlier visit the page does not know how it went, so it only says the questions are done. Flip it is a part too; the Challenge and "Push it!" get the line but no slice.
- **The filling sticker** is at the top of the mission, in the "Your sticker" panel and beside each part ending. It has one slice for each part the sticker needs, and never empties. The words beside it always give the count, so it is never colour alone.
- **The Challenge ribbon** is won by answering every Challenge question, and is never needed for the sticker. It is kept as `ribbons` beside `earned` in `mc-ks2-stickers-v1`, and "Clear my stickers and answers" clears it.
- **The sparkle** is three small stars for under a second. It is not drawn at all under reduced motion.

| Pairing | Where | Light | Dark |
|---|---|---|---|
| year accent beside paper | a finished slice next to an unfinished one | 5.38 (Y4) or more | 8.35 (Y6) or more |
| paper on year accent | the star on the ribbon | 5.38 (Y4) or more | 8.35 (Y6) or more |
| ink on `--t-right` | the part ending's words and link | 14.55 | 11.48 |
| ink on paper | the sticker's box at the top of the mission. A box, not the bare hero: the dark theme's hero is pale, and empty slices looked filled on it | 16.82 | 16.59 |

### Added 30 Dec 2026: picture puzzles (four pilot missions)
Drawings: `src/book/ks2/pictures.mjs`. "Build it": `public/js/ks2-build.mjs`. How to write them: [ks2-authoring.md](ks2-authoring.md). No characters, coins, timers or scores: the picture is the maths. Colour never works alone: red and blue tiles carry R and B, and every shape has an ink outline.

| Pairing | Where | Light | Dark |
|---|---|---|---|
| white on red `#b3261e` / blue `#1a5fb4` | R and B on the tiles, ? on the cloth | 6.54 / 6.29 | the same: these two fills do not change |
| ink on year tint | the outline of rings and tiles; the "Picture puzzles" link beside Start | 13.35 or more | 12.98 (Y4) or more |
| ink on paper | outlines and the words on a picture | 16.82 | 16.59 |
| year accent beside paper | a shaded part next to an empty one | 5.38 (Y4) or more | 8.35 (Y6) or more |
