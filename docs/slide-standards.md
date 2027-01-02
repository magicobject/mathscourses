# Slide standards (the .pptx lesson slides)

What every PowerPoint deck from Maths Courses looks like, and why. It covers the generated lesson slides
(`/courses/gcse/lessons/<topic>-<n>.pptx` and the KS3 ones, below) and any deck made by hand.

The slides are read from the back of a classroom, projected, often with no internet connection. Everything below follows
from that.

## Start here
- **Making a deck by hand:** open `docs/templates/mathscourses-lesson.potx`. It opens as a new, untitled presentation with
  the three layouts below.
- **The lesson slides:** never edit the files. `npm run build` makes them from the lesson plans and topic pages:
  `scripts/lesson-deck.mjs` (what goes on each slide), `scripts/pptx-lib.mjs` (the look), `scripts/deck-figures.mjs`
  (the diagrams).
- **Changing the look:** change `scripts/pptx-lib.mjs`, then run `node scripts/slide-template.mjs` to remake the
  template, and change this page. A unit test fails if the template was not remade.

## Page and colours
16:9 (13.33 by 7.5 inches). The colours are the website's (`public/css/style.css`).

| Use | Colour | Contrast |
|---|---|---|
| Slide background (paper) | `#F8F5EE` | |
| Text (navy) | `#0F2440` | 14.3:1 on paper |
| Title band and title slide (navy), title in white | `#0F2440` | 15.6:1 |
| Title slide course line (light gold) on navy | `#E4C886` | 9.6:1 |
| Rules, bullets and the mark (gold) | `#C19A49` | decoration only: **never gold text on paper** |
| Footer and captions (soft ink) on paper or white | `#4A5568` | 6.9:1 or better |
| Diagram card | white, edge `#DFD8C4` | |

## Fonts
- Titles: **Georgia**, bold (the website's own fallback for its heading font).
- Everything else: **Calibri**.

Both come with PowerPoint, so no font is embedded and nothing changes on a school computer.

## Layouts
1. **Title slide:** navy all over, the mark and "Maths Courses", the lesson title, a gold rule, then the course line and
   the topic page's address.
2. **Title and content:** navy band with the title, a gold rule under it, the mark top right, and the footer
   "Maths Courses · mathscourses.uk".
3. **Title, text and large diagram:** the same, with text on the left and the diagram on the right.

## Text
- Aim for 24 to 36 points. **Never below 20 points.** The exceptions are the footer (12) and the "Not drawn to
  scale" caption (14), which nobody has to read from the back.
- If it will not fit at 20, carry on to a second slide with "(continued)" after the title. Never shrink it to fit.
- One idea to a slide. One question to a slide, unless the questions are one line each with no diagram.
- Slide titles are short and say what the class is doing.
- Shrink-to-fit is off, in the template too: PowerPoint cuts the text further than it needs. In a deck made by hand,
  check that the text fits.

## Diagrams
- **Nothing cut off.** Every label and line of the page's drawing is on the slide.
- **As large as the slide allows.** The diagram is the point of the slide.
- Crop the margins of the drawing away, so no slide space goes on empty paper.
- Put it on a white card, beside the text, or under it when the drawing is wide: whichever makes it bigger.
- Its labels grow with it. Aim for labels of 16 points or more on the slide. Some dense graphs (histograms,
  cumulative frequency) have axis labels of 10 to 14 points, because the drawing on the page has small ones; fix those
  in the drawing, not the slide.
- "Not drawn to scale" is a caption under the drawing, not part of it.
- Every picture has alt text (the drawing's `<title>`), and the title must not give the answer away.
- Never stretch a picture out of shape, and never put anything on top of it.

## Tables
Real PowerPoint tables, never pictures. The full width of the text, 24 points where they fit and at least 16. First row
and first column bold and shaded.

## What goes where
- **On the slide:** what the class should see. No answers, no hook (it is written to the teacher), no instructions for
  typing into the website.
- **In the speaker notes:** answers, working, the reply to each wrong answer, timings.
- **No internet needed to teach the lesson.** Nothing on a slide may depend on a link working. **Every question of the
  lesson is on the slides**, with its facts, table and diagram, and its answer in the notes. Up to four of each set are
  for everyone ("Check: ..."), one to a slide; the rest are independent practice ("Practice: ..."), numbered as on the
  topic page, up to four short ones to a slide.
  Facts shared by the parts of an exam question are on each part's slide, and a question that says "the last
  question" carries that question, with its diagram, too.
- One slide near the end, **"Where to review this lesson"**, gives the question numbers and the topic page's address to
  use afterwards, and any sets to come back to.
- The last slide, **"Read ahead"**, is for a student who wants a head start: the next lesson's aims, with links to its
  sections of the topic page. After the topic's last teaching lesson it links the topics it leads to instead. Links go
  into the GCSE course only.
- Sentences that say how to type an answer into the page are left off; "Type the value of x" reads "Write the value of x".

## KS3 lessons
The KS3 slides (`/courses/ks3/lessons/<unit>-<n>.pptx`, `scripts/ks3-lesson-deck.mjs`) follow everything above, with these
additions. The GCSE slides do not use them.
- **The opening question is on a slide** ("Make your call"), with its choices on cards marked A, B, C. It is written to the
  class. Its answer is in the notes until the plenary slide "Settle it", which shows the question again above its answer: it was asked 50 minutes before.
- **Cards:** two to four side by side, white, with a coloured strip and a white heading. Text on them is 20 points or more;
  the build stops if it will not fit. Strip colours: navy `#1C3A5E` (11.5:1 with white), green `#1E7A46` (5.4:1), purple
  `#6B3FA0` (7.4:1). The heading names the route, so the colour is never the only sign.
- **Answers on a slide, once:** "Mark it, then move on" follows "Choose your start", so students mark their own work and go
  on without waiting. Every other answer stays in the notes.
- **Bigger text:** a short question alone on a slide is centred, at 40 to 72 points. Other slides go up to 44.
- **The part of the lesson and its minutes** are at the foot, on the right (12 points, for the teacher).
- A short calculation is kept on one line.
- "Read ahead" may also link to a Big Ideas page and to the GCSE course, always on this site.

## Checking a change
1. `npm run build`, then `node --test test-unit/lesson-slides.test.mjs test-unit/ks3-lessons.test.mjs`.
2. Open some decks in PowerPoint and page through them: one with diagrams (`circle-theorems-3`), one with tables
   (`averages-2`), one with a wide graph. Look at them at thumbnail size: if a label cannot be read, it is too small.
3. No text may run out of its box or off the slide.
