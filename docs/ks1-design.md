# KS1 course: design (draft 1, 18 Dec 2026)

Plan: [ks1-plan.md](ks1-plan.md). Syllabus: [ks1-syllabus.md](ks1-syllabus.md). Reading words: [ks1-word-list.md](ks1-word-list.md). Built on [ks2-design.md](ks2-design.md): anything not changed here is as KS2.

Defaults used (plan section 14): the KS2 cast drawn younger; magenta for Year 1 and teal for Year 2; Calm switch visible and off by default; "Number Island" as the working name.

## 1. Characters (the KS2 cast, younger and rounder)
Same four, same roles, so a child who meets them here sees friends again in Year 3. All original inline SVG with a `title`; decorative copies `aria-hidden`. One SVG per character with **named poses** (groups shown or hidden by a class), so an animation never redraws a character.

| Character | Role at KS1 | Poses (each a group in its SVG) |
|---|---|---|
| **Pip** (round robot) | Guide: "Pip shows you", clues, the star path | idle, wave, point, think (antenna blinks), cheer, step (walks along the star path) |
| **Dot** (hedgehog) | Makes the common slips; always learns, never mocked | idle, shrug, "hmm" (one eyebrow), oops (gentle, spikes droop a little), happy |
| **Duck** | "Tell the duck" | idle, listen (head tilt), nod |
| **Captain Count** | Opens each mission with a tiny story; on stickers and the map | idle, wave, point to the map, telescope |

Younger look: bigger head and eyes, shorter limbs, thick rounded outlines (3px at 1x, ink `#1d1b2e`), no sharp corners. Expressions never show fear, anger or sadness; the worst is "hmm". Pip and Captain Count are never gendered; Dot and Duck are "they" in the grown-up text.

## 2. Colour, computed
Same ink and paper as KS2: ink `#1d1b2e` on paper `#ffffff` is **16.82:1**; dark mode ink `#f4f2ff` on `#15131f` is **16.59:1**. Text is always dark ink on paper or on a pale tint, so "bright" comes from large areas of tint, the accents and the drawings, never from coloured text on colour. All ratios below were computed with the standard WCAG relative-luminance formula (script kept in the PR description); every one clears 4.5:1 for text and 3:1 for UI, and any new pairing is computed and added here before use.

### Year colours (new; Y3 to Y6 stay as in KS2)
| Year | accent (light) | tint (light) | accent on white | ink on tint | accent on tint | white on accent | accent (dark) | tint (dark) | dark accent on dark bg | dark ink on dark tint | dark accent on dark tint |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Y1 magenta | `#b3125f` | `#ffe0ee` | 6.63 | 13.74 | 5.41 | 6.63 | `#ff8fc4` | `#3d1228` | 8.72 | 14.44 | 7.58 |
| Y2 teal | `#0b6e73` | `#d4f4f3` | 6.01 | 14.44 | 5.16 | 6.01 | `#5fd9d6` | `#0f3335` | 10.82 | 12.29 | 8.01 |

Magenta and teal sit between KS2's orange, green, blue and purple without repeating one, and the two years are told apart by icon, label and the year words as well as colour.

### Stage backdrops (backgrounds only: text on them is ink)
| Backdrop | Value | ink on it | Y1 accent on it | Y2 accent on it |
|---|---|---|---|---|
| sky (default stage) | `#dff1ff` | 14.55 | 5.73 | 5.20 |
| sun (sticker book) | `#fff3c4` | 15.11 | 5.96 | 5.40 |
| mint (map land) | `#e3f8e8` | 15.11 | 5.95 | 5.40 |
| sky, dark | `#12263d` | 13.86 (dark ink) | 7.28 (dark Y1 accent) | 9.04 (dark Y2 accent) |
| sun, dark | `#3a3010` | 11.79 (dark ink) | 6.20 | 7.69 |

