# Plan: International GCSE and the AQA Level 2 Further Maths qualification

Status: plan (owner, 17 Dec 2026). Step 1, the syllabus check, was done on 24 Dec 2026; steps 2 to 4 are not started. The record is `igcse-syllabus.md` (and the AQA and OCR files named under step 1). A second, separate reading of the two International GCSEs is in `igcse-edexcel-mapping.md` and `igcse-cambridge-mapping.md`. It disagrees with the record: it finds more content only partly covered, and estimates about 20 to 22 lessons and about 21 small additions, well above the 3 to 8 guessed under step 2 and "Order and effort" below. The two have not been compared row by row: do that before planning lessons. Nothing here about a specification's content counts as fact until step 1 has checked it at source. Write "to confirm" until then.

## Goal

Students sitting an International GCSE (IGCSE) in maths, or the AQA Level 2 Certificate in Further Mathematics (sat alongside GCSE, usually by strong Year 10 and 11 students), should find every topic they need here. Each topic should be labelled so they know it is on their paper.

## The qualifications (codes to confirm at source)

- **Pearson Edexcel International GCSE Mathematics A** (4MA1): Foundation and Higher tiers.
- **Cambridge IGCSE Mathematics** (0580, graded A* to G, and 0980, graded 9 to 1): Core and Extended.
- **Possibly Pearson Edexcel International GCSE Further Pure Mathematics** (4PM1). This is an owner decision: it is a separate qualification, close to AS Pure in places.
- **AQA Level 2 Certificate in Further Mathematics** (8365).
- **OCR Level 3 Free Standing Mathematics Qualification: Additional Mathematics** (code to confirm). Added 24 Dec 2026 for the check only: no book is planned for it.

## Step 1: syllabus check (verified at source, like `docs/further-statistics-syllabus.md`)

For each qualification:
1. Read the official specification (PDF) and its formula sheet.
2. List every content statement with its code.
3. Map each statement to an existing topic and lesson here: GCSE, A-level Pure (some Further Maths content is AS-level work), or KS3. Record "covered", "partly covered" or "gap".
4. Check what each formula sheet gives, so the pages never claim a formula is given when it is not (the clarity review found that claim made without a source).

Output: `docs/igcse-syllabus.md`, `docs/l2-further-maths-syllabus.md` and `docs/ocr-additional-maths-syllabus.md`. An independent reviewer checks each mapping against the specification.

## Step 2: IGCSE: extend the GCSE book, with no new book

IGCSE content overlaps GCSE heavily, so the GCSE book takes the extra content:
- **Gaps become lessons or topics in the GCSE book,** labelled with the qualification: `[IGCSE Edexcel]`, `[IGCSE Cambridge]`. This follows the standing "Extra" rule: content only one board sets stays in and is labelled.
- **Candidate gaps, all to confirm in step 1:** set notation and Venn diagrams with three sets, some function notation, and, on Edexcel Higher, an introduction to differentiation. Possibly more on Cambridge Extended.
- **A "Boards" page for GCSE,** like the Further Statistics `boards.html`. It is generated from the topic list, so for each qualification it lists the topics to do and those to skip.
- **The diagnostic and the study routes** get an "I'm sitting IGCSE" option.

## Step 3: AQA Level 2 Further Maths: a new short book

The content (to confirm) is algebra and functions, coordinate geometry, calculus, matrices, geometry and trigonometry. That is too far beyond GCSE to fold in, so it becomes a book of its own:
- **Its own id and prefix,** for example `l2fm`. Every file and test is named with that prefix only, so `scripts/test-scope.mjs` files it correctly.
- **Its own topic graph,** with prerequisites pointing into the GCSE book (as Further Pure points into A-level).
- **Shared ideas link to existing pages:** where a topic is the same as an A-level lesson (for example the first steps of differentiation), the "I want to know more" panel points to the A-level page. Each page still teaches its topic at Level 2 standard.
- **About 15 to 20 topics,** to be fixed by step 1.
- **The same standards as every book:**
  - Check-your-knowledge sets after each chunk;
  - Flip it;
  - help ladders;
  - wrong-answer messages;
  - teacher answer keys (kept `noindex`);
  - the maths accuracy gate;
  - the clarity review rules from the start: no answer printed nearby, no question repeating a worked example, prerequisites only.

## Step 4: links and listing (last, as with every new book)

- **The Courses page and the GCSE hub** link to the new book once each.
- **Sitemap:** the new book's pages are added by hand.
- **Teachers page:** links to its teacher page.
- **Nothing links to it until its topics are written.**

## Order and effort

1. **Syllabus check for all three.** Small. Fable or Opus reads the specs; a second agent checks the mapping.
2. **IGCSE gaps in the GCSE book.** Likely 3 to 8 lessons or topics, plus the Boards page.
3. **The Level 2 Further Maths book.** A skeleton hub first, then topics in batches. Sonnet builds the formulaic topics, Opus the harder ones (calculus, matrices), and Fable reviews each batch.

## Owner decisions

1. Whether to include **Edexcel International GCSE Further Pure** (4PM1) as well.
2. **Public names:**
   - the new book's title, for example "Further Maths for GCSE students (AQA Level 2)";
   - whether to say "IGCSE" on the site (a Cambridge trade mark, used descriptively) or "International GCSE".
3. Whether IGCSE content goes in the GCSE book (recommended) or a separate IGCSE book.
