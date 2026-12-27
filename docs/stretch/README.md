# Pushing the maths further: work for future sessions

Decision (23 Dec 2026): every course should push its students a bit further. These files list, course by course, where to do that. Most lists have since been built as the "Push it!" sections; each file's "Status" line says so. KS1 is not built.

The two models the owner gave:

- **Turn it on its head.** Instead of "what is 101 in base 13 in decimal?", ask "in what base is 101 worth 170?" (answer: 13).
- **A clever choice the recipe does not give.** A differential equation that the usual integrating factor cannot touch, but a well-chosen multiplier makes exact. For example, x dy − y dx = (x² + y²) dx: multiply by 1/(x² + y²) and the left side is d(arctan(y/x)).

## Where to start

The files hold about 1,160 ideas, far more than needs building. Start from the "Start here" list at the top of each course file, build a few, and see how students get on before doing more. A second agent checked the answers on 23 Dec 2026.

## Kinds of push

Tag every idea with one of these.

| Tag | What it asks of the student |
| --- | --- |
| reverse | Given the usual answer, find the usual question |
| clever choice | The standard recipe fails or is slow; pick the multiplier, substitution, view or model that unlocks it |
| construct | Make an example with stated properties, or show none exists |
| break it | Find where a method or a plausible claim fails, and why |
| two ways | Solve it two ways, or connect two topics |
| generalise | From numbers to a rule, then say why |
| all solutions | Find every case and show there are no more |

## Rules for building from these lists

- Read [course-lessons.md](../course-lessons.md) and the course's authoring guide first. Its rules (no repeated worked examples, no printed answers, only the prerequisites, proper terms, no overclaims) apply to stretch questions too.
- The stretch sits on top of the core lesson and never blocks it. It should not make the course harder for a student who is struggling.
- Each answer in these files is a proposal. It still needs the usual independent maths check before release. Add fresh numbers if the page already uses the ones here.
- Every wrong-answer message, clue ladder and solution is still to be written.
- Before starting a topic, check the current page and open pull requests: another session is adding reverse questions.

## Entry format

```
### Topic title (`page-id`)
Already pushes: one line on what the page already does (or "nothing beyond standard").
1. **[tag] Short name.** The question as a student would see it.
   Answer: ... (with the key step in a line).
   Why it pushes: one line. Needs: anything beyond the page's prerequisites, or "nothing new". Size: S (one question), M (a short set), L (a new section or page).
```

Each file starts with a short summary, a "Start here" list of the five or so best items in priority order, then the topics in course order, then any new marking or interactive features the ideas would need.

## The files

| File | Course |
| --- | --- |
| [ks1.md](ks1.md) | KS1 (Years 1 and 2) |
| [ks2.md](ks2.md) | KS2 (Years 3 to 6) |
| [ks3.md](ks3.md) | KS3 |
| [gcse.md](gcse.md) | GCSE |
| [a-level-pure.md](a-level-pure.md) | A-level Pure |
| [further-pure.md](further-pure.md) | Further Pure |
| [a-level-statistics.md](a-level-statistics.md) | A-level Statistics |
| [further-statistics.md](further-statistics.md) | Further Statistics |
| [a-level-mechanics.md](a-level-mechanics.md) | A-level Mechanics |
| [further-mechanics.md](further-mechanics.md) | Further Mechanics |
| [beyond.md](beyond.md) | Beyond A-level |
| [big-ideas-and-starters.md](big-ideas-and-starters.md) | Big Ideas and lesson starters |
