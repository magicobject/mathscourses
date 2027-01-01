# The graph sketcher (`/graph-sketcher/`)

A free app for sketching graphs, from GCSE to Further Maths. It is made and tested in its own public repo, called `graph-sketcher`. This repo keeps one finished release of it and never builds it (owner's go-ahead to put it live, 1 January 2027).

**What a student sees.** The Courses page has a "Graph sketcher" card. It opens the app in a new tab each time, so the course stays where it was and a graph already drawn is never replaced. The app's Menu and Help link back to the Courses page, in a new tab.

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

## Still to come
Links from equations in the lessons that open the app with that graph drawn.
