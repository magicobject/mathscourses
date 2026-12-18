# Teaching research: the evidence pages, and how lesson plans use them

Added 16 Dec 2026 (owner's request). Two public pages summarise the best research on teaching and learning maths in plain language, each with a glossary and a bibliography:

- `/parents-how-children-learn.html` (for parents and carers): coaching without needing the maths, what to check, and sensible rules for AI chatbots at home. Reached from the Parents & Carers page.
- `/teachers-improving-teaching.html` (for teachers): what is strongly supported, what depends on how it is done, what is weak, habits to practise, a lesson-plan checklist, AI in teaching. Reached from the Teachers page.

Both are outside the main menu. The menu link to `/parents.html` is now "Parents & Carers" (`NAV` in `src/pages.config.mjs`).

## Single source

`src/site/teaching-research.mjs` holds the glossary (`TEACHING_TERMS`) and the bibliography (`TEACHING_REFERENCES`). Each entry has an `audience` (`parents`, `teachers` or both). `scripts/teaching-research-page.mjs` fills the `{{TEACHING_TERMS}}` and `{{TEACHING_REFERENCES}}` tokens in the two page sources. Terms and sources are written once; a page that needs one adds the audience to the entry, never a copy.

`test-unit/teaching-research.test.mjs` checks: unique ids, an audience on every entry, no web address (the site links only inside itself), no bare ampersand, alphabetical order, every entry printed on its page.

## For the lesson plans (site and professional practice)

Lesson plans are the next piece of work, both for the site (GCSE plans in `src/book/lessons.mjs`) and for the owner's own teaching. The pages are written so that both can use the same evidence:

1. **The checklist** on the Teachers page ("A checklist for any lesson plan", ten questions) is the review standard for every plan: prerequisites, retrieval start, model then fade (no question repeating an example), a hinge question with planned responses, expected misconceptions, a high success rate in guided practice, mixed practice, a clear wrap-up, a later return, and what thinking stays the pupil's when technology is used. A plan on the site or in the owner's own files is reviewed against it.
2. **Where each idea sits in a plan** (suggested mapping, to settle when lesson plans start):

   | Plan part | Evidence it should show |
   | --- | --- |
   | Starter | Retrieval practice and spacing: earlier topics from memory, not the day's topic |
   | Main lesson | Explicit teaching: think aloud, worked example, faded example, then independent work |
   | During the lesson | Formative assessment: a hinge question and what to do for each wrong answer |
   | Practice | A high success rate in guided practice, then interleaved questions |
   | Plenary | The idea stated clearly, so that struggle ends in understanding |
   | Homework / later | Spaced return to the idea, mixed with other topics |
   | Notes for the teacher | The expected misconceptions and why pupils give them |

3. **Reuse the ids.** A plan that wants to give a reason ("why this lesson is built this way") can point to a term by its id (`term-retrieval-practice`) or a source by its id (`ref-roediger-karpicke-2006`), which are anchors on the two pages. Add any new term or source to `src/site/teaching-research.mjs`, not to a plan.
4. **Personal-practice plans stay out of this repo.** The boundary rule (CLAUDE.md) means nothing here may refer to the author, so plans written for the owner's own classes (names, schools, pupils) live outside the repo. They can use the same checklist and the same ids by reading this module. If a personal plan turns out to be general, its teaching content can be rewritten without the personal detail and added as a site plan.
5. **AI in plans.** Both pages say AI-written examples, answers and plans need the same independent check as any other, by someone other than whoever asked for them. The maths accuracy gate in CLAUDE.md applies to AI-drafted content in exactly the same way.

## Evidence standing and open items

- **Checked against the journal or publisher record (16 Dec 2026):** Bastani 2025, Fuchs 2021, Hill and Tyson 2009, Kestin 2025, Maloney 2015, Vignoles 2015. A second pass by an independent fact-checking agent found the rest of the bibliography consistent with its records (volumes, pages, years) and flagged four glossary meanings as overstated, which were softened (mathematical knowledge for teaching, mastery, growth mindset, ability grouping, metacognition). Black and Wiliam (1998) is cited as pages 139 to 148, the commonly cited form; the record shows 139 to 144 and 146 to 148.
- **Not yet done:** a human read of both pages, by someone other than the author, for tone and for anything a parent could misread; the reviews the owner wants for the AI advice (it states what the evidence does and does not show; it names no product); and a check that the two pages stay true when the research moves (the AI studies are new, single studies and need revisiting).
- **Scope:** the pages state "suggests", not "proves", where the source is a single study. Keep that when editing. Do not add effect-size numbers without checking the source.
- **Ideas not started:** a short "Why this lesson is built this way" line on each GCSE lesson plan, linking to these ids; interleaved review sets and delayed re-quizzing in the courses (compare with docs/backlog.md).
