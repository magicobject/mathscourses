# Key Stage 1 Maths Course: plan (draft 1, 18 Dec 2026)

Status (29 Dec 2026): **live and indexed** (owner: "put it live"; linked from the Courses page, the home page and the Parents page; what is left is in `docs/ks1-recommendations.md`). Status (20 Dec 2026): **live as a work in progress** (owner: "go live for me to review it"; the hub, the missions written so far and a "Work in progress" card on the Courses page; still `noindex`). Status (19 Dec 2026): **agreed**. The owner accepted the recommended default for every decision in section 14, and ruled that testing with children (D4) is not feasible, so stand-in reviews replace it (see D4). The build has started with the skeleton (hub and mission folders, hidden and unlinked); no mission is written yet. Related: [ks2-plan.md](ks2-plan.md), [ks2-design.md](ks2-design.md), [ks2-authoring.md](ks2-authoring.md), [course-lessons.md](course-lessons.md), [book-authoring.md](book-authoring.md).

## 1. Aim

A bright, animated, rewarding online maths course for children aged 5 to 7 (Years 1 and 2, National Curriculum KS1) that does two things at once:

1. **Delights.** It feels like a place children want to go back to: friendly characters who react, numbers that move and sing, a world that fills with colour as they learn, and a sticker book they are proud of.
2. **Starts real mathematicians.** From the first mission, children notice, wonder, try, spot patterns, test "is it always true?", find *all* the ways, and explain why. Fluency matters, but it is the floor, not the ceiling. A child who finishes KS1 here should already be in the habit of asking "why?" and "will it always work?", which is exactly what the KS2 "Always, sometimes or never?" and "Explain it to the Duck" sections (and later the GCSE and A-level proof work) build on.

It sits before KS2: the last KS1 mission hands over to `y3-ready` ("Ready for Year 3?", which already assumes the KS1 content listed in [ks2-syllabus.md](ks2-syllabus.md)).

## 2. Who it is for, and what that changes

Children of 5 to 7, **many of whom cannot yet read the question**. Used at home with a grown-up nearby, and in class on tablets, Chromebooks and the whiteboard. The design therefore rests on five facts:

