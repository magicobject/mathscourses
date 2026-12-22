# Clue C ("talk it through"): plan and decisions

Every question's third clue asks the student to put the problem into words. It used to be one box for ages 5 to 18 (a rubber duck, a typing box, four generic sentence starters). Owner decisions, 22 Dec 2026.

## What each level gets (Step 2, `public/js/book.mjs`, `public/js/ks1-answers.mjs`)
| Level | Clue | Notes |
|---|---|---|
| KS1 | "Tell the duck." | Big duck picture, then two spoken prompts ("Say what you know." "Or tell a friend."). Nothing to type. Words are linted against the KS1 word list (`WORDS` in `ks1-answers.mjs`). |
| KS2 | "Talk it through" | Small duck picture. Tell the duck, a grown-up, a brother or sister, or a friend. Three prompts. Spoken only: no typing box. |
| KS3 | "Explain it to someone" | No mascot. The same three prompts. An optional "Write it down" box. |
| GCSE and above | "Say it out loud" | No mascot. Four prompts (what is given, what is asked, which topic or method, the first step). Optional "Write it down" box. |

Nothing typed is ever stored or sent. The prompts are paragraphs, not list items, because a list item inside the clue ladder is styled and counted as a clue.

## Done (Step 1, PR 477)
A gap before the button; the button reads "I'm ready to try again"; it clears the answer but keeps the clues open.

## Done (Step 3, KS2 and up)
- A "Look back at the worked example" link to the nearest full worked example above the question (none if there isn't one, such as warm-up questions); it moves focus there.
- An "If you are the one listening" fold-out: don't give the answer; let them talk; four questions to ask.
- Prompts that fit the question: `data-talk="a;b;c"` on a question overrides them; a choose-one question swaps its last prompt for "Which choices can I rule out, and why?".
- The separate "Try a simpler one" clue was dropped: the worked example is the simpler one, and a per-topic simpler question would be new authored content for every topic. Raise it again if the worked-example link is not enough.

## Done (Step 4, docs only)
Wording matched to `docs/explain-it-plan.md`. That plan now has a section saying how its whole-topic "Explain it" box relates to Clue C (same listeners, same four-step shape; the topic box adds a model explanation, a checklist and saved notes, which need the security gate). The Clue C prompts already follow steps 1 to 3 and the worked-example link is step 4, so no code changed.

## Still to decide
- The naming clash: the KS3 clue is headed "Explain it to someone" and the planned topic box is called "Explain it". One of them needs a new name before the box is built.