### Feedback colours
| Pairing | Light | Dark |
|---|---|---|
| A right answer's panel and tick (owner, 30 Dec 2026): `--c-right` on `--t-right` (`#15702f` on `#e1f3e6`; `#7be0a0` on `#123a22`) | 5.36 | 7.87 |
| The green edge of a right question, on paper (3:1 needed) | 6.19 (5.52 tinted) | 11.37 |
| "Right!" badge: white on `#15702f` | 6.19 | ink `#1d1a2b` on `#7be0a0`: 10.54 |
| "Have another go" note: `#7a4a00` on `#fff3d6` (amber, **not red**). Not used as built: the note is ink on paper (section 12, point 6) | 6.78 | not needed while the note is ink on paper |

Marked answers and clues take their colours from book.css, whose tints are light only; KS1's two dark themes give their own (computed 27 Dec 2026):

| Pairing in the dark (4.5:1 needed for words, 3:1 for a border) | Ratio |
|---|---|
| Ink `#f4f2ff` on the right tint `#123a22` (a right choice, a right typed answer) | 11.48 |
| Ink on the wrong tint `#4a1f1a` (a choice that is not this one) | 12.64 |
| Ink on the clue tint `#123a38` (the clue list and "Ask a friend") | 11.25 |
| "correct" `#7be0a0` on the right tint | 7.87 |
| "not this one" `#ffb0a0` on the wrong tint | 7.97 |
| "Clue A" `#7fd8d0` on the clue tint | 7.49 |
| "Tinted page" on in the dark: questions keep their dark paper `#1d1a2b` (ink on it 15.38), not the tint's cream (1.06) | 15.38 |
| Right and wrong borders on the mission stage `#12263d` | 9.50 / 8.73 |
| Right border `#7be0a0` on question paper `#1d1a2b` / page `#15131f` | 10.54 / 11.37 |
| Wrong border `#ffb0a0` on question paper / page | 9.69 / 10.46 |

The question number and "Why:" take the strand colour, gold by default. In light it is book.css's darker gold `#856322` (5.52:1 on white, 5.30:1 tinted); in the dark themes `#c19a49` on question paper `#1d1a2b` is 6.47:1, with or without "Tinted page".

The words "correct" and "not this one" say which is which, so colour is never the only sign.

Wrong answers never use red. Right and "have another go" are told apart by **icon (tick or arrow), words and voice**, never colour alone.

### The star (rewards)
Star gold `#ffc400` is **1.60:1 on white**, so it fails 3:1 on its own. It is therefore never the only mark: every star has a **thick ink outline** (ink on gold 10.53; ink on paper 16.82) and an unlit star is an outline with a dotted fill, a lit star is filled and has a small shine mark, so lit and unlit differ by shape and not colour. On dark backgrounds gold on `#15131f` is 11.48.

### Picture kinds of the diagrams review (computed 26 Dec 2026)
Pictures stand on the sky stage or on question paper. Every difference that carries meaning is also a difference of shape: a second part is a hollow counter or has a ring, a thing taken away has a cross, a shaded part of a clock has a thick band on the rim, a hidden edge is dashed.

| Pairing (3:1 needed; 4.5:1 for numbers) | Light | Dark |
|---|---|---|
| Ink cross on a faded counter (accent at 35% on sky) | 7.81 | 6.84 |
| Ink cross on a faded bird (`#9fd3f2` at 35% on sky) | 13.05 | 5.73 |
| Jumps, clock band and marked edge: accent on sky | 5.73 | 7.28 |
| The same on paper | 6.63 | 8.72 |
| Clock band on the tinted part of the face: accent on tint | 5.41 | 7.58 |
| The ten squares of a ten: paper lines on accent (ink lines would be 2.54 and 1.90, so they are used only on a hollow ten) | 6.63 | 8.72 |
| Numbers and words on tint: ink on tint | 13.74 | 14.44 |
| A front-on bird's eye: `#1d1b2e` on `#ffffff`, both themes | 16.82 | 16.82 |
| A side-on bird's eye: `#1d1b2e` on `#9fd3f2`, both themes | 10.47 | 10.47 |
| Edge of a green apple (`#a9dc8c`): ink outline on the fill in light, the fill itself on dark sky. A ring round each also tells it from a red one | 10.66 | 9.71 |