| Fact about the learner | What we do |
|---|---|
| A Year 1 child may read very little | **Voice first.** Every word on screen can be heard; the question is read aloud on arrival. Pictures carry meaning wherever they can. Written text is short, in a controlled word list. |
| Fine motor control is still developing | Large targets (at least 56px, bigger than KS2's 44px), forgiving drop zones, tap-to-place as an alternative to dragging, no typing in Year 1 (a big number pad or picking answers), no precise sliders. |
| Attention is short; a long scrolling page is too much | A **one-thing-at-a-time "stage"** view (section 6): one picture, one voice line, one thing to do. |
| Children are easily put off by failure | No red crosses, no buzzers, no scores, no timers, no streaks. A wrong answer is "have another go" with a friendly hint. Errors are interesting, not bad (Dot makes them). |
| They learn through hands and stories | **Concrete first.** Every idea starts with things you can move (counters, ten frames, blocks, a number line), plus a "Try it with real things" box for the kitchen table or classroom. |

## 3. What we keep from KS2, unchanged

KS1 is a third "small book" built the way KS2 and KS3 were, so it inherits the engine and every hard-won rule. Nothing below is rebuilt.

- **Engine:** answer checker (`book-answer.mjs`), the A/B/C clue ladder with the "Explain it to the duck" last rung, wrong-answer messages (`data-if`), glossary pop-ups, search, progress, the put-in-order answer (`ks2-order.mjs`), the big number pad, the quiet-but-varied praise (`book-praise.mjs`), the sticker and confetti code (`ks2-rewards.mjs`, `ks2-stickers.mjs`). Where KS1 needs a variant, we generalise the module rather than copy it.
- **Folder per mission, everything derived** (`src/book/ks1/missions/<id>/` with `mission.mjs`, `page.html`, `figures.mjs`; `src/book/ks1/glossary/<id>.mjs`). No hand-kept lists; a mission PR touches only its own folder, its glossary files and its audio. `scripts/build-ks1.mjs` mirrors `build-ks2.mjs` and shares `scripts/book-build-lib.mjs`.
- **Recorded voice on everything** (Piper, `book:audio` todo / prune, the clip-per-sentence pipeline, `data-say`, `toSpoken` rules, `scripts/audio-check.py`), a Voice on/off switch for classrooms, Reading options (text size, clearer font, tint, ruler), and a noindex recordings review page.
- **Accessibility gates:** axe-core zero violations on every page, light and dark and in open states, at 320px; heading levels never skipped; every figure and iframe titled; every tool operable by keyboard and said in words (aria-live); strands shown by icon and label, never colour alone; every new colour pairing computed against WCAG AA and recorded in the design doc before use.
- **Privacy:** nothing leaves the device. No accounts, analytics, fonts, CDN or embeds (tested on every page). Progress and stickers in `localStorage` only (`mc-ks1-v1`, `mc-ks1-stickers-v1`), with the two-step "Clear my stickers and answers".
- **Rewards that are never manipulative:** no streaks, timers, leaderboards, loot boxes or random rewards. A sticker is chosen from the mission id, never at random.
- **Quality gates:** maths accuracy gate (author is never the checker), the clarity standard and no-repeat rules in [course-lessons.md](course-lessons.md), banned words, no external links, `needs` graph checked at build, public from the start with "coming soon" placeholders, parents and teachers pages, noindex answer keys.
- **The boundary rule:** no personal reference to the author anywhere (`test-unit/no-personal-references.test.mjs` covers the new folders automatically).

## 4. What is new for KS1

### 4.1 Voice-first, for children who cannot read yet

KS2 has a Listen button on each block. For five-year-olds that is not enough.

- **Auto-read.** When a child taps the big **Start** button (which also satisfies the browsers' rule that sound needs a tap first), each screen of the stage reads itself aloud: the question, then, after a pause, "Tap the answer". A big speaker button repeats it any time. Voice stays remembered; the Voice off switch stays for classrooms.
- **Every word has a clip:** questions, answer labels, clue ladder, Dot's mistakes, praise, hints, map labels, button labels, the I-can list. A Playwright test (as for KS2) fails until every sentence has a recording.
- **Slower, warmer delivery.** Same Piper pipeline, with a slower speaking rate and a pause between sentences. We record a **voice trial** in phase 0 (the same twenty sentences at three speeds, and the current voice against one warmer alternative) for the owner to listen to before anything is recorded in bulk (decision D3).
- **Count-along clips.** Counting animations ("1, 2, 3, 4") say each number as the object lights up. These come from one small bank of single-number clips (0 to 100, tens words) recorded in one consistent tone, because they are the only place where clips are joined. All other speech is whole-sentence clips so the prosody stays natural.
- **Speech rules for the age group.** Say "and ... make ..." first, then introduce "plus" and "equals" as the words for the symbols (proper terms, with an example, per the owner's rule). Number words, never "twenty-two" read as digits; `data-say` wherever the voice would misread `+`, `=`, `<`, `>`, `_` gaps, clocks, coins.
- **Text is never replaced by sound.** Everything spoken is also written (for children who are deaf or hard of hearing, and for adults helping). Anything that animates to show a meaning has a written and spoken equivalent.

### 4.2 Pictures and answers that do not need reading

- **Picture answers.** Multiple-choice options may be pictures (three groups of dots, three clocks) with a visible numeral or word as well as an accessible name, so axe's label-in-name rule still passes and a screen reader says the same as the voice.
- **Answer types, all with a typed or button fallback and a no-JavaScript path:** tap one of three; type with the big number pad; put in order (drag, Up/Down, arrow keys: `ks2-order.mjs`); **sort into groups** (new: drag or tap-then-tap); **build it** (new: the child makes the answer in a tool, for example "put 7 counters in the ten frame", and the page checks the state); **how many ways?** (new: open answers checked by a property, see section 5); **yes / no / it depends** (new: for "Is it true?" questions).
- **One question per screen at every size** (KS2 does this only at 320px).

### 4.3 Animation that teaches, not just decorates

Animation is the main source of delight, so it needs rules (owner brief: "fantastically engaging, bright, animated").

- **Three kinds, in priority order:**
  1. **Maths animation** that *is* the explanation: counters hop onto a ten frame one by one while the voice counts; a bar splits into two parts; a frog hops along a number line and lands on the answer; a sharing animation deals objects out to friends; a clock hand sweeps; a pile of 10 ones snaps into one ten. A child can replay it, and step through it with a button.
  2. **Character animation:** Pip, Dot, Duck and Captain Count react (wave, think, shrug, cheer, a gentle "oops" for Dot). Built from named poses of one inline SVG each, switched with CSS and a few lines of script.
  3. **Reward and atmosphere:** sparkle when an answer is right, the stage's backdrop breathing a little, the island map blooming. Never the only way a meaning is shown.
- **Technique:** inline SVG, CSS keyframes and the Web Animations API, **transform and opacity only** so it runs smoothly on a school Chromebook; no animation library, no Lottie, no video, no GIF, nothing third-party. A small shared `ks1-motion.mjs` owns timing, replay, pause and the reduced-motion rules, so a mission author writes "this tool animates this step" and never touches keyframes.
- **Safe by construction:** nothing flashes more than three times a second (a unit test scans the CSS), no sudden movement across the whole screen, idle loops are limited to a blink or a bob and stop after a few seconds, animations pause when the tab is hidden.
- **Calm mode.** `prefers-reduced-motion: reduce` switches every decorative animation off and turns explanatory ones into stepped pictures with a "Next" button. Because many young children cannot find an operating-system setting, there is also an in-page **Calm** switch next to Voice, remembered on this device (the same effect, owner's choice in D6 whether to default it on in classrooms; recommended: default off, switch visible).
- **Sound effects** are tiny synthesised chimes from WebAudio (precedent: `target-number-music.mjs`), no audio files, quieter than the voice, with their own mute. Nothing sudden or loud; never a failure sound.

### 4.4 The world, the characters and the rewards

- **The world: Number Island** (working name). The hub is a map of two islands, one per year, with each strand a place on it (counting is a beach, shapes are a workshop, time is a clock tower, and so on; strand shown by icon and label, never colour alone). Unwritten missions are shown "coming soon", as in KS2. The map **fills with colour and life** as missions finish: the place grows a flower, a lighthouse lights, a boat appears.
- **Characters:** the KS2 cast, drawn **younger and rounder**, so they grow up with the child: **Pip** (round robot, the calm guide), **Dot** (the hedgehog who makes the common slips and always learns, never mocked), **Duck** ("tell the duck"), **Captain Count** (the explorer in hooks and on stickers). Reusing them means the child meets familiar friends at Year 3 (owner decision D1). All original, all inline SVG with a `title`, decorative copies `aria-hidden`.
- **Per question:** a small sparkle and a varied, always-true line of praise about how the child got there (first go, kept trying, used a clue), then "Here is why" with a short animated working. **Per chunk:** a star lights on a path and Pip walks one step along it. **Per mission:** a sticker (an original medal with one of the cast, chosen from the mission id) goes into the **sticker book** and the place on the island changes. A mission is finished when every question outside its Pip's puzzle (the extra section) is done, as in KS2.
- **Thinking-habit stamps (new, small):** the sticker book has a page of "mathematician's habits" (Notice, Wonder, Spot a pattern, Prove it, Find them all, Tell the duck). A habit is stamped the first time the child *does* that kind of task, and each stamp is explained in a sentence a grown-up can read aloud. It rewards the *thinking*, not speed, and is never required for the mission sticker.
- **Not here:** no streaks, no daily-login rewards, no timers, no leaderboards, no random or "mystery" rewards, no currency to spend, no pet to neglect, no names or avatars stored, no sharing. The fun comes from the maths moving and the world growing.

### 4.5 The grown-up in the room

Five-year-olds are rarely alone. Each mission has a **"With a grown-up"** fold (collapsed for the child) that says in two or three plain sentences what the mission is for, a **"Try it with real things"** activity (pasta, coins, socks, a bedroom door as a right angle), and **"Ask me" prompts** to talk about ("How do you know?", "Is there another way?"). The parents and teachers pages (section 11) explain the thinking moves so adults ask the right questions. The page-feedback box lives in this grown-up fold rather than in the child's flow (decision D5).

## 5. The mathematical-thinking spine

This is the heart of the course, and it is designed in, not bolted on. Every mission has the same *moves*, in language and pictures a five-year-old can do, so they are practised hundreds of times by the end of Year 2.

| Move (Pip's name for it) | What the child does | Where it lives on the page | Where it grows in KS2 and beyond |
|---|---|---|---|
| **Notice and wonder** | Looks at a picture, a number pattern or a tool and says what they see, then what they wonder. No wrong answers. The voice models it ("I notice... I wonder..."). | Mission opener; a spoken prompt, then a tap to hear one thing Pip noticed | Hooks, "Challenge" |
| **Play and try** | Explores a tool with no marks and no right answer. | "Play first" stage | Tools in every KS2 mission |
| **Spot a pattern** | Continues, completes and *explains* a pattern, in shapes, numbers and on a hundred square. | A pattern puzzle in most missions | Number sequences, algebra in Y6 |
| **Is it always true?** | Meets a claim ("Adding makes it bigger", "Odd numbers end in 1, 3, 5, 7, 9", "You can make a shape with any number of sides") and tests it with things. Answers **Yes, always / No, here's one that isn't / It depends** and gives an example. | "Is it true?" section, with Pip or Dot making the claim | "Always, sometimes or never?", conjecture, then proof |
| **Spot Dot's mistake** | Finds the slip in Dot's working, says why it is wrong, and helps fix it. | As KS2: 2 or 3 per mission | As KS2 |
| **Find them all** | Finds every way to make 6, every shape from 4 squares, every outfit from 2 hats and 3 scarves, working *in order* so none are missed or repeated, and says how they know they have them all. | "Pip's puzzle" (the extra section) | Systematic listing, combinatorics |
| **Convince me** | Shows with counters, a drawing or a sentence *why* something is true ("2 + 5 = 5 + 2 because you can turn the picture round"). | Explain stages, and the duck | Proof, "Explain it to the Duck" |
| **Tell the duck** | Says the answer and the reason out loud to the duck, a grown-up or a friend. | One prompt per mission (spoken, never recorded or stored) | As KS2 |

Specific ideas the KS1 missions are built to *prepare* (so that they are not first met as rules in Year 3):

- **The equals sign means "is the same as"**, not "the answer comes next" (balance tool, missing-number boxes on either side: `3 + __ = 5` and `5 = 3 + __`).
- **Number bonds as a family, found systematically** (0 + 6, 1 + 5, 2 + 4, ...), seeing the pattern, and **commutativity** (2 + 4 = 4 + 2) seen on a ten frame and in an array before it is stated, with a "Does it work for every pair?" test.
- **Inverse and fact families** (3 + 4 = 7, 7 − 4 = 3) and "checking by doing it backwards" (the KS1 version of KS2's Flip it).
- **Odd and even** as pairing up, with the conjecture "an odd plus an odd is always even" tested with pictures.
- **Arrays and equal groups** as the first multiplication, seen from both sides (3 rows of 4 and 4 rows of 3).
- **Structure of the number system:** the ten-ness of 10, 20, ..., place value as groups of ten, the hundred square's patterns.
- **Fractions as equal parts**, and *why* the parts must be equal ("Is this a half?" with a counter-example).
- **Properties of shapes** by sorting and by "which one is the odd one out? (there is more than one right answer)".
- **Language of reasoning** (because, so, if, always, sometimes, never, all, some, none) taught as real words with examples, and used by the voice from the first mission.

**New answer machinery this needs** (all go through the normal Check / ladder / solution flow so nothing in the engine forks):

- **Many-right-answers questions.** The checker gets a "property" mode: the page lists what makes an answer valid (for example, two numbers that total 6), accepts any that fit, and records which ones the child has found so far, so "find them all" can say "4 of 7 found". Written once, in a pure unit-tested module, as `matches()` is.
- **Claim questions** (Yes always / No / It depends) whose reply asks for an example from a small set, checked as a choice, never as free text.
- **State-checked builds** (counters in a ten frame, hands on a clock, cubes in a tower) checked by what the tool holds, with the same keyboard path.

## 6. Mission page design (a "stage", on top of a normal page)

The authoring source stays a normal, accessible HTML page (the same shape as a KS2 mission, so the engine, checks, search, print and the no-JavaScript fallback keep working). In the browser it is presented as a **stage**: one section at a time, a large picture area, the voice line and one thing to do, with a path of stars showing progress. With scripts off, or with the stage switched off in Reading options, the same content is a plain scrolling page.

Mission shape (about 10 to 15 minutes, in three 4-minute "chunks" with a break and a star between them):

1. **Hook** (about 20 seconds, animated, spoken): a tiny story with Captain Count or Pip that raises the question ("Pip's ten-frame hotel has 10 rooms. How many guests can come in?").
2. **Notice and wonder.**
3. **Play first** (tool, no marks).
4. **Pip shows you** (animated, step-by-step, voiced; replay and step buttons). New words appear *once*, with a picture and the voice, linked to the glossary (proper terms with an example).
5. **Your turn** (a faded example, the child finishes it).
6. **Try it** (3 to 5 questions per chunk, picture-led). Clues are a ladder: look at the picture, a hint in words, then a nearly-there animation; the last rung is always "tell the duck".
7. **Spot Dot's mistake.**
8. **Is it true?** (a claim to test).
9. **Pip's puzzle** (find them all / open investigation; extra, never needed for the sticker).
10. **I can...** (picture ticks, read aloud) and the sticker.

Minimums (set once the pilot shows what is right, then enforced by unit tests as KS2's are): 3 warm-up "Remember?" questions (from earlier missions); at least **12 questions** in total (KS2's 20 is too long for this age); at least 3 check sets; one Spot Dot; one Is it true?; one Pip's puzzle; a worked and a faded example per taught chunk whose numbers are *not* reused by any question (the no-repeat rule of [course-lessons.md](course-lessons.md), checked by test from the start rather than found later in reviews).

**Readability limits, enforced by a lint** (`test-unit/ks1-lints`):
- a spoken sentence is at most about 8 words and a `qtext` at most 12; one idea per line;
- words come from a **KS1 word list** (high-frequency words plus the maths words, each maths word being a glossary term); a word outside the list is flagged for a reviewer to accept or rewrite, so reading difficulty is checked by machine, not by feel;
- no "just, simply, easy, easily, obviously, clearly";
- units written out; numbers beyond what the year uses are rejected.

## 7. The hands-on kit (tools)

Reuses the KS2 tools where they fit and adds the KS1 ones. Every tool: a `<div class="manip" data-manip="...">` with a fallback sentence for a screen reader and for no-JavaScript; operable by buttons and keyboard alone; every change said in words in an aria-live region and by the voice; targets at least 56px; tap-to-place as well as drag; replay and step controls for any animation.

| Tool | Status | Used for |
|---|---|---|
| `counters` | reuse and extend (move one at a time, voiced count) | counting, bonds, equal groups |
| `number-line` | reuse and extend (a hopping character, jumps of 1, 2, 5, 10) | counting on and back, addition, subtraction, ordering |
| `place-value` | reuse (tens and ones, exchange) | teen numbers, tens and ones to 100 |
| `fraction-bar` | reuse, plus a "fold the shape" version | halves, quarters, thirds |
| `bar-model` | reuse (pictures only at this age) | part-whole, comparison |
| **`ten-frame`** (and double) | new | subitising, bonds to 10 and 20, teen numbers |
| **`number-track` / `hundred-square`** | new (highlights patterns) | counting patterns, tens, 2s, 5s, 10s |
| **`part-whole`** | new (a "cherry" with a whole and two parts) | bonds, fact families |
| **`balance`** | new (equals as balance) | the equals sign, missing numbers |
| **`array`** | new (rows and columns, turn it round) | equal groups, doubles, commutativity |
| **`clock`** | new (draggable hands, with button alternatives) | o'clock, half past, quarter past and to, five minutes |
| **`coins`** | new (a purse, the UK coins as drawn originals) | recognising coins, totals, change |
| **`ruler-scale`** | new (non-standard units first, then cm, kg, ml) | length, mass, capacity, temperature |
| **`tally-pictogram`** | new (tap to tally, drag to a pictogram or block diagram) | statistics |
| **`shape-sorter`** | new (sort by a rule, "odd one out") | 2-D and 3-D shapes, properties |
| **`pattern-builder`** | new | repeating and growing patterns |
| **`path-bot`** | new (give Pip moves: forward, turn left or right, quarter and half turns on a small grid) | position, direction and movement. Not "coding": no programming vocabulary beyond "instructions" |

Design for concrete-pictorial-abstract in that order on every idea: a real-things activity, then the tool, then the picture, then the symbols.

## 8. Coverage

National Curriculum **Key Stage 1**, Years 1 and 2, by strand. The list of **66 missions** (28 in Year 1, 38 in Year 2) is in section 8.1 and in full in `docs/ks1-syllabus.md`, exactly as KS2's was (the build then fails on an unknown or cyclic `needs`). Ids are `y1-...` and `y2-...`; every file and test of the course is prefixed `ks1` (never `key-stage-1`, which `scripts/test-scope.mjs` would not recognise).

Strands, with the strand icon and label always shown: **npv** number and place value · **as** addition and subtraction · **md** multiplication and division · **fr** fractions · **ms** measurement (length, mass, capacity, temperature, money, time) · **gs** geometry: shape · **gp** geometry: position and direction · **st** statistics (Year 2). There is no ratio, algebra or Year 6 strand. The number of reasoning missions is the distinctive part: each strand has at least one mission whose point is *thinking* (a conjecture, a systematic search, an explanation).

### 8.1 Early mission outline (superseded: `ks1-syllabus.md` is the list)

| Strand | Year 1 (draft) | Year 2 (draft) |
|---|---|---|
| **npv** | Welcome and counting to 10 and 20; counting to 100 and in 2s, 5s, 10s; one more, one less; numbers as tens and ones (teens, then to 100); comparing and ordering numbers; number words | Counting in steps of 2, 3, 5, 10; tens and ones to 100; comparing and ordering (with `<`, `>`, `=`); number patterns on the hundred square; odd and even; estimating on a number line |
| **as** | Number bonds to 5, to 10, to 20 (systematic); add and subtract with objects and number lines; the equals sign as balance; missing numbers; fact families | Bonds to 20 recalled; adding and subtracting tens and ones; two-digit plus ones, plus tens; adding three numbers; checking by doing it backwards; missing numbers; word problems |
| **md** | Doubling and halving; sharing and grouping with objects; counting in 2s, 5s, 10s | Arrays and equal groups; the 2, 5 and 10 times tables; multiplication and division facts; commutativity; word problems |
| **fr** | Half and quarter of a shape and of a small amount | Thirds, quarters, 2/4 and 3/4; a fraction of an amount; one half and two quarters are the same; finding all the ways to cut a shape in half |
| **ms** | Length and height; mass; capacity; comparing and ordering; days, months, sequencing; o'clock and half past; coins | Measuring in cm, m, g, kg, ml, l, °C; time to five minutes, quarter past and to; coins and notes: totals and change; comparing and ordering measures |
| **gs** | Naming and sorting 2-D and 3-D shapes; shapes in real things; patterns with shapes | Sides, corners (vertices), edges, faces; sorting by properties; line symmetry; patterns and sequences; "which is the odd one out?" |
| **gp** | Left, right, above, below, forwards, backwards; position words | Movement in a straight line; turns (quarter, half, three-quarter); clockwise and anticlockwise; sequences of moves |
| **st** | (informal: sorting and counting into groups) | Tally charts, tables, pictograms, block diagrams; asking and answering questions about data |

Hand-over: the last Year 2 missions link to `y3-ready`, and `y3-ready`'s hub card gains a "Missed Year 2? Start here" link back to the KS1 hub (a `needs`-style link that never blocks a Year 3 child).

### 8.2 Three missions sketched, to show the standard

- **y1-bonds-to-10: "Pip's ten-frame hotel".** Hook: ten rooms, some guests. Play: counters on a ten frame. Pip shows: 6 guests and 4 empty rooms, voiced and animated ("6 and 4 make 10"). Questions are picture-led. **Is it true?** Dot says "If you swap them round, it is a different sum, so the answer changes" (6 + 4 versus 4 + 6): test it on the frame. **Pip's puzzle: find all the ways to fill the hotel with guests in two floors**, working in order, with "how many are there? how do you know you have them all?" and the first sight of the pattern 0 + 10, 1 + 9, ...
- **y2-odd-even: "Pairs and leftovers".** Notice and wonder with 8 and 9 socks. Tool: counters in twos. **Is it true?** "An odd number plus an odd number makes an even number." Test it with at least three pairs on the counters, see the two leftovers pair up, say "yes, always", and say why in a sentence. Dot claims "all numbers ending in 2 are odd" and is gently shown the counter-example.
- **y2-fractions-all-the-halves: "Many ways to cut a half".** Fold a square into two equal parts in as many ways as you can; are they all a half? "Is this a half?" with unequal parts as the counter-example. Conjecture: "any shape can be cut into two halves".

## 9. Accessibility and inclusion (the KS2 standard, then more)

All KS2 accessibility rules hold (see section 3). Because the users are very young and include children with additional needs, KS1 adds:

- **Pre-reader navigation.** Hub, map and menus work without reading: every place has an icon and a spoken label on focus and hover (voice on), the current mission is marked with Pip, and a large "Back to the map" is always in the same corner.
- **Targets and spacing.** At least 56px, with generous gaps; a drag has a tap alternative and a button alternative; nothing needs a double-click, long press, right-click or hover.
- **Single-switch and keyboard friendly.** Everything reachable in a sensible tab order; a visible, thick focus ring; a "scan" order that keeps the number of stops short on a stage (one thing at a time makes this easy).
- **Vision.** Light and dark; text size and font options; high contrast pairings computed (section 10); pictures have a title and a `desc` that gives what a blind child needs (counts, positions, shape names) and never the answer. A counting picture never relies on seeing the arrangement alone: its `desc` gives the counts, and the spoken line says them.
- **Hearing.** Everything spoken is written; every animation's meaning is visible without sound; nothing relies on a chime.
- **Motion and sensory.** Calm mode and `prefers-reduced-motion`; nothing flashes above three a second; no sudden loud sound; volume ceiling for effects below the voice.
- **Cognitive load and neurodiversity.** One thing at a time; predictable layout (same place for the speaker, Check, clue and Next on every screen); a visible "I'm stuck" ladder; no time limits; failure is never a penalty; plenty of white space; no unexpected pop-ups; progress is always recoverable (reload and the stage returns to where the child was).
- **Dyscalculia-aware design.** Subitising patterns (dice, ten-frame arrangements) before counting; structured representations used consistently across missions; number lines marked consistently; no mixed representations in one question.
- **Language.** Short British English with a controlled word list; the voice is a clear, unhurried English voice. A future translation or another voice is out of scope but not blocked (text and audio are kept apart).
- **Tests.** New or extended: axe on every KS1 page, light and dark and in open states (a tool in use, the number pad open, the stage on and off, Calm on); 320px layout and no sideways scroll; keyboard-only journeys for every tool; a reduced-motion test (nothing animates, meaning is still shown); a test that every `manip` has a fallback `<p>` and an aria-live message; a test that a screen reader's text for a picture answer never contains the answer.

## 10. Design: colour, type and shape

- **Colour:** KS2 uses one colour per year (orange, green, blue, purple). KS1 takes **two new year colours** that sit beside them without clashing (proposed: a bright **pink or magenta** for Year 1 and a **teal** for Year 2; the palette also needs a warm, sunny yellow for the sticker book and a sky-blue for the stage background, used only as backgrounds). Every pairing is **computed** against WCAG AA (4.5:1 text, 3:1 large text and UI) in light and dark and recorded in a new `docs/ks1-design.md` before any use, as for KS2. Bright does not mean low contrast: text is always dark ink on a pale tint or paper.
- **Type:** larger body text than KS2 (24px base; 20px at 320px), a rounded, clear face from the system font stack (no web fonts), generous line spacing, short lines, numerals large and clear; a clearer-font option as in Reading options.
- **Shape and feel:** round, soft, chunky; thick outlines; the same drawing language for characters, stickers and the map; no photos, no clip art from elsewhere; every picture inline SVG, original, generated from data where it shows a count so a picture can never disagree with its question (`figures.mjs`, as KS2).
- **Backdrops** are gentle and low-contrast so the thing to do is always the brightest thing on the screen.

## 11. Parents, teachers and answer keys

- `/courses/ks1/parents.html`: what each year covers in plain English; **how to sit with your child** (ask "how do you know?", wait, don't tell); the thinking moves of section 5 with examples; "Try it with real things" ideas; Voice, Calm and Reading options explained; a clear statement of what the site does *not* do (no accounts, no tracking, progress stays on the device, no parent dashboard), written to be true and no more.
- `/courses/ks1/teachers.html`: the coverage table per year generated from mission data; how to use it on a whiteboard (big screen sizes, Voice off, Calm); how the thinking moves map onto the school's reasoning and fluency expectations; the answer keys.
- `/courses/ks1/key/y1.html` and `y2.html` (noindex, nofollow, not in the sitemap, not in search, linked only from the teachers page).
- `/courses/ks1/audio-review.html` (noindex, not linked): every clip, play and flag.
- The main **Parents page** and **Courses page** gain KS1 (and the `parents.html` tests that state "the way in for families" are updated in the same PR as the links stage, as for Further Mechanics).
- **Lesson plans** are a later job (see D7): the owner has decided lesson plans are "coming soon" for every course; KS1's evidence pages and checklist are built so they can serve both.

## 12. Architecture and everywhere the course must be registered

`src/book/ks1/missions/<id>/` (`mission.mjs`, `page.html`, `figures.mjs`), `src/book/ks1/glossary/<id>.mjs`, `src/book/ks1/load.mjs`, `scripts/build-ks1.mjs`, `public/css/ks1.css` (and a shared motion stylesheet), `public/js/ks1.mjs` (the stage, tools), `public/js/ks1-motion.mjs`, `public/js/ks1-rewards.mjs`, `public/js/ks1-sounds.mjs`; pages in `src/pages/courses/ks1/`; tests `test/ks1-*.spec.ts`, `test-unit/ks1*.test.mjs`, `test/support/ks1-pages.ts`.

Phase 1 begins by **listing every place KS2 is named** and giving KS1 the same entry (a search found it in at least: `scripts/site-apps.mjs`, `scripts/test-scope.mjs`, `scripts/affected-apps.mjs`, `scripts/book-build-lib.mjs` (`insideLinksOnly`), `scripts/book-audio.mjs`, `scripts/feedback-pages.mjs`, `scripts/know-more-lib.mjs`, `scripts/question-id-freeze-lib.mjs`, `scripts/build.mjs`, `test/support/smoke-pages.mjs` and `test/support/pages.ts`, the sitemap, search indexes). Concretely this means: an `ks1` entry in `SITE_APPS` (the spec prefix `ks1`; `test-unit/affected-apps.test.mjs` fails without it), an `isKs1` scope in `scripts/test-scope.mjs` so a one-course change runs only that course's tests, a smoke set (`test-unit/smoke-pages.test.mjs` fails without it), the `no-personal-references` and course-lessons sweeps (found by folder, so automatic), `docs/ci-gate.md` mentions, and the "The courses" paragraph of `CLAUDE.md` updated when KS1 goes public.

**Shared-file rule:** as KS2 learned, a mission PR touches no shared file. The topic list, page list, figure list and "live" status are derived by globbing; one glossary term per file; no hand-kept arrays.

**Generalise, don't fork.** The stage, the praise, the stickers, the order answer and the number pad are generalised from the KS2 modules (a `ks-ui.mjs` already exists for shared behaviour) with the KS2 tests as the safety net, rather than copied, so a fix helps both. Any change to shared book JS runs the whole suite and the nightly full run (CLAUDE.md), so these changes ship as their own small PRs first.

## 13. Delivery

Phases. Each phase is a set of small PRs, each with its own branch and worktree, and goes through the gate. Models follow the owner's budget split: Sonnet writes simple missions, Opus the hard ones and the engine, Fable reviews each batch. No agent checks its own work.

| Phase | What | Exit test |
|---|---|---|
| **0. Plan and design** | Agree this plan. `docs/ks1-syllabus.md` (66 missions, `needs`, checked by a second agent against the DfE programme: done). `docs/ks1-design.md` (characters, two year colours with every contrast computed, motion rules, the stage mock at 320px and desktop, light and dark). **Voice trial** (section 4.1). The KS1 word list. A clickable prototype of one stage (Prototype skill): hook, play, Pip shows you, try it, sticker. `ux-designer` and `tester` child-perspective review of the prototype (D4: no testing with children). | Owner approves plan, voice and prototype |
| **1. Engine** | `build-ks1.mjs`, load, page shell, `ks1.css`, the stage, `ks1-motion.mjs`, sounds, rewards and the island map, the shared-module generalisation PRs, the first eight tools (counters, number line, ten frame, part whole, balance, array, place value, number track), the new answer types (property, claim, build), lints, registration in every place listed in section 12, a hub with all missions as placeholders (not yet linked, `noindex` until the pilot passes, as for the others). | Build, unit tests and smoke pass; hub renders; axe clean |
| **2. Pilot** | **Year 1 Number**, five missions end to end, recorded, maths-checked by a different agent, clarity-reviewed by a Fable reviewer, `tester` keyboard and screen-reader and reduced-motion pass, `ux-designer` child-perspective pass (D4: no testing with children). Findings fixed and written into `docs/ks1-authoring.md`. | Go or no-go from the owner |
| **3. Roll out** | Year 1, then Year 2, one strand per PR, remaining tools as their first mission needs them. Two rounds of review per area, then to the owner. | All missions live and checked |
| **4. Links and families** | Parents and teachers pages, answer keys, the hand-over to `y3-ready`, the Courses page, Parents page, home page, sitemap, indexing switched on, `CLAUDE.md` updated. | The CI gate green; nightly full run green |

**Ongoing:** the nightly full run covers shared-code changes; each mission's answer keys are re-run through the real checker; a changed sentence is re-recorded in the recordings job, never in a mission PR.

**Effort, honestly.** This is the most animation- and tool-heavy course so far, and the first with a voice-first stage. Rough scale: the KS2 engine and 115 missions was the largest single programme; KS1 has fewer than half the missions but a larger *per-mission* cost (more figures, more animation, more clips per mission). Phase 1 is the main risk; phase 2 exists to find out the real per-mission cost before committing to phase 3.

**Voice volume.** KS2's recordings are a very large library; KS1 will add a similar order of clips per mission (more of them, each shorter). Clips are small `.ogg` files that load only when a sentence is played; the plan keeps them lazy and caches by hash as KS2 does. Phase 1 measures this on the pilot before rollout.

## 14. Decisions for the owner

**Decided 19 Dec 2026: the owner accepted the recommended default for every item below, except D4, which cannot be done (see it).** D2 stays as the working name until the owner chooses another.

- **D1. Characters.** Decided: reuse Pip, Dot, Duck and Captain Count, drawn younger and rounder (continuity into KS2, one cast to maintain).
- **D2. The world and name.** Working name: "Number Island" for the hub (the course page title is "Key Stage 1 (Years 1 and 2)"). Not yet chosen by the owner; change it in one place when they do.
- **D3. Voice.** Decided: the same Piper voice as KS2 and GCSE at a slower pace. The phase 0 trial still gives something to listen to before any bulk recording, and the owner can change this after hearing it. **Trial heard (20 Dec 2026): Alba stays.** The owner compared Alba with one warmer alternative (Jenny, `en_GB-jenny_dioco-medium`) and judged Alba qualitatively better, so KS1 uses the KS2 voice. **Speed chosen (20 Dec 2026): slow.** The owner listened to the slow, medium and normal recordings of the trial and chose slow "for now", so KS1 clips are recorded at the slow setting; this can be revisited after the pilot (changing it means re-recording, which the recordings job does, never a mission PR).
- **D4. Children's testing.** Decided: **not feasible.** The owner cannot arrange a session with real 5 to 7 year olds, so there is no testing with children, on the prototype or on the pilot. `ux-designer` and `tester` reviews stand in, with less confidence (the risks table says how they are run). Consequences: the course never claims to have been tested with children, on the site, the Parents page or anywhere else; and the first release is cautious about anything that depends on how a young child actually behaves (target sizes, how long a stage holds attention, whether a picture is understood). If testing with a child ever becomes possible, do it on the Year 1 pilot and record what it found in `docs/ks1-authoring.md`.
- **D5. Feedback box.** Decided: show the page-feedback box and quick rating only in the grown-up fold, never in the child's flow. (Anything that sends data still needs `security-architect` and `security-engineer`; nothing in KS1 adds a new data flow.)
- **D6. Calm mode default.** Decided: the Calm switch visible but off, with `prefers-reduced-motion` honoured.
- **D7. Lesson plans.** Decided: the same "coming soon" as the other courses for now, with KS1 pages designed so plans can be generated later.
- **D8. Colours.** Decided: pink or magenta and teal for Years 1 and 2, with contrast computed before use.
- **D9. Scope of the first release.** Decided: go live with placeholders from the start, as the other courses did. (The hub stays `noindex` and unlinked until the pilot passes, as the plan's phase 1 says.)
- **D10. Order.** Decided: pilot Year 1 Number first (it carries the whole voice, stage and tools design), then the rest of Year 1, then Year 2.

## 15. Risks

| Risk | Mitigation |
|---|---|
| Scope: animation and tools are expensive per mission | Phase 2 pilot measures real cost; a shared motion module and tool kit so missions are written, not coded; tools built just in time |
| Clip volume and quality for a young audience | Voice trial first; whole-sentence clips lazily loaded; `audio-check.py`; owner listens to samples |
| Gamification that distracts from the maths | Rewards limited to the list in 4.4; thinking-habit stamps reward the *kind* of thinking; the sticker never depends on extra work; no streaks, timers or currency |
| A "stage" that hides content from search, print or no-JS | The source is an ordinary page; the stage is an enhancement; tests load every page with scripts off |
| Over-reading for a pre-reader audience | Word list lint, sentence-length lint, voice on every word, picture-led answers; checked by `tester` with the voice off to find anything that needs reading |
| Maths misconceptions at this age (equals sign, "bigger takes more space", counting from 1) | Designed in (section 5), checked by a different agent, and a `ks1-maths-checks.md` log as for KS2 |
| Changing shared KS2 modules breaks KS2 | Generalise in separate small PRs with the whole suite; nightly full run |
| Looks "too much" or "too little" for an age group that varies enormously | No testing with children is possible (D4), so the stand-in `ux-designer` and `tester` reviews carry this risk with less confidence: they review at 320px and desktop, with the voice off and on, with Calm mode and with larger text. Calm mode; Reading options; one-at-a-time layout reduces overload. The site never says the course has been tested with children |
| Safeguarding | Nothing leaves the device; no names, accounts, avatars or messages; grown-up fold; the privacy page updated to mention KS1 when it goes public |

## 16. Next steps, once the plan is agreed

1. Open the phase 0 PRs: `ks1-syllabus.md` (with an independent check), `ks1-design.md` (palette contrast computed), the KS1 word list and the voice trial, each as its own small docs PR.
2. Build the one-stage prototype for you and `ux-designer` to look at.
3. Hold phase 1 until you have signed off the prototype and the voice.

## Giving a mission its voice
Every KS1 mission is narrated in the KS2 and KS3 voice (Piper, Alba) at the slow pace of D3. Each step has a **Listen** button under its heading (`public/js/ks1-voice.mjs`) that reads the step's `.say` lines in turn; a question's own Listen button reads that question. Both use the shared clips in `public/audio/book/`, found by a hash of the spoken text (`public/js/book-audio.mjs`), and fall back to an on-device voice, then to silence, exactly like the other courses. A new or edited mission needs its clips made before its PR, because `test/ks1-voice.spec.ts` fails on any line without one:
1. `npm run build`, then `npm run book:audio -- todo --books=ks1` (writes `audio-work/script.json`, the lines still without a clip).
2. `python scripts/piper-batch.py --voice <path to en_GB-alba-medium.onnx> --length-scale 1.35 --gap 0.6` (needs `pip install piper-tts soundfile`; about 16 lines a second).
3. `npm run book:audio -- manifest`, then commit the new `.ogg` files and `manifest.json`.
A clip is named by its text, so editing a line makes its old clip stop playing: run `npm run book:audio -- prune` (all courses, no `--books`) to delete the stale ones. The 1.35 and 0.6 were matched to the owner's chosen "slow" trial recording (20 Dec 2026), whose settings were not kept; changing the pace means re-recording every KS1 clip with `--redo`. Four KS1 questions have exactly the same words as KS2 ones and share their (normal pace) clips.
