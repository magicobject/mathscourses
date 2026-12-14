# Spec: "Tell us about this page" feedback form

Status: draft for the owner (written 3 Dec 2026 by the business analyst; revised 3 Dec 2026 to fold in the security-architect's design review, which was BLOCK on the first draft and expects PASS with these changes). Nothing here is built. Request: the owner, 3 Dec 2026.

**Addition, 13 Dec 2026: lesson starters.** In this spec "course page" includes each lesson starter page (`/starters/<n>.html`, not the index), course label "Lesson starters". Nothing else changes.

**Review record.** The security-architect gave a PASS on this design (round 2, 3 Dec 2026), subject to four required amendments, A1 to A4 (fail closed, no error text in logs, ticket timing, a kill switch that survives deploys). They are written in below (AC30, AC40, AC43, AC48 and AC60), along with recommendations R7 to R14 (AC38, AC46, AC47, AC55 to AC59). The security-engineer verifies A1 to A4 at release.

**Addition, 3 Dec 2026: quick rating (section 3.6, AC61 to AC90, Q19 to Q27).** The owner's new idea: three faces on every course page (Happy, Not sure, Unhappy) that count anonymously and sit above the fuller form. It adds a public write endpoint, a second counter store and a scheduled email. The DPIA draft is in `docs/dpia-page-feedback.md`.

**Review record, quick rating.** The security-architect PASSED the quick rating in round 3 (3 Dec 2026), subject to amendments A5 to A10, which are now written in (AC63, AC50, AC79 to AC83, AC89 and the numbers in 3.6). The same round fixed three contradictions (AC72 against AC71, the kill switches, AC67) and adopted recommendations R15 to R22. AC78's precondition is met. One change to the owner's own idea needs his confirmation: the recommended answer to Q25 is that a click does **not** open the form automatically (R16). The security-engineer adds the rating route to the release list (abuse cases R-K to R-O, section 5).

**The owner's decisions, 3 Dec 2026.** These settle Q19, Q22, Q25, R1 and R2, and set the notes limit (Q18). Where they differ from text further down, these win.
- **Q25 / R16: no automatic opening.** A rating click never opens the form; a "Tell us more" button does (AC85 as written).
- **Q19: daily digest.** The single cron schedule runs once a day.
- **Q22: rating counts kept for 1 month.** The daily purge deletes count rows older than 31 days.
- **Q18: notes limited to one every 10 seconds per address.** The per-address burst limit for notes is the rate-limit binding at 1 per 10 seconds per HMAC key (replacing 20 a minute). The worldwide cap (60 an hour, 200 a day) and the rating numbers in Q23 (60 per 60 seconds, 2,000 a day) stay as starting defaults. Known effect: pupils sharing one school address can send only one note per 10 seconds between them; the others see "please wait a moment and try again", and their text stays in the box.
- **R1: recipient is a `FEEDBACK_TO` secret (option b).** It holds the owner's personal address, set by the owner in Cloudflare. The address is not in git, built pages, tests or responses (AC18). Cloudflare sends only to a verified destination address, so the owner verifies it in Cloudflare first.
- **R2: sender is `feedback@mathscourses.uk`.** The owner chose the main domain rather than a subdomain, so this replaces AC57's subdomain wording. Onboarding `mathscourses.uk` for sending adds mail DNS records (SPF and DKIM, possibly DMARC). Before and after the DNS change, the owner sends a test mail to `[owner address, set as a secret]` and confirms it still arrives. DNS stays the owner's (guardrails).

This is the first file in `docs/specs/`, so there is no earlier numbering or format to match. Sections follow the standard spec order. Acceptance criteria AC1 to AC29 keep their numbers (some reworded); the review's additions are AC30 onwards (AC55 onwards for the second round).

> The owner's request: "A feedback form on every page of each course. It emails the form data to the owner. It goes via the server, not the user's email. The form auto-fills with the name of the page and suggested prompts, e.g. what you like, any problems with the page, how to improve."

Ethics check (`charter/ethics.md`): a free maths-teaching site gathering improvement comments harms no one and is not an excluded sector. The only risk is children's data, handled in section 5. No doubt to flag.

**Changes from the security-architect's review (blockers B1 to B6 and the recommendations).** B1 worldwide cap (AC30, AC31, AC32). B2 page details come from the build, not the browser (AC33 to AC35). B3 no no-JavaScript fallback, and the Worker sets its own headers (AC9, AC36, AC37). B4 same-origin requests only (AC38, AC39). B5 logging (AC40). B6 a data protection impact assessment (DPIA) by the owner before release (AC41). Everything else is recorded in 3.3, section 5 and AC42 to AC54.

---

## 1. Why

**The problem.** The owner has no easy way to hear what students, parents and teachers think of a particular page. A wrong answer key, a confusing explanation, a broken figure or a page that is simply liked all go unsaid, because the only route is to find the owner's own email address and write from scratch. Most people won't.

**Who has it.** The owner (author and maintainer of every course page) and, indirectly, every learner who meets an error nobody told him about.

**What changes when it is solved.** On any course page, someone can open a small box, type a few words under friendly prompts, press Send, and the note arrives in our inbox already labelled with the page it is about. The person does not need an email account, an app or the owner's address. The owner learns which pages work and which don't, and can fix them.

**Why "via the server".** Sending from the visitor's own email program would need their address (and would expose the owner's address in the page). The form sends to the site's own server, which passes the note on. The visitor stays anonymous.

---

## 2. Users and their jobs

| Who | What they are trying to do | What they see | What they cannot see or do |
|---|---|---|---|
| **Student, including under 13** | Say what they like, or report that something is wrong or confusing, in a few seconds. | A collapsed "Tell us about this page" section at the foot of each course page (only when JavaScript is running). When open: the page title (read-only), three prompt boxes, an optional "I am a..." picker, a Send button, a note not to type their name, school or contact details. | Anyone else's feedback. Any reply (there is no reply: see section 6). The owner's email address. |
| **Parent** | Same, from an adult point of view (for example "my child found question 4 unclear"). | Same form. | Same. |
| **Teacher** | Report errors in answers or keys, suggest improvements. | Same form. | Same. |
| **The owner (recipient)** | Receive each note labelled with course, page and role, and act on it. | An email in his inbox. | Who sent it: the form collects no identity. He cannot reply to the sender. |
| **The owner as site owner** | Turn the form off in a hurry, change the limits, or change the destination without editing pages. | Worker configuration in his Cloudflare account. | n/a |

Nobody logs in. The site has no accounts and the form must not add any.

---

## 3. Behaviour

### 3.1 Where it appears
- On every page of the four courses: GCSE, A-level, KS3 and KS2 (topic pages, practice and mixed pages, hubs, glossaries, parents/teachers pages). Whether it also appears on teacher answer-key pages is an open question (Q6). It does not appear on the main marketing pages (Home, Contact and so on), which already have a contact route (Q7 asks if the owner wants it there too).
- It is added once, in the shared page template or builder (`templates/`, `scripts/page-shell.mjs` and the per-course build scripts), not hand-copied into page sources. A new page gets it automatically.
- Placed after the main content and before the footer. Collapsed by default, as a native disclosure ("details" element) headed "Tell us about this page", so it never pushes content down or distracts a child mid-question.
- **It is hidden until its script starts**, in the same way the book search is. With JavaScript off, nothing is shown (decision on Q8: the no-JavaScript fallback is dropped). The script removes `hidden` only after the submit handler is attached, and the Send control is a `type="button"` (or sits in a non-form container), so the browser can never do a native form submit that puts the note in the address bar.

### 3.2 What the open form contains
1. A short, plain sentence: "We read every note. Please don't type your name, school, or any way to contact you. We can't reply."
2. **About this page** (read-only text): the page title, so the sender can see what the note is about. The page's path (for example `/courses/gcse/...`) is set when the page is built. **The browser sends only the path.** The title shown is for the sender's benefit; the Worker ignores any title and looks the title up itself (3.3).
3. Three text boxes with suggested prompts as visible labels:
   - "What do you like about this page?"
   - "Is anything wrong, confusing or broken?"
   - "How could we make it better?"
   Each is optional, but at least one must have text. Each is limited to 1,000 characters (counted as code points: one emoji counts as one), shown as the person types. The form and the server use the same figure.
4. **"I am a..."** choice: Student / Parent / Teacher / Rather not say (default "Rather not say"). Optional.
5. A **Send** button.
6. A hidden spam trap field that people never see (3.3 and section 5).

The suggested prompts are the field labels, not pre-typed text the person has to delete. (the owner said "auto-fills ... suggested prompts". Reading it as visible prompts plus a prefilled page name. Q5 asks him to confirm.)