## 3. Type and size
| | KS2 | KS1 |
|---|---|---|
| Body text | 20px (18px at 320px) | **24px (20px at 320px)** |
| `qtext` | body | 28px (22px at 320px), bold weight 700 |
| Numerals in figures and tools | 28px | **40px or more**, tabular, with a clear 1 and 7 |
| Line length | 60ch | 40ch |
| Line spacing | 1.5 | 1.6 |
| Tap targets | 44px | **56px**, 12px apart |
| Font | system stack, optional clearer font | system rounded face where there is one (`ui-rounded`, then system UI), clearer-font option kept |

No web fonts, ever (tested). Text never shrinks with the viewport (no `vw` text); the Reading options text-size control still works up to 200%.

## 4. The stage
One thing at a time. Heights are fluid; nothing needs scrolling at 320 x 568 for a single stage except a tall tool, which scrolls inside its own region (with the "Swipe sideways/down" hint, as KS2).

```
+--------------------------------------------+
| [Back to map]   Year 1 icon   [Voice][Calm]|   fixed header, 3 buttons, same place on every screen
|  * * * o o o   (star path, Pip walks it)   |   progress: stars, not a bar or a percentage
+--------------------------------------------+
|                                            |
|     (picture or tool, the biggest thing)  |   the brightest, largest thing on screen
|                                            |
|  [speaker]  "How many birds are there?"    |   voice line; text is always shown
+--------------------------------------------+
|   (3)      (5)      (7)                    |   answers: 56px+ targets, picture answers have a numeral too
|  [Clue]               [Check]  [Next]      |   same corners every time
+--------------------------------------------+
```
- **Order of focus** follows the picture: header, tool, voice line, answers, Clue, Check, Next. Nothing moves under the child's finger once the stage is shown.
- **Pip, Dot or Duck** sit beside the voice line, small, reacting; they never cover the answer area.
- **No scrolling stage** at any size: the stage's parts re-flow (picture above, answers below at 320px; side by side from about 900px).
- **The stage is an enhancement.** The same content is a normal scrolling page when scripts are off or Reading options says "plain page".

## 5. Motion rules
These are tested (a unit test scans the CSS and JS for the first three).
1. Only `transform` and `opacity` animate (cheap on a school Chromebook). No `box-shadow`, `filter` or layout animation.
2. Nothing flashes more than **three times in any second**, and no large area changes brightness quickly.
3. Idle motion (blink, bob, antenna) lasts at most **six seconds**, then stops; it never loops forever.
4. **Calm** (a button beside Voice, remembered on this device; also on whenever `prefers-reduced-motion: reduce`) stops every decorative animation and turns each teaching animation into stepped pictures with a **Next** button, so the meaning is the same without movement. Confetti and sparkles are not drawn at all in Calm.
5. A teaching animation can always be **replayed** and **stepped**; it never starts a second one on top of the first, and it stops when the tab is hidden.
6. Durations: a feedback sparkle at most 0.8s; a character pose change at most 0.4s; a teaching animation step at most 1.2s plus the time of the voice line it matches.
7. Motion shows a meaning (a hop is a jump of one; an object leaving a group is taking away); decoration alone is limited to the map and the character idles.

