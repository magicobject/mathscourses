# Keeping work in step across devices, and a view for parents

Plan written 24 Dec 2026 (owner's request: log in to keep track of work, keep desktop and mobile in step, perhaps let parents review progress; many users are children, sometimes guided by adults). **Nothing is built.** It needs the owner's decisions below, then a data protection impact assessment (DPIA) and `security-architect` and `security-engineer` reviews before any code that sends data.

## Verdict

Feasible. The recommendation is a **sync code, not an account**: no name, email address, password or date of birth, and progress encrypted on the device so that the server cannot read it. It meets both uses (two devices, a parent's view) with far less risk than a normal log in.

## What exists now

- Progress is in `localStorage`, one store for each course (`mc-<book>-v1`: questions done, ticks, practice days, review queue, "Find my gaps" results, self-given marks, how each question was left), plus a few separate stores (assessments, Beyond A-level papers, KS2 stickers, KS1 stage).
- The privacy and parents pages say there are no accounts and that progress is never sent. `CLAUDE.md` ("Children's data") says the same. Each would have to change, by owner decision.
- The site already runs a Cloudflare Worker with rate limits, so there is somewhere to put a small storage service.
- Browsers can clear this storage (Safari may do so after 7 days of browser use without a visit to the site), so a copy elsewhere is useful even on one device.

## Options

| Option | What the site holds | Two devices | Parent view | Main cost |
|---|---|---|---|---|
| A. Save and restore a file | Nothing | By hand | By opening the file | Fiddly for children; easy to forget |
| **B. Sync code (recommended)** | Scrambled progress under a random number | Automatic | Yes, a read-only link | A lost code cannot be recovered |
| C. Accounts (email, password or emailed link) | Email addresses, child profiles, readable progress | Automatic | Yes | Parental consent, checking who is a parent, password resets, access and deletion requests, breach duties, support |

## How the sync code would work

1. **Turn on.** On one device, "Keep my work on another device". A short note for a grown-up comes first. The device makes a long random secret (at least 128 bits).
2. **Link the second device.** Scan a QR code with the camera, or type the code (as words, or in short groups). The secret sits after the `#` in the link, which browsers do not send to the server. The QR code is drawn by our own code: no third-party requests.
3. **Sync.** The device encrypts its progress (Web Crypto) and saves it to the Worker under an id derived from the secret. Opening a page fetches and merges; changes are saved a little later. Offline work carries on and syncs afterwards.
4. **Parent view.** The child's device makes a separate read-only link. It opens a summary page: days practised, topics started and finished, what to try next. It cannot change anything. The child's device shows that the link exists and can cancel it. No scores against other children, no time-spent or live tracking.
5. **Stop.** "Stop syncing" and "Delete the online copy" are one press each. "Remove my work from this device" covers shared school computers. Copies not used for 12 months are deleted.

A code that is lost cannot be reissued, because we do not know whose it is. The work stays on any device still linked. Say this plainly when the code is made, and offer to print it.

## Data protection

- Encrypted progress is still likely to be personal data (it belongs to one person, and the Worker sees an IP address). Treat it as personal data under UK GDPR.
- The users include under-13s, so the ICO's Children's code applies: off by default, collect the minimum, no profiling or nudges to stay, plain wording for a child, and tell the child when a parent can see their work.
- **To confirm before building** (with the DPIA, and advice if the owner wants it): the lawful basis; whether a parent must authorise turning sync on for an under-13 (the site cannot check age or parenthood); where Cloudflare stores the data.
- Left out of the first version: anything typed freely ("Explain the idea" notes), page ratings, names and avatars. Reading settings stay on each device.
- Anyone who has the code can read and change that progress. The page says so.

## Security points for the review

Unguessable ids; a separate write proof, so a parent's link cannot write; rate limits; a size cap for each record and a daily cap overall; nothing logged but outcome and status; a kill switch and a code gate, as for the contact form; strict checks on anything read back (it must go through the same validation as `localStorage`); the CSP stays `'self'`; a stolen code is dealt with by making a new one and deleting the old copy.

## Stages

Each stage is its own PR or set of PRs, and is useful by itself.

| Stage | Work | Gate before it starts |
|---|---|---|
| 0 | The decisions below; draft the DPIA; `security-architect` on this design | Owner |
| 1 | One module that reads, checks, merges and writes every progress store. **Save and restore a file** (option A). Nothing is sent. Start with GCSE, then the other books | None beyond the usual |
| 2 | The sync service in the Worker and linking by code, GCSE first, behind a switch that is off | DPIA signed; `security-architect` PASS; privacy wording agreed |
| 3 | Try it with adults on real phones and desktops; then turn it on | `security-engineer` PASS |
| 4 | Read-only parent summary | Stage 3 in use without trouble; DPIA updated |
| 5 | Other courses | Same |
| Later | Real accounts or teacher classes, only if people ask for what a code cannot do | A new plan |

The hard part is **merging**, not storing. Two devices used offline must not lose work, and "Start this page again" and "Clear my ticks" must not be undone by the other device. Entries will need dates and a record of what was cleared; old stores without them must still load. Unit tests for merging come first, in stage 1.

Testing: every change to shared book code runs the whole suite. New tests cover merging, two browsers syncing, the parent link being unable to write, deletion, and that **nothing is sent while sync is off**.

## Decisions for the owner

1. Sync code (recommended), or full accounts?
2. Is the site willing to store data about children at all, with the DPIA and upkeep that brings? If not, stop after stage 1.
3. Is the parent view wanted in the first release, or after sync has settled (recommended)?
4. How long an unused online copy is kept (suggested: 12 months).
5. Is it free for everyone, within a daily cap?