### 3.3 Sending
- **Getting a ticket.** On the person's first keystroke in any box, the script fetches a signed ticket from `GET /api/feedback/ticket` (signed with a secret, `TICKET_KEY`). The ticket records when it was issued and is not tied to the person. A note is only accepted if the ticket is at least 3 seconds old and at most 2 hours old. **The script never posts until its ticket is at least 3.5 seconds old by its own clock** (the extra half second covers clock differences), showing "Sending..." while it waits. This applies on the first send and on the retry after a 409. If the ticket is too old the Worker answers 409; the script fetches a fresh ticket, waits until that one is 3.5 seconds old (still showing "Sending..."), and resends once, so the person never notices beyond a short wait. A ticket the Worker sees as under 3 seconds old therefore only comes from something that is not our script, and is treated as a bot: see "Silent drops".
- **Rotating the ticket key.** The Worker accepts tickets signed with the current `TICKET_KEY` and, for 2 hours after a rotation, the previous key too (held as a second secret), so nobody mid-note loses it.
- **Posting.** The script sends `POST /api/feedback` on the site's own address, as `application/json`, with the ticket, the page path, the role, the three answers and the empty spam-trap field. Nothing else. The browser does not send a page title or a full address.
- **What the Worker checks, in order.** Kill switch on? Same-origin request? Method and content type right? Body no bigger than 16 KB (counted on the bytes actually read, as a stream, so a body sent in chunks with no length header is stopped at the limit) and strict JSON with no unknown fields? Ticket valid? Honeypot empty? Path in the build's page list? Per-address burst limit? Worldwide cap? Only then does it send the email.
- **Fail closed.** If the kill-switch setting is missing, or the quota, the rate limiter or the page list errors or is unavailable, the Worker sends nothing and answers 503 "didn't send". It never lets a note through because a check could not run.
- **Page list from the build.** The build writes a list of every course page path with its title, and bundles it into the Worker's own code. It is not a public asset, so it has no web address. The Worker rejects any path not in that list with 400, and takes the title from the list. This stops a forged page name or link reaching the owner.
- **Worldwide cap.** One Durable Object, `FeedbackQuota`, holds a strict global counter for the whole site: at most 60 notes an hour and 200 a UTC day (numbers for owner to confirm: Q18). It stores only `{utcDay, dayCount, hourStart, hourCount, capAlertSent}`. Over the cap the Worker answers 503 and sends one "cap reached" alert email per day (using `capAlertSent`), so the owner knows without being flooded.
- **Per-address burst limit.** The Workers rate-limit binding, 20 a minute per key. The key is an HMAC of the UTC date plus the sender's IP address, made with a secret `IP_HASH_KEY`. The raw IP address is never stored or logged. Note: this binding only allows a 10- or 60-second period and counts per Cloudflare location, so it cannot give a per-hour limit; that is why the worldwide cap above exists.
- **Silent drops.** A filled honeypot or a bad ticket (wrong signature, or too fresh for the Worker's clock) gets 202 and sends nothing, so bots learn nothing.
- **Honeypot.** A neutral field name (not "website" or "email"), autocomplete off, tabindex -1, hidden with CSS.
- **Text cleaning.** Each box is normalised to Unicode NFC; control characters and bidirectional-text characters are removed; at most 1,000 code points per box; request body at most 16 KB; JSON is parsed strictly and unknown fields are rejected.
- **The email.** Plain text only: no HTML, no `replyTo`, no `cc`, no `bcc`, no custom headers. If the `send_email` binding needs a hand-built message, its headers are made only from constants, the UTF-8 body is base64-encoded, and the subject is encoded as RFC 2047. `from` and `to` are fixed in Worker configuration and nothing the sender typed can change them. The subject is fixed text plus the build's page title (for example "Feedback: [title from the page list]"); **nothing the sender typed goes in the subject**. The body contains: course, page title (from the list), a link made of `https://mathscourses.uk` plus the checked path, role, the three answers, and the time received. Links the sender typed are defanged (`hxxps`, `[.]`) so they cannot be clicked by accident, under the warning line "Typed by an anonymous visitor. Links are not checked." There is nothing else about the sender: no IP address, no browser details, no cookies.
- **Kill switches.** `FEEDBACK_ENABLED` is a Worker secret, not a `vars` entry in `wrangler.json` (a `vars` value would be reset by every deploy and could switch the form back on). It pauses **all four routes**: `/api/feedback`, the ticket route, `/api/rating` and the rating digest. When it is not "true", each answers with a polite "paused" reply and sends or counts nothing. If the secret is missing, all four fail closed and behave as paused. A second secret, `RATING_ENABLED` (R19), pauses ratings and the digest only, leaving the form working; if it is missing, ratings and the digest are paused. Ratings and the digest run only when **both** secrets are "true". The owner can flip either in Cloudflare without a deploy.
- **Previews.** Preview versions of the Worker run with the production bindings and secrets. So the bindings are added only in the PR that adds every control above, and the `previews` configuration turns the form **and `/api/rating`** off, or points the form at a test address, on previews (AC56, AC88).
- **Operations notes.** The `/help` page and the README operations notes document how to rotate `TICKET_KEY` and `IP_HASH_KEY` and how to use the kill switch.
- **The Worker's replies (JSON only).** Every response, success or error, is JSON and carries the Worker's own headers (the site's `_headers` file does not apply to responses a Worker generates, so the Worker must set them itself):
  - `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; base-uri 'none'`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: no-referrer`
  - `Strict-Transport-Security` (HSTS)
  - `Cache-Control: no-store`
  - `Content-Type: application/json`
  No response echoes any value from the request.
- **Same-origin only.** `POST` with `application/json` only. `OPTIONS` gets 405 with no CORS headers. The `Origin` must equal `"https://"` plus the request's host exactly (so `http://` plus the host is refused); a missing `Origin` gets 403. If `Sec-Fetch-Site` is present, it must be `same-origin`.
- **With JavaScript running:** the form sends in the background, the button shows "Sending...", then the form is replaced by "Thank you. Your note has been sent." Focus moves to that message, which is announced to screen readers.
- **Without JavaScript:** the form is not shown. There is no plain form post and no thank-you page.

### 3.4 Errors, empty states and edge cases
| Situation | What happens |
|---|---|
| All three boxes empty | Not sent. A message beside the boxes: "Please write something in at least one box." Focus goes to the first box. |
| Text over the limit | Counter turns to a warning at the limit; the server also refuses it (400). |
| Server unreachable or error | "Sorry, that didn't send. Your words are still here, please try again in a minute." Text is kept in the boxes. |
| Too many sends from one place (burst limit, 429) | "You have sent a few notes already. Please try again later." Text kept. |
| Worldwide cap reached (503) | "Notes are not available yet. Please try again later." Text kept. The owner gets one alert email that day. |
| Form switched off by the owner (kill switch) | The same "paused" message. Nothing is sent. |
| Ticket too old (409) | The script quietly fetches a new ticket, waits until it is 3.5 seconds old ("Sending..." stays showing), and resends once. If that fails too, the "didn't send" message shows. |
| Ticket not yet 3.5 seconds old when the person presses Send | The button shows "Sending..." and the script waits, then posts. |
| Quota, rate limiter or page list unavailable, or kill-switch setting missing | Nothing is sent. The Worker answers 503 and the person sees "Sorry, that didn't send...". |
| Email provider failure on the server side | The visitor sees the "didn't send" message. Nothing is queued or stored. The Worker's one log line records the outcome and an error code, never the note. |
| Honeypot filled, or bad or too-fresh ticket | The Worker answers 202 as if it worked and sends nothing. |
| Page path not in the build's list | 400. Nothing sent. |
| Request from another website, or without an Origin | 403. Nothing sent. |
| Offline | Same as server unreachable. |
| Page has unusual characters in its title | Treated as plain text everywhere (never as markup). The title comes from the build's list. |
| Two quick double-clicks on Send | The button disables while sending; one note only. |
| Someone types a name, phone number or email address anyway | See Q4: the spec proposes a visible warning only, no automatic detection. The owner's handling rule (Q11 and the DPIA, AC41) says to delete at once any note containing a child's identifying details. |
| Someone types a link | Defanged in the email under the "not checked" warning line. |
| Unknown address under `/api/` | A JSON 404 from the Worker. |
| Any address not under `/api/` | Passed straight to the static site, so the normal pages and the 404 page behave exactly as today. |

### 3.5 Privacy page wording
There is no site-wide privacy page in `src/pages`. The KS2 and KS3 parents pages each have a section headed "Privacy: what is kept, and where"; the GCSE and A-level equivalents and `book-authoring.md` ("Privacy and accessibility rules") hold the other statements. All of these say, in effect, that nothing is sent anywhere. That becomes untrue for these pages once the form exists, so they must be updated in the same change (AC22). Proposed plain-English wording, for the owner to approve:

> "Every course page has a box called 'Tell us about this page', and three faces you can click to say Happy, Not sure or Unhappy. If you use the box, the words you type, the name and address of the page, and whether you said you are a student, parent or teacher are sent to us by email. If you click a face, only the page and your choice are counted, with no name or address of yours. We don't ask for your name or email and we don't keep your note on this website: it is emailed to the person who writes this site, and a mailbox provider stores it. The box is designed not to collect personal data, but a note might still contain some, and if it does we delete it as soon as it is read. Cloudflare hosts the site and can see internet addresses. Your device's internet address is used for a moment to stop spam and is not kept. Please don't type your name, school or contact details. If a note does contain someone's personal details, we delete it straight away. We keep notes for [retention period, suggested 90 days: Q11]. If you don't use the box or the faces, nothing is sent. Your device remembers which faces you have clicked, so you can only click once on each page; that stays on your own device. Your answers and progress in the books also stay on your own device." (The sentence about the device remembering applies only if Q21 is answered "store it".)

Final wording needs the owner's approval (outward-facing words are drafts), and must match the DPIA (`docs/dpia-page-feedback.md`, which also has a short child-friendly version).

**Built (4 Dec 2026):** the one site-wide privacy page now exists, `/privacy.html` ("What we keep"), linked from the form and the footer of every page. The KS2, KS3 and GCSE parents pages and the A-level how-to-use page carry the same wording in short and link to it; none says "nowhere else" any more. The controller wording and contact route on that page are placeholders until the owner decides, and the build fails if `SITE_IS_LIVE` is true while either remains. The form itself has three short lines (what not to write; where the note goes and "What we keep"; who to tell if worried, with Childline named in plain text) and a personal-details screen (`worker/personal-details.mjs`) that refuses a note that looks as if it holds personal details, on the page and again in the Worker (422, nothing sent, nothing logged but a fixed error code).

### 3.6 Quick rating (security-architect PASS, round 3, 3 Dec 2026, subject to A5 to A10, now written in)

**What it is.** Above the "Tell us about this page" disclosure, a row of three buttons: Happy, Not sure, Unhappy. One click counts the rating anonymously and offers a "Tell us more" button for the fuller form. It collects no personal data.

**Starting numbers (A10, Q23).** Defaults that the owner may change but that must never be left unset (AC89): a 1 KB body limit, read as a stream; `RATING_RATE_LIMITER` at 60 per 60 seconds per HMAC key; a daily cap of 2,000 counted ratings per UTC day; one rating-cap alert per UTC day.

**Look and feel.**
- Three real `button` elements in a labelled group ("How do you feel about this page?"). Each has a **visible text label** (Happy, Not sure, Unhappy) and a small inline SVG face marked `aria-hidden`. Not emoji alone, and colour is never the only difference between them.
- **The faces always show** (whether or not ratings are paused). Pressed state is shown with `aria-pressed="true"` and a visible style (not colour alone). After a click a polite live-region message says "Thanks, your rating was counted." (or "You have already rated this page." if the browser remembers one).
- Works at 320px wide (all three fit, or wrap, with no sideways scrolling), in light and dark mode, with every colour pairing computed against WCAG AA and recorded with the colour tokens. Touch targets are sized with the `ux-designer`.
- Hidden until its script has attached its handlers, like the form (3.1). Added once in the shared template. No third-party icons, fonts or requests.

**What a click does.**
1. The script marks the button pressed and sends `POST /api/rating` as `application/json` with exactly `{pagePath, rating}` (`rating` is one of `happy`, `not-sure`, `unhappy`). **It does not open the form automatically** (R16): focus stays on the pressed button, a polite message announces the thanks, and a "Tell us more" button appears that opens the fuller form when the person chooses. (Recommended answer to Q25, subject to the owner's confirmation: the auto-open was his own idea.)
2. The Worker applies the same controls as the form, in this order: kill switches (`FEEDBACK_ENABLED` and `RATING_ENABLED`); same-origin and `Sec-Fetch-Site`; method and content type; body limit (1 KB, read as a stream) and strict JSON with no unknown fields; `pagePath` in the build's list; per-address burst limit (`RATING_RATE_LIMITER`); the isolate's "cap full today" flag (R21); then one call, `recordRating(pagePath, rating, utcDay)`, to the rating store, which checks the daily cap and adds one **in the same call** (A6). `utcDay` comes from the Worker's clock.
3. It fails closed (any check or the counter unavailable: nothing is counted), sends nothing by email on a click except the once-a-day cap alert, logs only the fixed `{outcome, status, errorCode}` line (AC40), carries the AC36 headers and echoes nothing (AC37).
4. **The reply is always a fixed `{status}`** (A7), one of `counted`, `paused`, `refused` or `error`. Counts are never returned. `POST /api/rating` is the only rating route; any other path under it or any other method gets the JSON 404 or 405.
5. If counting fails or is refused, the person is not blocked: they still see "Your rating didn't count this time." and the "Tell us more" button. A `paused` reply shows that same note.

**Where the counts live (A5, A6).** `RatingCounts` is its **own** SQLite Durable Object class, used as one named instance, with its own `RATING_RATE_LIMITER` binding (a different `namespace_id` from the form's limiter). `FeedbackQuota` keeps exactly its five AC32 counters and its cap logic is untouched. `RatingCounts` holds two record types and nothing else:
- count rows `{utcDay, pagePath, happyCount, notSureCount, unhappyCount}`, one per page per day;
- one cap row `{utcDay, dayTotal, capAlertSent}`. The rating cap has its own alert flag, separate from the form's.

The only way in is a single typed call, `recordRating(pagePath, rating, utcDay)`. It checks the cap and increments in the same call (so concurrent calls cannot overshoot) and returns `'counted' | 'capReached' | 'capReachedAlertDue'`. The object has **no fetch handler** (A7) and exposes only `recordRating`, `readPeriod` and `purgeBefore`. No IP address, hash, ticket, timestamp finer than the day, user-agent or identifier is stored.

**No email per click.** A click never sends an email, apart from the one "rating cap reached" alert a day. Instead a scheduled Worker (a Cloudflare cron trigger, exactly one schedule: Q19) sends the owner **one short digest email** of the counts, using the same `send_email` binding and fixed `from` and `to`. A pure function, `buildRatingDigest(rows, pageList, period)`, builds it (A8):
- only paths in the **current** page list appear, with the list's title and the link built as in AC35;
- rows for paths no longer in the list become one line, "N ratings on pages no longer listed", with no path;
- the subject is a constant;
- the body says the counts are **indicative** and can be inflated (R20: there is no signed ticket for ratings, which answers Q24);
- if there were no ratings in the period, nothing is sent (Q20);
- worst-rated pages first (ranking: Q20).

The scheduled handler and the Durable Object methods catch everything and log only the fixed line. **No HTTP route can trigger the digest.** The same cron run also deletes count rows older than the retention period (Q22) by calling `purgeBefore` (R18). The digest and the purge run only when both `FEEDBACK_ENABLED` and `RATING_ENABLED` are "true".

**Once per page per browser.** The owner's request is that each browser can click once per page. Two ways to do that (Q21):
- **(a) Store it (recommended):** a `localStorage` key `mc-page-rating-v1`, **separate from every existing key** (`mc-gcse-v1`, `mc-ks3-v1`, the KS2 keys and the read/fast preferences), holding only a map of page path to the rating chosen. A rating click writes only this key and touches no other (R17). It is never sent anywhere, and the page shows the remembered choice as pressed. Any stored value that is not valid is discarded, and the page works normally. AC23 changes to allow exactly this key and nothing else. This is a courtesy to stop accidental double counts, not a security control: clearing browser data, private browsing or another browser lets the same person click again. The cap flag in each Worker isolate (R21) is separate: each isolate keeps an in-memory "cap full today" flag and skips the rating store call once it is set.
- **(b) Store nothing:** each page load starts fresh, a person could click repeatedly, and the daily write cap and per-address limit are the only brake. Simpler for privacy wording, weaker for accuracy.

**With the fuller form (R15).** A rating is attached to a note **only when it was chosen in the current page view**. A remembered rating from an earlier visit is never sent (it could otherwise travel with someone else's note on a shared device). When one is attached, the form shows "Your rating: Happy (sent with your note)" with a control to remove it; removing it means it is not sent. The form's `POST /api/feedback` then carries one extra optional field `rating` (same three values). A missing rating is accepted. Anything else is a 400 (AC67). The email gets one extra line "Rating: Happy", chosen from constant text by an exhaustive switch. Sending the note does not add to the counts again. The form works without a rating exactly as before.

**Edge cases.**
| Situation | What happens |
|---|---|
| Person clicks a different face on the same page | Q21 answers it: with (a), the first choice stands and the buttons show it. With (b), it counts again. |
| Person clicks, then does not write anything | Nothing more is sent. The count is already in. The form stays closed. |
| Rating counter or Worker unavailable | "Your rating didn't count this time." and the "Tell us more" button. Nothing is queued. |
| Ratings paused (`RATING_ENABLED` off or missing, or `FEEDBACK_ENABLED` off or missing) | The faces still show. After a click the reply is "paused" and the "didn't count" note shows. The form is unaffected by `RATING_ENABLED`. |
| JavaScript off | Faces not shown (same as the form: AC9). |
| Daily rating cap reached | The reply is `refused` (no count); the same "didn't count" note. One alert email a day. |
| Page path not in the build's list | 400, nothing counted. |
| Stored rating value is invalid (edited or corrupt) | Discarded. The page works as if nothing was remembered. |
| Preview deployment | Ratings are paused (R22). |

---

## 4. Acceptance criteria

Test types: "Playwright" = browser test in `test/`; "unit" = `test-unit/`; "Worker test" = tests of `handleFeedbackRequest(request, deps)` with fake dependencies (email sender, quota, rate limiter, clock), so no real email is sent in CI; "manual" = someone does it by hand on a preview deployment.

**Placement**
- **AC1.** Every built page under `courses/gcse/`, `courses/a-level/`, `courses/ks3/` and `courses/ks2/` (except any the open question Q6 excludes) contains exactly one "Tell us about this page" form, collapsed on load once its script has started. *Playwright: loop the existing page lists, assert one disclosure per page, closed.*
- **AC2.** No main-site page outside the courses has the form (unless the owner answers Q7 otherwise). *Playwright: same loop over the other pages.*
- **AC3.** The form comes from the shared template, not from page sources: no file in `src/pages/` contains the form markup. *Unit test over source files.*
- **AC4.** Each page's form carries that page's correct path and title, set by the build, and the path is one of the paths in the build's page list. The browser sends only the path. *Playwright, one page per course, plus a unit test that every built course page appears in the list.*

**Form content**
- **AC5.** The open form shows the three labelled boxes, the role picker defaulting to "Rather not say", a Send button, and the "don't type your name, school or contact details" note. There is no field for name, email, phone or school. The only extra field is the hidden spam trap. *Playwright asserts the field list is exactly the expected set.*
- **AC6.** Sending with all boxes empty shows the "write something" message, sends nothing, and moves focus to the first box. *Playwright, with the network request counted.*
- **AC7.** Text over 1,000 code points in a box is refused by both the page and the server. *Playwright and Worker test.*

**Sending**
- **AC8.** A valid submission makes one `POST` to the site's own `/api/feedback` and shows the thank-you with focus moved to it. *Playwright with the endpoint intercepted.*
- **AC9.** There is no no-JavaScript fallback. With JavaScript off, the form is not visible on any course page, and nothing in the page can post to `/api/feedback`. *Playwright with JS disabled, one page per course.*
- **AC10.** On a server error, rate limit (429), cap (503) or pause, the visitor's text is still in the boxes and a plain message is shown. *Playwright with stubbed 500, 429 and 503.*
- **AC11.** The Send button is disabled while sending; a double click produces one request. *Playwright.*

**Server**
- **AC12.** The Worker accepts only `POST` (and `GET` for the ticket route) with the expected content type; any other method or type returns an error and sends nothing. *Worker test.*
- **AC13.** The Worker rejects unknown fields, wrong types, over-size bodies (over 16 KB), an invalid role value, and a page path that is not in the build's list. *Worker test with a table of bad inputs.*
- **AC14.** A filled honeypot, or a bad or too-fresh ticket, sends no email but returns 202, the same success reply as a real one. *Worker test.*
- **AC15.** More than 20 submissions a minute for one hashed address key is refused with 429. A different address is not affected. *Worker test with a fake rate limiter and clock.*
- **AC16.** The email contains only the fields listed in 3.3. It contains no IP address, no user-agent and no cookie. *Worker test inspecting the message handed to the fake sender.*
- **AC17.** User text in the email is treated as plain text: markup and header-injection tests (line breaks, control and bidi characters in any box or role) change nothing. *Worker test.*
- **AC18.** The recipient address is not in any file in git, any built page, or any response, unless the owner picks R1 option (a) (see section 7), in which case it is a dedicated feedback alias committed as `destination_address` in `wrangler.json`. The owner's personal address is never in the repo in either case. *A repo-wide search test for the owner's personal address and for `mailto`-style text near the form; manual check of the deployed page source and responses.*
- **AC19.** The Worker stores no note text and no identity: no KV, R2 or D1 binding exists, and the only stored state is the `FeedbackQuota` object's five counters (AC32), plus, if the quick rating is built, the anonymous rating records of `RatingCounts` (AC63). *Config test on `wrangler.json`; manual review of the log output.*

**Security and privacy of the page**
- **AC20.** Content-Security-Policy on static pages is no looser than today: `connect-src 'self'` and `form-action 'self'` remain, `script-src 'self'` remains, and no new third-party host is added. *Unit test that parses `public/_headers`; Playwright console shows no CSP violations on a page with the form open.*
- **AC21.** A page with the form open makes no request to any other website (the existing "no third-party requests" test still passes with the form included). *Existing book test, extended to every course.*
- **AC22.** The statements that say nothing is sent are updated to describe the form (3.5): KS2 parents, KS3 parents, the GCSE and A-level parents/teachers pages, the A-level `how-to-use` page, `docs/book-authoring.md`, and the repo `CLAUDE.md` line under "The GCSE book" that says "Children's data: no accounts, no analytics, nothing sent anywhere". *A test that the old "nothing is sent" sentences no longer appear without the form note; the owner reads the wording.*
- **AC23.** The form adds no cookie and no `localStorage` key. If the quick rating is built with option (a) of Q21, the one permitted exception is `mc-page-rating-v1`, written only after a rating click (AC65). A rating click writes only that key and touches no other (R17): `mc-gcse-v1`, `mc-ks3-v1`, the KS2 keys and the read/fast preferences are untouched. *Playwright inspects storage before and after a send, and snapshots all of `localStorage` before and after a rating click: the two differ only in `mc-page-rating-v1`.*

**Accessibility**
- **AC24.** Every box and the picker has a visible label tied to it; errors are text, tied to the field and announced; the thank-you is announced. *Playwright role queries; manual screen-reader check by someone other than the author.*
- **AC25.** Zero axe-core violations on every page with the form closed and open, light and dark, and at 320px wide, with an error showing and with the thank-you showing. Colour pairings are computed against WCAG AA and recorded with the colour tokens. *Existing `test/accessibility.spec.ts`, extended.*
- **AC26.** The whole form works by keyboard alone, and the open/close control is a real button with a visible focus ring. *Playwright keyboard test.*
- **AC27.** The form does not break the heading order on any page (no skipped levels). *Existing heading test, plus axe.*

**Delivery**
- **AC28.** On a preview deployment with the real email route, one real test note reaches our inbox with the right page title and link, and the sender's details are absent. *Manual, by the owner, once the route is set up.*
- **AC29.** `npm test` and `npm audit --omit=dev` pass, and the per-course test scoping (`scripts/test-scope.mjs`) treats a change to the shared form or the Worker as "shared" (so the full suite runs). *CI gate; unit test for the scope rule.*

**Added by the security-architect's review**

*B1 Worldwide cap*
- **AC30.** The `FeedbackQuota` Durable Object enforces at most 60 accepted notes in an hour and 200 in a UTC day, across the whole site. The 61st note in an hour, or 201st in a day, gets 503 and no email. The hour and day roll over correctly. If the quota, rate limiter or page list errors or is unavailable, the Worker sends nothing and answers 503 "didn't send". *Worker test against a fake quota with a stubbed clock, and a test of the real object's logic under `wrangler dev`. Fail-closed test: each fake dependency (quota, rate limiter, page list) throws in turn; no email is sent, and the response is 503 with the AC36 headers.*
- **AC31.** The first time the cap is hit on a UTC day, exactly one "cap reached" alert email goes to the owner (plain text, no note content); further refusals that day send none. *Worker test counting alert sends.*
- **AC32.** `FeedbackQuota` stores only `{utcDay, dayCount, hourStart, hourCount, capAlertSent}`: no IP, no hash, no text. *Worker test that dumps the object's stored keys and asserts the exact set.*

*B2 Page details from the build*
- **AC33.** The build writes a list of every course page path and its title, bundled into the Worker (see AC55), and a build check fails if a built course page is missing from it or a listed path has no page. *Unit test on the build output.*
- **AC34.** The Worker rejects any path not in the list with 400, including look-alikes (trailing slash differences, `..`, encoded characters, a full URL, another site's address, an empty value). The title in the email always comes from the list, even if the request supplies one (which is itself an unknown field and rejected). *Worker test with a table of paths.*
- **AC35.** The link in the email is exactly `https://mathscourses.uk` plus the checked path. Nothing the sender typed appears in the subject, `from` or `to`. *Worker test inspecting the message handed to the fake sender.*

*B3 JSON only, own headers*
- **AC36.** Every response from the Worker (success, every error, the ticket, the 404, a refusal) carries all of: the CSP `default-src 'none'; frame-ancestors 'none'; base-uri 'none'`, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, HSTS, `Cache-Control: no-store` and `Content-Type: application/json`. *Worker test that loops every code path and checks every header; manual `curl` against the deployed Worker.*
- **AC37.** No response echoes any request value (path, role, text, headers, origin). *Worker test sending distinctive marker strings in every field and header and asserting none appears in any response body or header.*

*B4 Same-origin only*
- **AC38.** `OPTIONS` returns 405 with no CORS headers; no response ever has an `Access-Control-*` header. A `POST` whose `Origin` is not exactly `"https://"` plus the request's host gets 403: a different host, no `Origin`, and `http://` plus the same host are all 403. If `Sec-Fetch-Site` is present and is not `same-origin`, the request gets 403. *Worker test with a table of header combinations, including `http://host` as a 403.*
- **AC39.** `POST` with any content type other than `application/json` (form-encoded, multipart, text/plain) is refused and sends nothing. *Worker test.*

*B5 Logging*
- **AC40.** The Worker's configuration sets observability on with only `invocation_logs` turned off, and traces stay off. The Worker writes exactly one fixed-shape log line per request, `{outcome, status, errorCode}`, and never logs the request, body, headers or IP. `errorCode` is a closed set of fixed strings (a TypeScript union), never an exception message. The handler catches everything, so nothing reaches the runtime as an uncaught exception. **The same rules bind the scheduled handler and the `RatingCounts` methods (A8):** each catches everything and logs only a fixed line, never an exception message, a path or a count. *Config test on `wrangler.json`, including that traces are not enabled. Worker test: malformed, oversized and duplicate-key bodies each carrying a marker string; the marker must never appear in the fake logger, and the handler must never throw. Manual log check after one real send plus one malformed request (see the release list).*

*B6 DPIA*
- **AC41.** Release precondition: the owner has completed a data protection impact assessment, recording the lawful basis (legitimate interests), a retention period (suggested 90 days, and delete at once any note with a child's identifying details), and privacy wording saying the IP address is used briefly to stop spam and is not kept. The wording in 3.5 matches it. *Manual: the owner confirms in the PR before release; the security-engineer checks that it exists.*

*Other review recommendations*
- **AC42.** The per-address key is an HMAC of the UTC date plus the IP, keyed with `IP_HASH_KEY`; the raw IP is never stored, logged, emailed or placed in the quota object; the same IP gives a different key on a different UTC day. *Worker test with a fake limiter recording the keys it was given.*
- **AC43.** `GET /api/feedback/ticket` returns a signed ticket (key `TICKET_KEY`). A ticket under 3 seconds old or over 2 hours old, one with a bad signature, or a missing one is not accepted: too old gets 409 (and the script refreshes and resends once); bad or too fresh is a silent drop (AC14). The script never posts until its ticket is at least 3.5 seconds old by its own clock, showing "Sending..." while it waits, on the first send and on the 409 retry. During the 2 hours after a `TICKET_KEY` rotation, a ticket signed with the previous key is still accepted. *Worker test with a stubbed clock, including an old-key ticket accepted during the overlap and refused after it. Playwright test that runs against the real `handleFeedbackRequest` with a stubbed clock (not an intercepted endpoint) and asserts the note is delivered after a 409 retry, and when Send is pressed 1 second after the first keystroke.*
- **AC44.** The ticket is fetched on the first keystroke, not on page load, so pages that never use the form make no `/api` request. *Playwright counts requests on a page load.*
- **AC45.** The honeypot field has a neutral name, `autocomplete="off"`, `tabindex="-1"`, and is hidden with CSS (not `type="hidden"`); it is not announced to screen readers or reachable by keyboard. *Playwright and axe.*
- **AC46.** Text cleaning: each box is NFC-normalised; control and bidirectional-override characters are removed; over 1,000 code points is refused (counting code points, so emoji and combining marks are not miscounted); a body over 16 KB is refused (413 or 400), with the limit enforced on the bytes actually read, as a stream; invalid JSON, duplicate or unknown fields are refused. *Worker test with an extended input-abuse table (see the release list), including a chunked 1 MB body with no length header: 413, and no email.*
- **AC47.** The email is plain text only: the message handed to the sender has no HTML part, no `replyTo`, no `cc`, no `bcc` and no custom headers; `from` and `to` are fixed. If the message is hand-built, its headers come only from constants, the UTF-8 body is base64-encoded and the subject is encoded as RFC 2047. Typed links are defanged (`hxxps`, `[.]`) and the body carries the line "Typed by an anonymous visitor. Links are not checked." *Worker test inspecting the message; a parse of the message against a header allow-list, using a single-line box of 1,000 code points.*
- **AC48.** With `FEEDBACK_ENABLED` not "true", or missing, **all four routes** (`/api/feedback`, the ticket route, `/api/rating` and the digest) send or count nothing and fail closed: the first three answer with a "paused" JSON reply, and the digest does not run. The form shows the "paused" message. *Worker test for each of the four routes with the secret off and with it missing; Playwright with a stubbed reply.*
- **AC49.** Code structure: the Worker has no runtime dependencies (`dependencies` is empty; `wrangler` and `@cloudflare/workers-types` are pinned dev dependencies); the logic lives in `handleFeedbackRequest(request, deps)`, a pure function of the request and injected fakes. The rating route, the scheduled handler and `buildRatingDigest(rows, pageList, period)` follow the same rule (pure functions of their inputs and injected fakes, no runtime dependencies). *Unit test over `package.json`; the Worker tests themselves run without Cloudflare.*
- **AC50.** `wrangler.json`: `main` points at the Worker; `assets` has `run_worker_first: ["/api/*"]` and keeps `not_found_handling: "404-page"`; `"previews": {}` is present (configured as in AC56 and AC88). Bindings are exactly:
  - one send_email binding (destination per R1);
  - two ratelimits bindings with different namespace_ids: FEEDBACK_RATE_LIMITER (20 per 60 s) and RATING_RATE_LIMITER (A10);
  - two durable_objects bindings: FEEDBACK_QUOTA → FeedbackQuota and RATING_COUNTS → RatingCounts, both declared under migrations as new_sqlite_classes. If FeedbackQuota has already been deployed, RatingCounts goes in a new migration tag; an existing tag is never edited;
  - triggers.crons with exactly one schedule (Q19);
  - observability as AC40.

  There are no KV, R2, D1, Queues, service, AI, Analytics Engine, Hyperdrive or browser bindings. FEEDBACK_ENABLED is not in vars.

  `RATING_ENABLED` is likewise not in `vars` (R19). The secrets (`TICKET_KEY`, the previous-key secret, `IP_HASH_KEY`, `FEEDBACK_ENABLED`, `RATING_ENABLED`) are set in Cloudflare, never in the file. *Config test (the AC19 test) asserts these exact sets: the binding names and types, the two distinct `namespace_id`s, the two classes under `new_sqlite_classes`, a single cron schedule, and the absence of every other binding type and of both enable flags in `vars`.*
- **AC51.** Every path outside `/api/` goes to `env.ASSETS.fetch` untouched; an unknown path under `/api/` gets a JSON 404 with the AC36 headers. *Worker test; check under `wrangler dev`.*
- **AC52.** Under `wrangler dev`: the 404 page still shows for an unknown page, `/api/nope` gives the JSON 404, static pages still carry their CSP and other `_headers`, and no third-party request is made by a page with the form open. *Manual/scripted check by the security-engineer.*

*Release tests (security-engineer)*
- **AC53.** A classroom burst: 30 submissions in under a minute, from one address, against `wrangler dev` or a preview. The result is recorded and reported to the owner: with a 20-a-minute limit, up to 10 of 30 would be told to wait (their text is kept), and 30 would use half of the 60-an-hour cap (see Q18). The owner decides whether the numbers suit. *Manual/scripted.*
- **AC54.** After one real send and one malformed request on the deployed Worker, the log is read and contains only the fixed line `{outcome, status, errorCode}` for each: no text, no path, no IP, no headers, no error message. *Manual, by the security-engineer.*

*Second-round additions (security-architect PASS, 3 Dec 2026)*
- **AC55.** The page list is bundled into the Worker and is not a public asset. *Test that the list's former URL returns 404 (a Playwright or `wrangler dev` request), and a unit test that the build output in `public/` contains no copy of it.*
- **AC56.** Preview versions run with production bindings and secrets, so the bindings are added only in the PR that adds every control (AC30 to AC54), and the `previews` configuration turns the form off, or points it at a test address, on previews. It also pauses `/api/rating` (R22, AC88). *Config test on `wrangler.json`; manual check of a branch preview: a note sent there does not reach the owner's real inbox, or the form shows "paused".*
- **AC57.** The sending domain is a dedicated subdomain (for example `feedback.mathscourses.uk`, see R2), so the main domain's mail records are untouched. *Manual, by the owner after the DNS change: a test mail to the existing mailbox still arrives.*
- **AC58.** The operations notes in the `/help` page and the README document, step by step, how to rotate `TICKET_KEY` (with the 2-hour overlap, AC43), how to rotate `IP_HASH_KEY`, and how to use the kill switch. *Manual read-through by someone other than the author; the old-key overlap is tested under AC43.*
- **AC59.** The form is shown only after its submit handler is attached, and pressing Enter can never cause a native submit. *Playwright test: block the script after the form shows, press Enter in a box, and assert the URL still has no query string.*
- **AC60.** `FEEDBACK_ENABLED` is a Worker secret and is not set in `wrangler.json` `vars`; if it is missing, the Worker fails closed on all four routes (AC48). *Config test that `wrangler.json` does not set it. Manual release check: set it off, deploy, and confirm the form is still paused after the deploy.*

*Quick rating (security-architect PASS, round 3, 3 Dec 2026, subject to A5 to A10, now written in)*
- **AC61.** Every built course page has exactly one rating group of three `button` elements with visible text labels "Happy", "Not sure" and "Unhappy", placed above the "Tell us about this page" disclosure, from the shared template (no markup in `src/pages/`). *Playwright loop over every course page; unit test over source files.*
- **AC62.** A click makes exactly one `POST /api/rating` with a JSON body of exactly `{pagePath, rating}` and nothing else (no ticket, title, cookie or identifier), then leaves the form closed, with focus on the pressed button, a polite thanks announced and a "Tell us more" button shown (R16, AC85). No email is sent by a click (other than the once-a-day cap alert, AC80). *Playwright with the request captured and its body compared; Worker test that the fake email sender is never called on a counted rating.*
- **AC63.** `RatingCounts` holds exactly two record types and no others: count rows `{utcDay, pagePath, happyCount, notSureCount, unhappyCount}` and one cap row `{utcDay, dayTotal, capAlertSent}`. No IP, hash, ticket, finer time, user-agent or identifier. `FeedbackQuota` still holds exactly its five AC32 keys. *Worker test that dumps the stored keys of both objects and asserts each exact set.*
- **AC64.** The rating route applies the same controls as the form: same-origin and `Sec-Fetch-Site` (AC38), `POST` and `application/json` only (AC12, AC39), a 1 KB body limit read as a stream (A10), strict JSON with unknown fields and wrong values refused (AC13, AC46), `pagePath` checked against the build's list including look-alikes (AC34), the AC36 headers on every response, nothing echoed (AC37), and both kill switches (AC48, AC83). *Worker test with the same bad-input tables, applied to this route.*
- **AC65.** Under option (a) of Q21: the page remembers the chosen rating in `localStorage` key `mc-page-rating-v1` only (page path to rating, nothing else), never sends it anywhere, and on a remembered page shows that choice as pressed and does not send a second rating. A rating click writes only this key and touches no other: `mc-gcse-v1`, `mc-ks3-v1`, the KS2 keys and the read/fast preferences are unchanged (R17). Any stored value that is not valid is discarded and the page still works (AC84). Under option (b): no key is written. Whichever is chosen, AC23 states it. *Playwright snapshots all of `localStorage` before and after a click and asserts the two differ only in that key; also reloads and checks the request count.*
- **AC66.** Fail closed and capped: a per-address burst limit (`RATING_RATE_LIMITER`, key as AC42) and a daily cap on counted ratings (held inside `RatingCounts`, AC80) apply; if the counter, rate limiter or page list errors, nothing is counted and the reply is `{status: "error"}`. The only log line is the fixed `{outcome, status, errorCode}` (AC40), never the path, rating or IP. *Worker test with each fake dependency throwing in turn; marker strings in the body never appear in the fake logger; handler never throws.*
- **AC67.** If a rating was chosen in the current page view (R15), the fuller form's `POST /api/feedback` may include one optional `rating` field with one of the three values, and the email shows one extra line "Rating: Happy" (or the other values), mapped to constant text by an exhaustive switch. Sending the note does not change the counts. **A missing rating is accepted.** These get 400: `null` or an empty string; any other value, including values containing CR or LF; duplicate keys; wrong types. *Worker test of the email and counts, with a table of the 400 cases (including CR and LF inside the value, which must never reach the email); a type-level check that the switch is exhaustive; Playwright for the form with and without a rating.*
- **AC68.** A scheduled Worker sends one plain-text digest per period (frequency: Q19), built by the pure function `buildRatingDigest(rows, pageList, period)`. It lists pages with ratings in that period, worst first (ordering: Q20), showing the page title from the build's list, a link built as in AC35, and the three counts, and says the counts are indicative. Only paths in the current list appear; orphan rows become one line, "N ratings on pages no longer listed", with no path. The subject is a constant. It contains no other data. If there were no ratings, nothing is sent (subject to Q20). The same fixed `from` and `to` apply; if the counter or sender fails, nothing is sent and one fixed log line is written. The same cron run purges old count rows (AC86). *Worker test with a fake clock, fake counts and a fake sender: ordering, content, empty period, failure. Detailed tests: AC82.*
- **AC69.** Accessibility: real buttons with visible text labels and a labelled group; `aria-pressed` reflects the choice; a polite live region announces "Thanks, your rating was counted." (or the already-rated or "didn't count" messages); fully usable by keyboard with a visible focus ring; the face icons are `aria-hidden`; meaning does not rely on colour alone. *Playwright role and keyboard queries; manual screen-reader check by someone other than the author.*
- **AC70.** At 320px wide the three buttons fit or wrap with no sideways scroll; zero axe-core violations in light and dark, in every state (none chosen, one pressed, thanks message, error message); every new colour pairing is computed against WCAG AA and recorded with the colour tokens. *Existing `test/accessibility.spec.ts` extended; a unit test of the recorded pairings.*
- **AC71.** The rating adds no third-party request, no new CSP host, and no `/api` request on page load (it fires only on a click). *The existing no-third-party test over every course; `_headers` unit test (AC20); Playwright request count on load (extends AC44).*
- **AC72.** With either kill switch off or missing (AC83), the rating route counts nothing and answers `{status: "paused"}`. **The faces always show.** After a click, a "paused" reply shows the "Your rating didn't count this time." note. *Worker test; Playwright with a stubbed "paused" reply: the faces are visible on load, and after a click the note shows.*
- **AC73.** If counting fails, is refused (429, 503) or is paused, the person sees "Your rating didn't count this time." and the "Tell us more" button is still shown. *Playwright with stubbed 429, 500 and 503.*
- **AC74.** Abuse test, using the starting numbers (A10): one address sending the same rating for one page repeatedly is stopped by the burst limit (60 per 60 seconds per key) and, across addresses, by the daily cap of 2,000 counted ratings per UTC day; no single browser, address or page can move the cap's counter beyond the cap; one rating-cap alert per UTC day. The digest wording says counts are indicative and can be inflated. *Worker test with fake limiter and clock: the 61st call in a window is refused, the 2,001st counted rating in a UTC day is refused, and the cap resets on the next UTC day; manual read of the first digest.*
- **AC75.** The privacy wording (3.5) mentions the faces and any device memory, and matches `docs/dpia-page-feedback.md`; the statements listed in AC22 are updated. *The AC22 test, extended; the owner reads the wording.*
- **AC76.** With JavaScript off, the faces are not shown and nothing posts to `/api/rating`. *Playwright with JS disabled, one page per course (as AC9).*
- **AC77.** A change to the shared rating markup, script, styles or the Worker route counts as "shared" in `scripts/test-scope.mjs`, so the full suite runs. *Unit test for the scope rule.*
- **AC78.** Precondition to build: the security-architect has reviewed section 3.6, AC61 to AC77 and the abuse cases in section 5, and their findings are folded in here. **Met: PASS in round 3 (3 Dec 2026), subject to A5 to A10, which are written in (AC50, AC63, AC79 to AC83, AC89).** The security-engineer then adds this route to the release test list (abuse cases R-K to R-O). *Manual: recorded in this spec's review record.*

**The personal-details screen (added 4 Dec 2026; security-architect design PASS).** The form is designed not to collect personal data; the screen is one partial measure toward that, not a promise.
- **AC90.** One module, `worker/personal-details.mjs`, holds the screen. The page uses a build-time copy (`public/js/personal-details.mjs`) and the Worker imports the original, so the two cannot differ. *Unit test that the built copy is identical; the page loads it by dynamic import and the form stays hidden if it cannot.*
- **AC91.** The screen rejects and never redacts: a note that trips it is refused whole, and nothing is cut out and sent on. *Handler test: nothing emailed.*
- **AC92.** The screen reports only a kind (email, phone, postcode, address, self, handle, school), never the matched text. *Unit test on the return value.*
- **AC93.** It normalises first (compatibility forms, hidden format characters, look-alike digits, curly apostrophes, lower case except for the school-name rule) and catches: email addresses including "at gmail" spellings; UK mobile and landline numbers, with spaces, hyphens and brackets ignored between groups of two or more digits (dots are not ignored); UK postcodes; street addresses; self-naming phrases ("my name is", "I'm called", "I live at", "my address", "add me on" and similar); at-sign handles; and capitalised school, academy or college names. *Unit test: a table of texts that must be caught, with their kind.*
- **AC94.** Ordinary maths and school words pass: "x^2 + 7x + 12", "0.7123456789", "07:30", "(3, -2)", "2x + 3y = 12", "Year 9", "mark scheme", "secondary school", a spaced list of single digits ("0 1 2 3 4 5 6 7 8 9"), a measurement such as "d2 5cm", "my number line", "I go to the next question", and "I live in fear of fractions". *Unit test: a table of texts that must pass.*
- **AC95.** On the page, a flagged note is not posted; the pupil sees a short per-kind message ("It looks like there's a phone number in your note. Please take it out and press Send again."), the box is focused and marked invalid, and their words stay. *Playwright.*
- **AC96.** In the Worker, every note is re-checked after the ticket and spam-trap checks and before the rate limiter. A flagged note gets `422 {"status":"personal-details"}`, sends nothing, uses no allowance, and the only log line carries the fixed error code `personal-details`; the matched text is never echoed or logged. *Handler tests with a marker string.*
- **AC97.** The form opens with three plain lines (what not to write; where the note goes, with a "What we keep" link to `/privacy.html`; who to tell if worried, naming Childline in plain text with no link or number) on every course page, and the privacy page and the parents pages never claim that no personal data arrives. *Playwright over every course page's built HTML; unit tests on the privacy page.*


*Quick rating: security-architect round 3 amendments and adopted recommendations*
- **AC79 (A5, separate store and limiter).** `RatingCounts` is its own SQLite Durable Object class, used as one named instance, with its own `RATING_RATE_LIMITER` binding on a different `namespace_id` from `FEEDBACK_RATE_LIMITER`. `FeedbackQuota` keeps exactly its five AC32 counters. *Worker test: fill the rating cap and the rating limiter, then `/api/feedback` still returns 202 and sends. After 1,000 rating calls, the keys in `FeedbackQuota` are unchanged. Config test for the two `namespace_id`s (AC50).*
- **AC80 (A6, cap inside the store, checked atomically).** `recordRating(pagePath, rating, utcDay)` is a single typed call that checks the daily cap and increments in the same call. It returns `'counted' | 'capReached' | 'capReachedAlertDue'`; `capReachedAlertDue` is returned once per UTC day, using the rating cap's own `capAlertSent` flag, and the Worker then sends one alert email. `utcDay` comes from the Worker's clock, never from the request. *Worker test: send twice the cap's worth of concurrent calls to the real object (under `wrangler dev` or the Workers test pool). Exactly the cap is counted, exactly one alert is due, and the key dump matches AC63 exactly. Unit test that the browser cannot supply `utcDay`.*
- **AC81 (A7, counts never readable).** Every reply on the rating route is a fixed `{status}` where status is `counted`, `paused`, `refused` or `error`, and nothing else. `POST /api/rating` is the only rating route; other paths under it and other methods get a JSON 404 or 405 (with the AC36 headers and no echo). `RatingCounts` has no `fetch` handler and exposes only `recordRating`, `readPeriod` and `purgeBefore`. *Worker test: every method (GET, HEAD, PUT, PATCH, DELETE, OPTIONS, POST) on `/api/rating` and on `/api/rating/anything` returns exactly the allowed body keys. Test that the Durable Object class has no `fetch`, and that its public method names are exactly those three.*
- **AC82 (A8, cron and object follow the request rules).** `buildRatingDigest(rows, pageList, period)` is pure. Only paths in the current list appear, with the list's title and link; orphan rows become one line "N ratings on pages no longer listed" with no path; the subject is a constant. The scheduled handler and the Durable Object methods catch everything and log only the fixed line. No HTTP route triggers the digest. *Worker tests: `scheduled()` with each dependency (store, page list, sender, clock) throwing in turn gives no send, one fixed log line and no throw. An orphan row never appears as a path or link in the body (marker-string test). Empty-period and ordering checks. On the deployed site, `/__scheduled` returns the site's 404 page and sends no mail (checked by the security-engineer).*
- **AC83 (kill switches).** `FEEDBACK_ENABLED` pauses all four routes (`/api/feedback`, the ticket route, `/api/rating`, the digest); if it is missing, all four fail closed. `RATING_ENABLED` is a separate secret that pauses ratings and the digest only, and if it is missing they are paused. The daily deletion of counts older than 31 days runs whatever either switch says, so paused counts never outlive the privacy page's promise (security-engineer note, 7 Dec 2026). *Each switch has its own Worker test: `FEEDBACK_ENABLED` off and missing against each of the four routes; `RATING_ENABLED` off and missing against `/api/rating` and the digest, with `/api/feedback` and the ticket route still working.*
- **AC84 (R15, a rating travels with a note only if chosen in this view).** A rating is attached to a note only when it was chosen in the current page view. The form then shows "Your rating: Happy (sent with your note)" with a control to remove it. Any stored value that is not valid is discarded. *Playwright: (1) a remembered rating is not sent with a note; (2) a rating chosen in this view is shown and sent; (3) removing it means it is not sent; (4) an invalid stored value still lets the page work.*
- **AC85 (R16, no automatic opening).** After a click the disclosure stays closed, focus stays on the pressed button, thanks is announced, and a "Tell us more" button is shown. *Playwright: after a click, the disclosure is closed and the focused element is the pressed button; "Tell us more" opens it.*
- **AC86 (R18, purge).** The same cron run deletes count rows older than the retention period (Q22) using `purgeBefore`, and leaves newer rows and the cap row for today. If the purge fails, it logs the fixed line and does not stop the digest. *Worker test with a fake clock and fake store: rows on either side of the cut-off.*
- **AC87 (R21, isolate flag).** Each Worker isolate keeps an in-memory "cap full today" flag, set when `recordRating` returns a cap-reached result, and skips the Durable Object call while it is set for the same UTC day. The flag resets on the next UTC day. *Worker test with a counting fake store: after the first `capReached`, further calls make no store call until the clock passes midnight UTC. The WAF recommendation is for the owner (section 7).*
- **AC88 (R22, previews).** The `previews` configuration (AC56) also pauses `/api/rating`. *Manual check on a preview: a click shows "paused" or the counts are unchanged (checked by the security-engineer); config test on `wrangler.json`.*
- **AC89 (A10, starting numbers).** The body limit (1 KB), `RATING_RATE_LIMITER` (60 per 60 seconds per HMAC key), the daily cap (2,000 counted ratings per UTC day) and the alert rule (one per UTC day) are defaults the owner may change (Q23) but are never left unset: the Worker refuses to start counting if any is missing or not a positive number. *Config and Worker tests that each is present and valid, and that removing any one makes ratings fail closed.*

---

## 5. Security and privacy rules

**Review gates (binding, repo `CLAUDE.md`).** This sends data from children's browsers to a server. It needed `security-architect` review of the design **before any build**: that review returned BLOCK on the first draft, and these changes answer it (blockers B1 to B6). The security-architect gave a **PASS (round 2, 3 Dec 2026)**, subject to amendments A1 to A4, which are now in the spec. `security-engineer` reviews **before release**, using the release test list below, and verifies A1 to A4 (AC30, AC40, AC43, AC60). A failed gate blocks it. The tester reviews the acceptance criteria. `ux-designer` should look at the form on phones.

**Personal data involved.** None is asked for. But free text typed by children can contain personal data (a name, a school, a phone number) however clearly we ask them not to. So the design treats every note as possibly containing personal data:
- the form states plainly not to type name, school or contact details;
- the server keeps nothing: no store of notes, no logging of note text;
- the only copy is the email in our inbox. The owner's handling: keep for the DPIA retention period (suggested 90 days) and delete at once any note containing a child's identifying details (AC41);
- the sender's IP address is used for a moment, as part of a keyed hash (HMAC with the UTC date, secret `IP_HASH_KEY`), to count bursts. It is never stored, logged or emailed. The privacy wording says so.
- The only state the Worker keeps is the five counters in `FeedbackQuota`.

**Lawful basis and impact assessment (B6).** The owner's DPIA, done before release, records: lawful basis legitimate interests; retention period (suggest 90 days, and delete at once any note with a child's identifying details); privacy wording as in 3.5. Whether UK data-protection rules for children's services (for example the ICO's Children's code) add requirements: I can't cite them from here (Q13).

**Who may do what.**
- Anyone on the internet can submit (no login). That is why abuse controls matter.
- Only the owner (Cloudflare account) can set or change the destination address, the email route, DNS and the secrets (`TICKET_KEY`, `IP_HASH_KEY`). Those account settings stay the owner's (guardrails).
- The owner's personal address is never in the repo, page source, test output or responses. The destination is either a dedicated feedback alias committed as `destination_address`, or a `FEEDBACK_TO` secret (R1). (The repo already has a plain `mailto:` address in `templates/footer.html`; that is existing, outside this spec, and flagged only because the global rule is "no plain email in page source".)

**Spam and abuse controls without third-party scripts.** Layered, from cheapest to last:
1. kill switch (`FEEDBACK_ENABLED`, a Worker secret; missing means paused);
2. same-origin checks (Origin, Sec-Fetch-Site), method and content-type checks;
3. 16 KB body limit, strict JSON, unknown fields rejected, text cleaning;
4. signed ticket aged 3 seconds to 2 hours; hidden honeypot (both are silent drops);
5. page path checked against the build's list;
6. per-address burst limit (20 a minute, Workers rate-limit binding, HMAC key);
7. worldwide cap (60 an hour, 200 a UTC day, `FeedbackQuota`), with one alert email a day;
8. plain-text email with fixed `from` and `to`.
No CAPTCHA script (it would need a CSP change and a third party; the owner would decide).

**Worker responses.** `_headers` does not apply to responses a Worker generates, so the Worker sets its own headers on every response (3.3, AC36). It returns JSON only, never HTML, and never echoes request values.

**Abuse cases to test (security-engineer to expand).**
1. A script posting thousands of notes to flood our inbox or exhaust the email quota. (Cap, burst limit, alert: AC15, AC30, AC31.)
2. Notes crafted to inject extra email headers (line breaks in any box or role). (AC17, AC46, AC47.)
3. Markup or script in any field, in the email body or any reply. (Plain text only, JSON only: AC36, AC47.)
4. A forged "page address" or title aimed at a different site, to make the owner open a malicious link from an email. (Path list, title from the list, fixed link prefix: AC34, AC35.)
5. Using the endpoint as an email relay: choosing the recipient, subject or sender through the form. Nothing but the three notes, role and a listed path may be influenced by the sender. (AC35, AC47.)
6. Cross-site posting from another website, a form hosted elsewhere, or a request with no Origin. (AC38, AC39.)
7. Very large or oddly encoded bodies, over-long text, odd Unicode, control and bidi characters, duplicate JSON keys, deeply nested JSON, to crash or slow the Worker. (AC46.)
8. Someone deliberately posting offensive or abusive text. The owner receives it; no one else can see it. (Q12: no filtering proposed.)
9. A child posting their own personal details despite the warning. Mitigation: the warning, no storage, the owner's retention and delete-at-once rule.
10. Probing the deployed page and responses for the recipient address.
11. Rate-limit bypass using many addresses (the worldwide cap still holds), and the opposite: a school sharing one address getting blocked. See AC53 and Q18.
12. Error messages or status codes that reveal configuration (route names, bindings, address). (AC37, AC36.)
13. Reflecting a request value in a response, or a response being cached or framed. (AC36, AC37.)
14. A hostile page loading the Worker's responses in an iframe or sniffing them as HTML. (CSP, X-Frame-Options, nosniff.)
15. Replaying or forging a ticket; fetching tickets in bulk and holding them to bypass the 3-second wait. (Signature check, 2-hour life, rate and cap still apply.)
16. A burst that fills the cap on purpose to stop real notes ("denial of feedback"). Accepted risk, limited by the cap and the one-a-day alert; the owner can raise limits or pause.
17. The sending domain's mail setup being changed in a way that breaks other mail (R2).

**Quick rating: personal data and review.** The click sends no personal data on its face: a page path and one of three words. The sender's IP address is used for a moment as the same HMAC burst key (AC42) and is not stored. The optional device memory (Q21) holds no personal data and never leaves the device. **`security-architect` PASSED it in round 3 (3 Dec 2026), subject to A5 to A10, now written in (AC78 precondition met).** It is a new public write endpoint, a second Durable Object (own store and own limiter, A5), and a scheduled job that sends email (A8). Counts are never readable through any route (A7). The security-engineer tests it before release. The DPIA covers it.

**Quick rating: abuse cases to test (R-prefixed; security-architect and security-engineer to expand).**
- R-A. Inflating one page's counts (or deflating a rival page) with a script. Mitigation: burst limit per address, daily write cap, digest labelled indicative (AC66, AC74). Residual: many addresses can still skew a page within the cap. Accepted unless the owner wants more (Q23, Q24).
- R-B. Filling the daily write cap on purpose so real ratings are refused (denial of ratings). Accepted, as abuse case 16 above; one alert a day.
- R-C. Cross-site posting to `/api/rating` from another website or a form elsewhere. (AC64.)
- R-D. A forged `pagePath` to create junk counter entries and grow storage. (AC64, AC34: only listed paths are counted, so the store is bounded by the number of pages times days.)
- R-E. Extra fields (such as free text or an identifier) smuggled into the rating body in the hope they are stored or emailed. (Strict JSON, unknown fields refused, stored keys asserted: AC63, AC64.)
- R-F. A rating value outside the three words, or markup in the value or path. (AC64.)
- R-G. The digest used as a way to put attacker text into the owner's email. (It contains only titles from the build's list and numbers: AC68.)
- R-H. Rating requests used to learn whether a path is valid or what the Worker's configuration is. (AC36, AC37.)
- R-I. A browser's remembered ratings read by another site. (`localStorage` is per site; nothing sensitive is held.)
- R-J. Re-identifying a person by joining a rating with a note. (Only the fuller form's optional `rating` line travels with a note, and it carries no more than the three words.)
- R-K. A shared cap or limiter, so that flooding ratings stops real notes. (A5: separate store and separate limiter; AC79.)
- R-L. A race that lets concurrent calls count past the daily cap, or send more than one alert. (A6: check and increment in one call; AC80.)
- R-M. Counts readable by anyone: through a reply, an extra route, another method, or the Durable Object's own fetch. (A7: fixed `{status}` replies, one route, no fetch; AC81.)
- R-N. Orphan paths, or an error message, leaking through the cron or the digest. (A8: pure `buildRatingDigest`, one orphan line with no path, fixed log line, no HTTP trigger; AC82.)
- R-O. A remembered rating sent with someone else's note on a shared device. (R15: only a rating chosen in this page view is attached, and it can be removed; AC84.)

**Release test list for the security-engineer.** Release is blocked until all of these pass or the owner accepts a named gap:
- every blocker's test: B1 (AC30 to AC32), B2 (AC33 to AC35), B3 (AC36, AC37, AC9), B4 (AC38, AC39), B5 (AC40), B6 (AC41);
- the extended input-abuse cases: oversize body, invalid and duplicate-key JSON, unknown fields, wrong types, each box at 999, 1,000 and 1,001 code points, emoji and combining marks, control and bidi characters, line breaks in role, encoded and look-alike paths, a full URL as the path, wrong and missing Origin, wrong `Sec-Fetch-Site`, `OPTIONS`, `GET` on the post route, other content types, forged and expired tickets (AC13, AC34, AC38, AC39, AC43, AC46);
- checks under `wrangler dev` (AC52): the 404 page, `/api/nope`, CSP still on static pages, no third-party requests;
- the classroom burst of 30 (AC53);
- the log check after one real send and one malformed request (AC54);
- the second-round amendments: A1 fail closed (AC30), A2 no error text in logs (AC40), A3 ticket timing (AC43), A4 kill switch survives a deploy (AC60), and the recommendations AC55 to AC59;
- the quick rating (AC61 to AC89): the abuse cases R-K shared cap or limiter (AC79), R-L cap race (AC80), R-M readable counts (AC81), R-N orphan paths or cron error text (AC82), and R-O a remembered rating sent with someone else's note (AC84), together with R-A to R-J; both kill switches (AC83); the preview pause (AC88); `/__scheduled` returning the site's 404 page with no mail sent; and the one-key `localStorage` snapshot (AC65);
- AC23 (no cookie or `localStorage`) and AC28 (one real note reaches the owner with the right title and link, sender details absent);
- the DPIA in place (AC41).

---

## 6. Out of scope

- Replies to the sender, or any way to contact them back (we collect no address on purpose).
- Accounts, logins, names, emails, phone numbers, school names as form fields.
- Storing, listing, searching or displaying feedback on the website; a dashboard; a database of notes.
- A no-JavaScript fallback (dropped: Q8).
- Public comments or ratings ("stars", "was this helpful") shown on the site, or showing other people's feedback. (The private quick rating of 3.6 is not shown to visitors, only counted for the owner.)
- Analytics of any kind, including counting form use (the quota counters exist only to enforce the cap). The one exception is the anonymous rating counts of 3.6, which hold only page, day and the three ratings, and no visits, clicks elsewhere, timings or identifiers.
- Any email per rating click, a live dashboard of ratings, charts, or showing rating counts on the site.
- Linking a rating to a person, a session or a note beyond the optional `rating` line in the fuller form's email.
- CAPTCHA or any third-party script (unless the architect requires it and the owner agrees).
- Attachments, screenshots, or automatic capture of the browser, device or answers the student gave in the book.
- Automatic detection or removal of personal details or offensive words (see Q4, Q12), and checking whether typed links are safe (they are only defanged).
- Translations.
- The main marketing pages, unless the owner says otherwise (Q7).
- Any change to answer checking, progress storage or the existing `localStorage` data.
- HTML email, reply-to, cc, bcc or custom email headers.

---

## 7. Open questions

**Decisions for the owner (new, from the architect's review)**

- **R1. Recipient address.** (a) A dedicated feedback alias, committed in `wrangler.json` as `destination_address` (recommended: it keeps your personal address out of the repo, and the alias can be turned off if it is spammed). (b) A `FEEDBACK_TO` secret holding any address, set by you in Cloudflare, so nothing is in git. Either way your personal address must not be in the repo. Which, and which alias?
- **R2. Onboarding the sending domain.** Sending from `mathscourses.uk` through Cloudflare needs the domain onboarded for email sending. That adds DNS records and may involve a DMARC policy as strict as `p=reject`, which could affect how mail from `[owner address, set as a secret]` is treated. The risk is to MX records: changing them on the main domain could stop the site's existing mail arriving. Recommended: send from a dedicated subdomain (for example `feedback.mathscourses.uk`) so the main domain's mail is untouched (AC57). After the DNS change, send a test mail to the existing mailbox and confirm it still arrives. DNS is yours (guardrails). Please check how your mail for that address is set up today, then make the DNS change yourself or tell me to prepare the exact records for you to review. I have not checked the live records.
- **Q18. Confirm the numbers.** Worldwide cap 60 notes an hour and 200 a UTC day; burst limit 20 a minute per address; ticket age 3 seconds to 2 hours; 1,000 code points per box; 16 KB body. One caution: a class of 30 sharing one address would hit the 20-a-minute limit (10 would be told to wait) and use half the hourly cap. Do these numbers suit how classes use the site? The cost and free-tier limits of the email route and the Durable Object are not known to me (see Q16).

**Settled by the owner's request or the architect's review (kept for the record)**

- **Q1. Email route.** Recommended: Cloudflare Email Service, a `send_email` binding on the Worker, sending to a verified destination address. This keeps everything inside Cloudflare, with no extra account or key; verifying the destination is an account setting only you can make. A third-party email service (API key as a Worker secret) is not recommended: it would add a new third party receiving children's free text. I have not checked current Cloudflare limits or price (Q16). Please confirm.
- **Q8. No-JavaScript fallback.** Answer: dropped. The form is hidden until its script starts.
- **Q17 (for the architect).** Settled in this revision: Worker plus assets with `run_worker_first: ["/api/*"]`; per-address limit via the rate-limit binding with an HMAC key, global limit via `FeedbackQuota`; signed ticket for time-to-submit; same-origin checks; destination in Worker configuration (R1). The architect re-checks on PASS.

**For the owner (still open)**

- **Q2.** Now covered by R1.
- **Q3. Who else, if anyone, may read these notes?** (A tutor assistant, a second author.) Affects the privacy wording and the DPIA.
- **Q4. When a child types personal details anyway:** warning only (proposed), or also a simple on-page check that blocks text that looks like an email address or phone number? The check would catch some but not all.
- **Q5. Confirm the reading of "auto-fills ... suggested prompts":** visible prompt labels over empty boxes (proposed) rather than text already typed in the boxes.
- **Q6. Answer-key pages** (teacher keys, noindex): include the form, or leave it off? And the recordings review page and hidden previews?
- **Q7. Main-site pages** (Home, Books, Contact...): leave without the form (proposed)?
- **Q9. Role picker:** keep "Student / Parent / Teacher / Rather not say"? Does it matter to you for under-13s that this is collected at all?
- **Q10.** Mostly answered by Q18; confirm.
- **Q11. Your own handling rule** for what arrives. Suggested: keep notes 90 days, delete at once any that contain a child's identifying details. Confirm, and it goes in the DPIA and the privacy wording.
- **Q12. Offensive messages:** accept that you may receive them, with no filtering (proposed)?
- **Q13. Legal check.** Do you want a legal or data-protection check of the wording and the under-13 position before release? I can't cite the requirements, so the spec makes no legal claim beyond what you stated (lawful basis: legitimate interests).
- **Q14. Privacy page wording** in 3.5: approve or edit. Also: should there be one site-wide privacy page, since none exists today?
- **Q15. Priority and schedule.** Where this sits against the rest of the backlog. No date is promised here.
- **Q16. Cost.** I don't know whether the email route or the Durable Object has a cost or free-tier limit at your expected volume. Needs the architect's check and your approval for any spend.
- **DPIA (B6).** Drafted in `docs/dpia-page-feedback.md` (3 Dec 2026). You complete the open items and sign it before release (AC41). It has a safeguarding question for you (its section 8).

**Quick rating (3.6): for the owner**

- **Q19. Digest frequency.** One email a day, or one a week? (A daily one is more current but more mail; a weekly one is easier to act on. Your call. The cron has exactly one schedule, AC50.)
- **Q20. Digest content.** (a) What does "worst-rated first" mean: most Unhappy clicks, or the highest share Unhappy with a minimum number of ratings (so one click on a quiet page doesn't top the list)? I suggest the second, with a minimum you choose. (b) Send nothing when there were no ratings (proposed), or a one-line "no ratings"? (c) Include only the worst N pages, or all rated pages?
- **Q21. Once per page per browser.** (a) Remember it on the device in a separate `localStorage` key `mc-page-rating-v1`, with a plain mention in the privacy wording (recommended; AC23 then allows that one key), or (b) store nothing, so the only brakes are the rate limits? Either way it is not a strong control. I cannot say whether remembering this on the device needs any treatment under cookie or similar-technology rules; I have not checked, so you may want advice (Q13). I also assumed the key is not cleared or read by the book's existing progress code.
- **Q22. How long to keep rating counts.** Still open. Suggest the same 90 days as notes, then delete, or keep them as a longer history of how each page is rated? They hold no personal data, so either is possible. I don't know the storage cost (Q16). The daily purge (R18, AC86) deletes rows older than whatever you choose; I have not set a figure.
- **Q23. Numbers.** Recorded as starting defaults you may change (A10), never to be left unset: 1 KB body limit; ratings burst limit 60 per 60 seconds per address key; daily cap of 2,000 counted ratings per UTC day; one cap alert per UTC day. These came from the architect's review; I can't say how they match real classroom use. Please confirm or change them.
- **Q24. How strict on inflation?** Answered (R20): no signed ticket for ratings. Determined people with many addresses can skew a page within the cap, and the digest says the counts are indicative. Confirm.
- **Q25. Should a click open the form?** Recommended answer (R16): **no**. The faces count the click, focus stays on the button, thanks is announced, and a "Tell us more" button opens the form. This changes your own idea (auto-open), so it needs your confirmation. The reasons are that a form opening after a quick click disturbs keyboard and screen-reader users and can nudge a child into writing something they did not mean to.
- **R19 (kill switch for ratings).** Adopted: a separate `RATING_ENABLED` secret pauses ratings and the digest only; missing means paused. Nothing needed from you beyond setting it in Cloudflare when the feature is built.
- **R21 (WAF rule, for the owner).** Recommended: add a Cloudflare WAF rate-limit rule on `/api/*`, in front of the Worker. It is an account setting, so it is yours to make (guardrails). I have not checked what your plan allows, or its cost. The Worker also keeps an in-memory "cap full today" flag in each isolate (AC87).
- **Q26. Face designs and wording.** The three icons and labels need a design pass from the `ux-designer`; the words "Happy / Not sure / Unhappy" are yours. Confirm.
- **Q27. Which pages.** Follow the form's answer to Q6 (answer-key pages, recordings review, hidden previews) and Q7 (main-site pages)?

**For the client:** none. This is the owner's own site.

---

## Related

- `docs/dpia-page-feedback.md`: the draft data protection impact assessment (AC41).
- `CLAUDE.md` (repo): children's data rule, privacy rules, accessibility rules, per-course test gate.
- `docs/book-authoring.md`: "Privacy and accessibility rules".
- `public/_headers`: current Content-Security-Policy (`connect-src 'self'`, `form-action 'self'`, `script-src 'self'`). Does not cover Worker-generated responses.
- `docs/backlog.md`: "Next: page feedback form".