### What animates (the starter library, `ks1-motion.mjs`)
| Name | Used for | Spoken with it |
|---|---|---|
| `count-in` | objects pop in one by one and are counted | each number word as it appears |
| `hop` | a creature hops along the number line | "one more", "two more" |
| `merge` | two groups slide together into one | "and", then the total |
| `take-away` | objects float out of a group and fade | "take away", then what is left |
| `share-out` | objects deal out to friends one at a time | "one for you, one for you..." |
| `split` | a bar or shape splits into equal parts | "two equal parts" |
| `swap` | the two parts of a sum swap places | "swap them round" |
| `exchange` | ten ones snap into one ten | "ten ones make one ten" |
| `sweep` | a clock hand sweeps | the time |
| `sparkle` | a right answer | (the praise line) |
| `bloom` | the map place changes when a mission finishes | (the finish message) |

## 6. Sound
Short synthesised chimes (WebAudio, no files), always quieter than the voice, with their own mute inside the Voice menu. Right answer: a rising two-note chime. Have another go: a soft single low note (never a buzzer). Star: a little "ting". Nothing plays on page load, nothing plays without a tap first, and nothing is louder than the voice. Until the Voice menu exists, the mute is a **Play** switch beside Calm, labelled "Play: on" or "Play: off" and announced as "Play is on. You will hear the words." or "Play is off. Press Listen to hear the words." (until 25 Dec 2026 it said "The voice is not changed"; Play now also stops the page speaking by itself: section 12, point 3) (owner decision, 20 Dec 2026: keep it a separate switch beside Calm, sound on by default and not muted by Calm; no new word is added to the word list for it, so the label uses only words already on it); move it into the Voice menu when that is built. A right-answer or star chime is never the only sign: the written message and the star say it too. No low note for an empty answer or for "nearly" (owner decision, 20 Dec 2026: keep). **The star rewards finishing a step, not moving on to the next** (owner decision, 20 Dec 2026): a step is finished when every question in it is answered right, or, for a step with no question to answer, when the child has gone on past it (`isStepFinished` in `ks1-stage.mjs`). The star lights, with its one ting, at that moment: right after the last right answer, still on the same step. A step passed by with a question unanswered stays unlit ("still to do"). One ting per star per page visit; lit and unlit differ by shape; nothing is drawn in Calm or reduced motion. The sticker, habit stamps and map bloom wait for the missions stage.

## 7. The map ("Number Island")
Two islands, one per year, each with eight places, one per strand (placeholder icons; the final art is drawn in phase 1 in the style above, all inline SVG): beach (number & place value), workshop (addition & subtraction), market (multiplication & division), bakery (fractions), clock tower (measurement), shape garden (shape), treasure trail (position & direction), harbour (statistics). Each place is a **button with a label and icon**; its state is told by the picture changing **and** by a spoken and written word ("3 of 7 done"), never by colour alone. A finished mission changes its place (a flower, a lit lamp, a boat arrives). Unwritten missions show their title and "coming soon". The map is also a plain list in the same order for a screen reader, and a plain list view is available to everyone.

## 8. The sticker book
The sticker (the medal with one of the cast, chosen from the mission id) goes on a page of the book that matches its strand. A second page of **habit stamps** (Notice, Wonder, Spot a pattern, Prove it, Find them all, Tell the duck) fills as the child *does* those things, never for speed. Clearing it is the same two-step as KS2 (Yes, delete them / No, keep them; focus starts on No).

## 9. Accessibility additions to the KS2 list
- Targets 56px; a drag always has a tap-then-tap alternative and a button alternative.
- One question per screen at every width.
- A figure's `title` and `desc` never give the answer; a counting picture's `desc` gives the counts a blind child needs.
- A picture answer has a visible numeral or word and the same accessible name; axe's label-in-name rule must pass.
- Every spoken line is also written; every animation's meaning is visible without sound.
- Focus ring: 4px, ink on light and the dark ink-light colour on dark, offset 2px, so it clears 3:1 against every backdrop above (ink 14.55 or better on all light backdrops; light ink 11.79 or better on the dark ones).
- No time limits, no countdowns, nothing disappears on its own except sparkles.

