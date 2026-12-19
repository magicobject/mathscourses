# The structure every glossary follows

Owner decision, 19 Dec 2026. Every course has a glossary page, and every glossary has the same parts, in the same order, with the same rules. A new glossary is built to this document; an old one is brought into line with it when it is next touched. The Further Pure glossary (`/courses/further-pure/glossary.html`) is the first one written to it. For the mechanics of the build see `docs/book-authoring.md` ("The glossary" and "Glossary diagrams").

## 1. The glossary page

In this order, top to bottom:

1. **Hero.** Eyebrow "Glossary · <Course name>", an `h1` "The language of <course subject>", and a lead line giving the term count (the `{glossary-count}` token) and what each entry has.
2. **Breadcrumb.** Course home, then "Glossary".
3. **How to use it.** One short `.key` box: terms are in alphabetical order, each shows its area, choose an area, search, or jump to a letter.
4. **Tools.** The area filter (`data-glossary-filter`, one option per strand plus "All areas"), the search box (`data-glossary-search`) and the live count (`data-glossary-status`).
5. **Jump-to-letter row** (`{glossary-jump}`).
6. **The entries** (`{glossary-entries}`), alphabetical, grouped under a letter heading.
7. **A Top button.** The floating "Top" button (`.to-top`, made by `public/js/book.mjs` on every book page) is present and works on the glossary page, because the page is long. `public/js/book.mjs` adds it to any page whose `data-book-page` is `glossary` (without an "On this page" box). A browser test checks it (`test/further-glossary.spec.ts` for Further Pure; the same check belongs in any new glossary's tests). Never hide it on the glossary page.

The course home page links to the glossary twice: a `glossary-callout` near the top (before the route section) and a "Glossary" button in the hero. Every topic page links to it through its dotted words and its "Words you need" strip.

## 2. An entry

An entry is one object. The fields, in the order they are shown:

| Field | Required | Rule |
|---|---|---|
| `id` | yes | lower-case, hyphenated, unique in the course (`argand-diagram`). Permanent once released: it is in links and pop-ups. |
| `term` | yes | **Capitalised: the first letter is a capital** (`Argand diagram`, `Eigenvalue`, `De Moivre's theorem`). The rest is lower case unless it is a name or a symbol (`Euler's formula`, `Modulus-argument form`, `Matrix (plural: matrices)`). A symbol or unit goes in brackets after the word (`Radian per second (rad s⁻¹)`). |
| `strand` | yes | an id from the course's `STRANDS`; it is the area shown on the entry and used by the filter. |
| `def` | yes | One plain-English definition, one to three sentences. It is **plain text**: it is also the pop-up, so no `{m:...}` and no HTML. Say what the thing is before saying what it is for. Use only words a student has met, or link them in the example. |
| `example` | yes | A small worked case with numbers (a string, or an array of strings, one per line). `{m:...}` maths and `{term:id}` links are allowed here. |
| `watch` | where there is a usual slip | The common mistake or the everyday-word clash, in one or two sentences. |
| `flip` | optional | The reverse side of the idea. |
| `see` | optional | Ids of related terms (each must exist). Shown as "See also". |
| `aka` | optional | Other names a student may search for (an array of short strings): `['conjugate pair']`. |

The page adds, without being asked: the area chip, "Taught in" links to every topic page that uses the term, and the large diagram if one exists.

Rules for the words themselves:

- **Define a term once**, in the strand that teaches it first. A later topic that needs it links to it with `{term:id}`. Never define the same idea under two ids; if two names mean the same thing, one entry carries the other in `aka`.
- **A term the A-level glossary already defines** is not repeated; link to it from the page text with the A-level course's own page, or leave it. Add an entry only if the Further course gives the word a new or wider meaning (for example, "Root" for complex numbers).
- The definition never gives away an answer a question asks for. The example is not a question that appears in a topic.
- Use the course's notation decisions (`docs/course-lessons.md`). Say `i` for the imaginary unit, `e^(iθ)`, and so on, as the topic pages do.
- Plain English first, the proper mathematical term in the same sentence. No jokes, no "simply", no "obviously".

## 3. Where the files live

One file per **strand** (area of maths), so strands can be written in parallel without touching the same lines:

```
src/book/<book>/glossary.mjs               joins the strand files (no entries of its own)
src/book/<book>/glossary/<area>.mjs        the entries of one strand; exports GLOSSARY_ENTRIES
src/book/<book>/term-figures.mjs           joins the diagram files
src/book/<book>/term-figures/<area>.mjs    the diagrams of one strand; exports FIGS = { '<term id>': '<svg ...>' }
src/book/<book>/topics/<topic id>.mjs      TOPIC_EXTRAS.words: the term ids shown in the topic's "Words you need" strip
src/pages/courses/<course>/glossary.html   the page, with the tokens above
```

`<area>` is the strand id without its book prefix (`fp-complex` is `complex`). Older books keep their older layouts (GCSE, A-level, the Mechanics books); the shape of an entry is the same everywhere.

## 4. Diagrams

Every term that a picture explains gets a **large, clear diagram**: an angle, a graph shape, an Argand diagram, a transformation, a surface. A term that is a definition of a procedure, a word or a name does not need one; do not draw a decoration.

- The picture shows the idea and nothing else; no clutter, no second idea. Label the parts the definition names.
- Drawn with the course's helpers (Further Pure uses `src/book/alevel/term-figures/draw.mjs`), in the palette the stylesheet already checks for WCAG AA. Never rely on colour alone: use line style, hatching and labels too.
- Text is large enough to read at 540px on the page and 340px in the pop-up. Nothing sticks out of the picture.
- `role="img"`, a `<title>`, a `<desc>` and an accessible name; they describe the picture without giving away an answer a question may ask for.
- Plain ASCII source, no external requests. A mathematical sign is written the way the helper's text function takes it.

## 5. Back-links: from the course to the glossary

A glossary is only useful if the course points to it.

- **Every topic page** links the technical terms it teaches or relies on to their glossary entries with `{term:id}` or `{term:id|shown text}` (the build turns it into a dotted, tappable word with the pop-up). Link the **first use in each section's explanation** (not in every sentence), in the lesson text, "Where you will use this", the key boxes and the worked-example commentary.
- **Never inside** a question, a solution, a hint, a `details` element, a worked faded example's answer, or a link that is already a link. The build and the tests refuse it (`a.term` is not allowed in `.q`, `.solution`, `details` or `.worked.faded`). Technical words in questions are linked by the build automatically.
- **Each topic lists its words** in `topics/<id>.mjs` (`words: [...]`), which the page shows as the "Words you need" strip (`{words}`), in teaching order, between three and ten ids.
- A link only ever points to a term that exists: the build fails on an unknown id.
- A word is linked to its entry, not to a topic page. The entry's "Taught in" list is how a student gets back to the lesson.

## 6. What the tests check

For every glossary (`test-unit/<book>-glossary.test.mjs`):

- every entry has an `id`, a capitalised `term`, a known `strand`, a plain-text `def` and an `example`; ids are unique; every `see` id exists;
- every strand file holds only its own strand's entries;
- every diagram belongs to a real term, is accessible, plain ASCII and has no outside link;
- every topic page's `{term:...}` ids exist, and the topics' `words` exist;
- the course home page links to the glossary near the top.

The browser suite also checks that the glossary page has a Top button that works, that every term link on a topic page points at a real entry, that the page passes axe in light and dark, and that it fits a phone.

## 7. Process

A glossary entry is a piece of maths. Whoever writes it is not the one who checks it: another reader checks every definition, example and warning for accuracy (`docs/course-lessons.md`, the review process). No term is released unchecked.
