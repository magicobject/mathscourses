# The graph sketcher (`/graph-sketcher/`)

A free app for sketching graphs, from GCSE to Further Maths. It is made and tested in its own public repo, called `graph-sketcher`. This repo keeps one finished release of it and never builds it (owner's go-ahead to put it live, 1 January 2027).

**What a student sees.** The Courses page has a "Graph sketcher" card. It opens the app in a new tab each time, so the course stays where it was and a graph already drawn is never replaced. The home pages of the GCSE and A-level Pure courses have a "Graph sketcher (new tab)" button beside their glossary button (owner's request, 1 January 2027). The GCSE one opens the app at GCSE level. The app's Menu and Help link back to the Courses page, in a new tab.

**What it sends or keeps.** Nothing. It has no accounts, no cookies and no storage, and it asks no other site for anything. The graph is held in the page's address after the `#`, which a browser does not send to the site. The browser's own history may remember that address, so the card on the Courses page and the privacy page both say so.

## How it gets on the site
1. `vendor/graph-sketcher/` holds the release's files, and `version.json` with the release's number and a checksum of each file.
2. The build (`scripts/graph-sketcher-lib.mjs`, called last by `scripts/build.mjs`) checks every checksum and copies the folder to `public/graph-sketcher/`, which is not in git. A file that was changed, added or left out stops the build.
3. The app's script, styles and fonts have a code in their names that changes when they do, so browsers keep them for a year (`src/site/headers.template`). The page itself is checked for a newer copy each time.

Never edit a file in `vendor/graph-sketcher/`. Change the app in its own repo, and take in a new release.

## Taking in a new release
1. In the app's repo, make a release with the built app attached and its SHA-256.
2. Download it, check the SHA-256 and unpack it into an empty folder. Then build the same tag again from the app's repo and compare the two folders: the checksums here catch accidents, not a release that someone has changed on purpose.
3. Here, on a new branch: `node scripts/update-graph-sketcher.mjs <that folder> v1.2.3`.
4. Run `npm run build`, `npx playwright test test/graph-sketcher.spec.ts` and `npx playwright test --grep @smoke`, then open a pull request. If the app has begun to send or store anything, it needs a security review first.

## Going back
Undo the pull request that took in the release. To take the app off the site, undo the one that added it.

## Links from the lessons
A lesson can open the app with its graph already drawn, and with sliders where a number is worth changing (owner's request, 1 January 2027).

**What a student sees.** Under a picture, or under the line that introduces a graph: "Try it: move the parabola y = x² up and down (graph sketcher, new tab)". The words say what to do, make sense read on their own and differ for every link on a page, because a screen reader may list the links without what is around them.

**How to write one.** On a line of its own in the page's source:

`{graph:y=x^2; y=x^2+a; a=3 | move the parabola y = x² up and down}`

- Before the bar: one to six curves, typed as in the app, with `;` between them. Then the slider letters that are used, with the value each starts at. Then, only if needed, `range=letter,from,to` or `range=letter,from,to,step`, `deg` or `rad`, and `window=left,right,bottom,top`.
- A slider runs from -5 to 5 unless it has a `range`. Give one where a value in that stretch makes no sense: `range=k,0.5,5` for the base of y = k^x, or `range=n,1,8,1` for whole numbers only. The starting value must be in the range and on a step, and there may be 1 to 1000 steps.
- After the bar: what to do, in plain words only. No `{m:...}`, no tags, and no superscript letters: say "the base k" instead of writing a letter as a power. The only entities are `&sup2;`, `&minus;` and `&theta;`, for the pages that are kept in plain ASCII.
- Slider values and window numbers are ordinary decimals, and within what the app accepts (a slider from -1000000 to 1000000).
- A polar curve (`r=...`) is drawn only where r is not negative, as the lessons draw it. The build adds that to the address.
- The last curve is the one selected when the app opens, so put the one to change last. `f(x)=...` followed by `y=f(x+a)` works, and draws both. A range is typed with `for`, as in `r=a theta for 0<=theta<=4pi`.
- The level (GCSE, A-level or Further) comes from the course. Most mistakes in the line stop the build; a curve the app cannot draw is caught by the tests.

**Where a link may go**
- After the teaching it belongs to, beside a picture or a worked example.
- Never inside a question, a warm-up, a hint or a faded example, and never where it would show an answer before it has been asked for: if the sliders can reach the answer of a "Now you finish it", the link goes below it. A worked solution may have one. Never on a lesson plan or its slides.
- GCSE, A-level, Further and Beyond only. KS1, KS2 and KS3 have none.
- At most one to an idea. A link to a graph that is no more use than the picture above it is left out: the point is to change something.

**How they are checked.** The build makes the address and refuses a line it cannot read, but it does not check the maths of a curve or where on the page the link is: the tests do. `test/graph-sketcher.spec.ts` opens every lesson link in the app and fails if a curve has nothing in view or a slider is missing, and checks that each link's name on the page is the words in the source. Another test opens each link on a phone-sized screen and checks that its first slider is whole and in view. It is a smoke test, so it runs whenever any lesson changes.

**So far:** one lesson at each level, to see how they are used. GCSE "Functions and graphs", A-level "Transformations of graphs", Further "Polar coordinates".