## 9a. Built so far (engine stage 1)
- `public/js/ks1-motion.mjs` decides Calm (the switch, kept in `mc-ks1-calm-v1`, or the device's reduced-motion setting, which always wins). The hub carries the switch; the stage will read the same decision.
- `public/css/ks1.css` holds the motion rules: only `transform` and `opacity`, idle bob 2s x 3 (six seconds, then stops), sparkle 0.8s, and Calm switching every animation off. `test-unit/ks1-motion.test.mjs` scans the stylesheet for these rules.
- The Calm switch is ink on paper (16.82 light, 16.59 dark) and ink on the year tint when on (13.74 for Year 1, 14.44 for Year 2 light), so it clears the contrast rule in both states; on or off is told by its words, never by colour.
- `src/book/ks1/lint-lib.mjs` is the readability lint (sentence length, banned words, the word list read from `ks1-word-list.md`). It is built and tested; it is pointed at mission pages when the first one is written.

## 9b. Built so far (engine stage 2: the stage and a preview)
- `public/js/ks1-stage.mjs` shows a page's `section.ks1-step` blocks one at a time, with a star path (done = filled gold with ink outline, now = tinted, to do = dotted outline), Back and Next (56px), a status line for screen readers, focus moved to the step's heading, and the step kept per page in `mc-ks1-stage-v1`. "Show the whole page" (`mc-ks1-plain-v1`) and scripts off both show every step.
- `src/book/ks1/preview/` holds the **stage preview** (`/courses/ks1/stage-preview.html`, `noindex`, unlinked, not in the sitemap): hook, look, Pip shows you, one question, sticker. It is the phase 0 prototype for the owner and `ux-designer` to look at. Its pictures are drawn from data (`figures.mjs`), its spoken lines pass the readability lint (`test-unit/ks1-stage.test.mjs`), and its question uses a different number from every picture shown before it.
- Stage backdrop: sky `#dff1ff` (dark `#12263d`) with ink text, as in section 2.

## 9c. Built so far (engine stage 12: the answer types, 20 Dec 2026)
`public/js/ks1-answers.mjs`; preview `/courses/ks1/answers-preview.html` (noindex, unlinked). A question is a `.ks1-q` (never a `.q`, so the shared engine in `book.mjs` leaves it alone); it uses the same feedback classes and the same `mc-solved` event, so the stage's star, the sparkle and the chimes work unchanged. Nothing is typed, kept or sent; what has been found lives in the page until it is closed. A tool is read through its own attributes named in `data-reads` (`count`, `first,second`, `rows,columns`, `total`, `landed` ...), never changed for a question. Every attribute is checked and a mistake throws, so a misspelt one cannot mark wrongly.
- **Property** (`data-ks1-answer="property"`): `data-rule="sum:6"` (every way the read numbers can make 6; 2 and 4 and 4 and 2 are different ways, so 6 has 7, as the plan's "4 of 7 found" says) or `data-rule="list:3,4;4,3"` (the page lists every valid answer). `data-find="any"` (default: the first valid answer solves it) or `"all"` (solved when every way is found). Check says how many are found ("You have 4 of 7.") and lists them; a repeat is not counted twice.
- **Build** (`"build"`): `data-target="7"` or `"3|4"` (one value per read, joined by `|`); solved when the tool holds exactly that. 3 rows of 4 and 4 rows of 3 are different builds; a question that accepts both is a property.
- **Claim** (`"claim"`): `data-verdict` is `yes` (true in every case), `depends` (true in some, not in others) or `no` (true in none). The child picks one of three choices ("Yes, every time", "Some of the time", "No, not once"), then one example that shows it, from `ul.ks1-examples` (each `li` has `data-fits="true"` if the claim fits it). For Yes the example must fit, for No it must not, for Some of the time either will do. Both are radio buttons, so each group is one tab stop with arrow keys inside it.
- **Feedback** (all words on the word list): a wrong answer is "Have another go." plus the author's message (`ul.wrong li data-if`, keyed by the verdict or by what the tool held) or a plain one; "Nearly" is used only for a right verdict with the example missing or wrong; a repeat or an empty Check is neutral (no low note). Clues are the question's `ol.ladder`, one rung per press.

## 10. Not yet decided (for phase 1 and the prototype)
- Final artwork for characters, map places and stickers (drawn once the prototype shape is approved).
- The dark-mode value for the amber "have another go" note (only if the amber note is ever used: section 12, point 6), and the dark map and book backdrops beyond sky and sun.
- Whether the star path runs along the top (shown) or the bottom on phones.

## 11. Keep it simple: the owner's decisions of 21 Dec 2026
**The principle: help the student focus on the work, not on anything round the edge.** Every page is judged by it. These decisions are for every KS1 mission page; the owner asked that they apply to all course pages, so when another course's pages are next touched, the same principle is the test (open question: whether to change the other courses now).
1. **Fewer things on the page.** Take away anything that is not the lesson or the work.
2. **The page tools (Calm, Play, Reading options) sit in one row**, the Reading options button on the same line as the Calm and Play buttons. What Calm and Play mean must be clear: help appears on hover and on focus, and (because a child on a tablet has no hover) also on a tap, in words from the word list.
3. **Voice: the same Scottish voice as KS2 and KS3** (Alba), at the **slow, deliberate speed** (already chosen, 20 Dec 2026). Every mission page already written gets its recordings, and each new page gets them as it is written, not later.
4. **"On this page" comes first**, before any of the work. Each entry says what that part of the page teaches, not just a name. (Built 22 Dec 2026: the line for each part is the `data-contents` attribute on that step's `<section>` in the mission's `page.html`, one place per mission, written by Claude for the owner to correct; `scripts/build-ks1.mjs` lists them above the first step, and `test-unit/ks1-pages.test.mjs` holds them to the word list and 8 words a sentence. They are text only, not narrated.)
5. **A picture that belongs to a question goes at the top of that question**, above its words.
6. **"Skip the basics" is removed.**
7. **Print Worksheet and Print with answers become icons**, placed at the side with the same Top button the other courses have.
8. **Claims are asked as "Is it true?" (owner decision, 22 Dec 2026).** The prompt of every claim question on every mission starts with "Is it true?" (the plan's wording), followed by one plain statement that can be yes, some of the time, or no. The three answer choices (Yes every time, Some of the time, No not once) and the "Pick one that shows it" step are unchanged. `test-unit/ks1-pages.test.mjs` checks that every claim question starts this way.
9. **Pictures sit above their words in every step (owner decision, 25 Dec 2026).** A picture or tool goes above the sentences that lead up to it, not only in questions, and the sentences sit close together. `test-unit/ks1-pages.test.mjs` checks that a step with a picture opens with it.
10. **A sum is said with "add" (owner decision, 25 Dec 2026):** "7 add 3 makes 10", not "7 and 3 make 10". "And" stays where nothing is being added: "12 is 1 ten and 2 ones", "Look at 9, 3 and 6".

## 12. What the page says to an answer, and how a mission ends (25 Dec 2026)
From the review of the course against the research on feedback and motivation (feedback about the task and how the child got there works; praise of the child, and bare "right" or "wrong", does not; a child should leave wanting the next thing).
1. **Right answers.** A typed or choose-one question says a line that is true of how the child got there: right first go, used a clue, had another go, or after the answer was shown (`KS1_PRAISE` in `public/js/book-praise.mjs`, the KS2 idea in KS1 words). The line changes from one right answer to the next. "Here is why." follows when there is a worked answer. Nothing more to press after a right answer (no "Another way to see it").
2. **Wrong answers.** The mission's own message for that slip comes first, as before. With none, the page says "Have another go." After the **second** wrong answer with no clue open, the first clue opens by itself and the page says "Here is a clue." (said only when one opens; a child who already has clues open is told "Look at the clues.") The checker's guesses written for older courses ("10 times too big") are never shown. The clues end "Need more help? Ask a friend."
3. **Said aloud, from the start (owner decision, 25 Dec 2026).** What the page says to an answer is spoken as well as written, with no Listen press first, because many of these children cannot read it yet (`public/js/ks1-voice.mjs`). The owner's reason and its limit: right for a child working alone, annoying in a classroom. So the **Play switch is the classroom's quiet switch**: with Play off the page makes no sound by itself, neither the chimes nor the spoken feedback, and the choice is remembered on that device. A Listen button still reads its step when pressed. Turning Play off stops feedback that is being said. The switch is announced as "Play is on. You will hear the words." and "Play is off. Press Listen to hear the words." (this replaces "The voice is not changed" of section 6, which was true only while the page never spoke by itself). Using Play for this, and not a new switch, follows section 11 (fewer things on the page); it is for the owner to overrule.
4. **Recordings.** Every sentence of 1 and 2 is recorded on its own in the course voice. They are listed on `/courses/ks1/feedback-preview.html` (noindex, unlinked, built from the module), which is where the recordings job finds them and where they can be read and heard in one place. A mission's own wrong-answer messages are recorded too (25 Dec 2026): the build reads them from each live mission's page (`src/book/ks1/slip-messages.mjs`), splits them into sentences as the page does, and lists them on the same preview page under the mission's title, so a new mission's messages show up in the recordings job with its other lines. `test-unit/ks1-slip-messages.test.mjs` stops the build's reader meeting an HTML entity it does not know.
5. **The ending.** The build adds to every mission's last step a medal (star gold with the ink outline of section 2; it pops once, never in Calm) and "What comes next?": the next mission's title, its own hook as a taste of it (the picture and the lines up to its question, no tool), and a 56px "Go to the next lesson" link (`src/book/ks1/ending.mjs`). The next mission is the next live one in the course's order (year, then how much it builds on, then id): one line through the course, so no mission is skipped and none comes before one it needs. The last mission says "That is the last one." and links back to all missions; the page does not know what the child has finished, so it never says "all done". Nothing is typed per mission, so a better hook makes a better taste. The sticker book and the map are still to come.
6. **Look (25 Dec 2026).** On every KS1 question, of either kind, what the page says to an answer is ink on paper, bold, with a tick for right and an arrow for "have another go": never red, and never told by colour (section 2; the shared question style of the older courses showed it in dark red). The question's own words are 28px bold, 22px at 400px wide or less (section 3; they were 16px). The amber note of section 2 is not used: ink on paper is the one pairing, 16.82 light and 16.59 dark, already recorded there. A printed worksheet has the question words at the same large size. **Changed 30 Dec 2026 (owner):** a right answer is now celebrated in green, a green panel with a big tick and a green edge round the question; a slip stays ink with an arrow. **Still read by the on-device voice:** the short lines the picture questions say by themselves ("Look at each one.", "Pick another one.", "You have 2 of 3." and the like, in `public/js/ks1-answers.mjs`); they are not recorded yet.
7. All of these words are held to the word list and 8 words a sentence by `test-unit/book-praise.test.mjs` and `test-unit/ks1-ending.test.mjs`; the behaviour is in `test/ks1-feedback.spec.ts`.
8. **The reason and the clues are said too (owner, 29 Dec 2026).** After "Here is why." the voice reads the worked answer, and it reads each clue as it opens, whether the child pressed for it or the page opened it (`public/js/ks1-voice.mjs`; with Play off, neither). So a reason is written to be heard: **see it, do it, say it** in two or three sentences of 8 words or fewer (what to look at, what to do, then the fact), never the answer alone. Clues and reasons are plain words: a power, a fraction or a formula in one stops the build (`src/book/ks1/slip-messages.mjs`), because the voice says those by a rule the recordings list does not apply. Their sentences are listed with the slip messages on `/courses/ks1/feedback-preview.html`, so the recordings job records them. On a phone "On this page" shows on the first step only, a new step starts at the top of the screen, and the side buttons stand aside while Back and Next are on the screen. What is still to do is in [ks1-recommendations.md](ks1-recommendations.md).
9. **One question on the screen at a time (owner, 29 Dec 2026).** A step with several questions shows one of them. Next and Back walk through the step's questions, then change the step (`nextPlace` in `public/js/ks1-stage.mjs`); a row of dots above the question says how many there are and which are done, by shape and not by colour alone. Next is never locked. The step's Listen button reads the question on show when the step's own lines are not on show. "Show the whole page" and printing show every question. A test that answers a later question presses Next to bring it on.
10. **Number buttons, not typing (owner, 29 Dec 2026).** A typed question has buttons to tap: the numbers 0 to 10 or 0 to 20 for a small answer, the digits and "Rub out" for a bigger one (`public/js/ks1-number-keys.mjs`). The answer box stays for a keyboard, and does not open a phone's keyboard. An answer that is not a whole number would get the box alone; `test-unit/ks1-number-keys.test.mjs` fails if a mission adds one, so that it is given keys of its own first.
11. **The voice reads what comes on, and what there is to choose (29 Dec 2026).** With Play on, a step or question that the child's press brings on is read at once: its lines, the question, then each choice or example, each ringed as it is said. This extends the owner's decision of 25 Dec 2026 (the page's words to an answer are said unasked) to the question itself; Play off still keeps the page quiet, and nothing is said before a press. A choice is a spoken line, so it is listed for recording with the clues and reasons and held to the same rule: no power, fraction or formula typed as symbols without the site's markup.
12. **Every mission ends its story and asks one question backwards (29 Dec 2026).** The last step answers the first step's question in a line or two (docs/course-lessons.md section 2 is the rule for the backwards question). A new mission is written the same way.
13. **The tools say their number (R7, 29 Dec 2026).** With Play on, a tool says what it now shows after the child's own press, in the recorded voice, because its line of words cannot be read by a child of five (`public/js/ks1-tool-says.mjs` holds the words; each tool sends them with the `ks1-tool-says` page event and `public/js/ks1-voice.mjs` says them). What each says: the counters, the number on the mat (with group boxes, the number in the group that changed); the ten frame, its counters; the number line and the number track, the number landed on; the array and the tens and ones, the number in all (so "Turn it" and a swap say the same number again); the balance, the side that was pressed; a part-whole tool, both parts ("6 and 4"), and a "make" tool the part that was pressed, never the total; the purse, the pence or the pounds, or the pounds then the pence as two short sentences, or "The purse is empty."; a measuring tool, its reading with its unit ("6 centimetres"); the clock, the time ("Half past 3."); the arrow, "It points up." Rules: nothing is said when a tool is first drawn; a new press ends the last press's words, so quick presses say the latest only; a tool never talks over, or cuts off, a step being read, the words to an answer, a clue or a reason (it stays quiet while they are said, and any of them starting ends the tool's words); Play off, nothing. A press that cannot move (the end of the line) says the number again. The tool's own line stays as it was, a `status` line for a screen reader, exactly as the words to an answer are both written and said; a screen reader user who does not want both turns Play off. Every sentence is listed for recording on `/courses/ks1/feedback-preview.html` from the one list (`toolSayingGroups`: the numbers 0 to 100, the 230 pairs for wholes up to 20, 1p to 99p, £1 to £24, 44 readings, 144 times, 4 directions; 647 recordings), and `test-unit/ks1-tool-says.test.mjs` fails if a tool could show a number past the list, or a saying has no recording. A number with no recording would be read by the on-device voice, like any other line. Behaviour: `test/ks1-tools.spec.ts`.
