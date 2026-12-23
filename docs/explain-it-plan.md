# Plan: "Explain the idea" (the Feynman technique) in every course

Status: the pilot (five GCSE topics, #514) passed both security reviews and the owner liked it (23 Dec 2026). Rolled out to every live GCSE topic (47) on 23 Dec 2026: each box written by one agent and every number, link and example checked by another; the brief is `docs/explain-rollout-brief.md` and `test-unit/explain-gcse-rollout.test.mjs` pins the structure. Next courses, in order: A-level Pure, Further Pure, KS3, KS2 (spoken only), then Statistics and Mechanics (see `docs/backlog.md`). Design: `docs/explain-the-idea-design.md`. Not yet built: the "My notes" page and printing notes.

## Why

Explaining an idea in your own words, then finding where the explanation breaks, is one of the best-evidenced ways to learn (self-explanation and learning by teaching). Rereading and highlighting do little. The courses already lean this way (the per-question "Talk it through" clue, Flip it, Spot the mistake, "show that" questions), but no page yet asks a student to explain a whole idea, check it and go back to the part they missed.

The technique, in four steps:
1. name the idea;
2. explain it in plain words, with an example;
3. find the gaps (where you got stuck or fell back on "you just do it");
4. go back to the source for those parts, and explain it again more simply.

## How this relates to Clue C (22 Dec 2026)

Every question already has a small version of this habit: its third clue, "Clue C", asks the student to put *that question* into words (plan: `docs/clue-c-plan.md`). The "Explain the idea" box is the whole-topic version, so a student meets one habit at two sizes.

| | Clue C (built) | "Explain the idea" box (this plan) |
|---|---|---|
| Size | one question | the topic's big idea |
| Spoken | yes, all ages (KS1 and KS2 tell the duck, a friend or a grown-up) | yes, same choices |
| Typed | optional "Write it down" from KS3, never saved | optional notes from KS3, saved on the device (needs the gate below) |
| Help | worked-example link, a "listener" fold-out | model explanation, checklist, gaps link back |

Keep these in step:
- The same people to explain to (a friend, a brother or sister, a carer or parent; the duck for KS1 and KS2 only, no mascot from KS3).
- The same four-step shape: name the idea, say it in your own words with an example, find where you got stuck, go back and say it more simply. Clue C's prompts are the one-question form of steps 1 to 3, and "Look back at the worked example" is step 4.
- **Name (owner decision, 22 Dec 2026):** the whole-topic box is called "Explain the idea". Clue C at KS3 keeps its heading "Explain it to someone", so the two no longer clash.

## Who the student explains to (owner, 17 Dec 2026)

Two ways in, side by side, and the student picks one:
- **Explain it out loud** to a friend, carer or parent (KS2 keeps the duck as well). Nothing is typed.
- **Write notes for your future self:** a short explanation, with an example, that the student can come back to before a test. It works for a student working alone, and it becomes a revision sheet in their own words.

## What goes on each topic page

An **"Explain the idea"** box at the end of the topic, before the "I can..." list:
1. **The prompt:** one sentence naming the topic's big idea, with "use an example with numbers". For example: "Explain why dividing by a fraction is the same as multiplying by its reciprocal."
2. **Out loud, or notes:** two buttons. "Notes for future me" opens a text box. The notes are saved on this device only, in the same store as progress.
3. **Check my explanation:** this reveals a model explanation and a checklist of 3 or 4 points, for example "an example with numbers", "says why, not only what", "uses the word reciprocal correctly". The student ticks what they covered.
4. **Gaps lead back:** each point left unticked links to the lesson section that teaches it.
5. **My notes:** the hub gets a "My notes" page listing every topic's notes, for revision and printing. It is on the device only.

## Scaled by age

- **KS2:** spoken only, with no typing. "Tell the duck, a friend, a carer or a parent." A picture checklist of 2 or 3 points.
- **KS3 and GCSE:** spoken or typed notes, with a checklist of 3 or 4 points.
- **A-level and Further:** the same, plus "write the proof idea in three lines" on the proof-heavy topics.

## Rules

- **Never marked automatically.** Typed text is never checked by a program and never sent anywhere; self-checking against the model and the checklist is the point.
- **Optional.** It never blocks moving on.
- **Counts towards progress.** Doing it (ticking the checklist) counts towards a topic being "Secure" on the map, once that state exists (see "Idea: reward and enjoyment"). That rewards understanding over clicking through.
- **No answer giveaways.** The model explanation must not give away a later question's answer, so it goes through the same "answer printed nearby" checks as the rest of the page.
- **Proper maths terms** (owner rule): the checklist names the topic's glossary words and links them.

## Data and security gate

Typed notes are a child's own words stored in the browser, like progress. Nothing leaves the device, but this is new personal content, so:
- **`security-architect` at design time and `security-engineer` before release**, as the repo's rules require for anything touching children's data;
- **privacy page:** add a line saying notes stay on this device;
- **"Reset progress":** it must clear notes too, with a warning that it deletes them;
- **storage limits:** a length limit per note (about 1,500 characters) and a safe failure if storage is full;
- **no autofill:** no autocomplete on the box, and `spellcheck="false"`, because some browsers send spellchecked text to a third party (security-architect, 23 Dec 2026).

## Lesson plans

An "Explain the idea" pair activity in the teacher plans. One student explains while a partner ticks the checklist, then they swap. It needs no technology.

## Stages

1. **Design:** the shared component (one module used by every book), the storage key and its reset, the "My notes" page, and the security-architect review.
2. **Pilot on five GCSE topics:** fractions, solving equations, Pythagoras, ratio and probability basics. Each prompt, model explanation and checklist is written by one agent and checked by another (the maths accuracy gate), with a ux-designer review at phone width and a tester for keyboard and screen-reader use.
3. **Owner review of the pilot,** then a security-engineer release review.
4. **Roll out course by course** in batches, like the clarity review. Sonnet writes the formulaic prompts and Opus the hard topics, with a separate reviewer on every batch. Order: GCSE, A-level, Further Pure, KS3, KS2 (spoken version), then the Statistics and Mechanics books.

## Owner decisions

- the box's name: decided, "Explain the idea" (22 Dec 2026);
- whether notes print with the "My notes" page;
- the pilot topics.
