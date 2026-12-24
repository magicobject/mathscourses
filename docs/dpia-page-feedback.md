# Data protection impact assessment (DPIA): "Tell us about this page" feedback form and quick rating

Status: SIGNED by the owner, 7 Dec 2026. Pre-filled on 7 Dec 2026 from what the repo settles; the owner answered the seven questions on 7 Dec 2026 (next section). Once he signs section 10, and the security-engineer's release conditions are met, the form can go live (spec AC41). Prepared 3 Dec 2026 by the business analyst.

The form and the quick rating are now built and tested. The code gate (`FEEDBACK_SENDING_APPROVED` in `worker/sending-approved.mjs`) was opened on 7 Dec 2026 after the security-engineer's release check passed and this DPIA was signed. The form stays paused until the owner sets the Worker secrets (`CLAUDE.md`). The last owner steps are those secrets and onboarding `mathscourses.uk` for sending in Cloudflare Email (a DNS change that stays the owner's).

Spec this assesses: `docs/specs/page-feedback-form.md` (security-architect PASS, round 2, 3 Dec 2026). The quick rating (spec section 3.6, AC61 onwards) was PASSED in round 3 (3 Dec 2026), subject to amendments A5 to A10, which are written into the spec. It is included here so this one assessment covers both. If the owner drops the quick rating, delete the lines marked "(rating)".

How to read this document. Plain English throughout. Each filled-in fact has its source in brackets, for example "(privacy page, 5 Dec 2026)". A fact marked "(proposed)" is the draft's own suggestion and becomes decided when the owner signs. A fact marked **[Owner to decide: question N]** points to the list below. This follows the structure of the ICO's DPIA template. I have not copied the ICO's wording or cited its guidance by clause, and I have not given legal advice.

Release rule (spec AC41): the feedback form is not released until this is signed.

---

## The owner's answers (7 Dec 2026)

1. **Cloudflare:** yes. The data processing terms are accepted and the owner is content with where Cloudflare processes the data.
2. **Mailbox:** yes, agreed. Notes arrive in the same Gmail mailbox he replies from, two-step sign-in is on, and the deletion log is a private note kept outside this repo with no note text in it.
3. **Safeguarding:** information may be passed on to the police. The inbox is checked weekly. (See section 8 for how this is applied, and the open point on keeping the note.)
4. **Outside advice:** no. Nobody else reads this before release, and no data protection officer is appointed.
5. **Personal-details screen:** yes. It is enough for release, and the owner accepts what is left.
6. **Volume:** at most 200 notes a day (the cap). UK-mainly remains an assumption.
7. **Review:** in 12 months, by 7 Dec 2027.

The questions as they were asked are kept below for the record.

### The questions as asked


1. **Cloudflare.** Have you accepted Cloudflare's data processing terms in your account, and are you content with where it processes the site's data? (Cloudflare is the processor. I have not checked the account, the date, the processing locations or the transfer mechanism, and the repo does not say.) Suggested: none; this is a look in your Cloudflare account. *Sections 2.1, 2.4, 4.4, 6 (risk 5), 11.*
2. **Your mailbox.** Is the address that receives notes (the `FEEDBACK_TO` secret) the same Gmail mailbox you reply from? Is two-step sign-in on? Where will the deletion log live (section 6a, step 5)? Suggested for the log: a private note kept outside this repo, with no note text in it. *Sections 2.1, 6 (risk 4), 6a, 11.*
3. **If a note shows a child may be at risk.** What will you do, who would you pass it to, may you keep that one note despite the delete-at-once rule, and how often will you check the inbox? Until you answer, risk 2 stays High and this DPIA cannot be signed as complete. The repo gives no default. *Section 8 (items 1, 2, 3 and 5), risk 2, section 10.*
4. **Outside advice.** Do you want anyone to read this before release: a legal or data-protection adviser (spec Q13), a safeguarding adviser, a few parents or teachers? One answer settles whether a data protection officer is needed, whether the ICO's Children's code applies as assumed, whether the "remembers my rating" entry on the device needs any treatment, and whether the ICO must be consulted if a High risk remains. The repo gives no default. *Sections 2.1, 3, 7, 8 (item 6), 9, 10, 11.*
5. **The personal-details screen.** Is that screen, a partial measure that cannot catch everything, enough for release, and do you accept what is left (section 10)? Suggested: yes. The security-architect passed its design on 4 Dec 2026 and the privacy page says plainly that a note might still hold personal data. *Section 6b, risk 1, section 10.*
6. **Volume and place.** Roughly how many notes a week do you expect, and are visitors mostly in the UK? A guess is fine. The caps bound it at 200 notes a day whatever you answer. *Section 2.6.*
7. **When to review this.** What date should this DPIA next be reviewed? *Section 10.*

---

## 1. Do we need a DPIA?

The site is a free maths-teaching site that children, including under-13s, use. The form lets anyone type free text. Children may type personal details even though we ask them not to. Because the audience includes children and the text is unstructured, it is sensible to do a DPIA rather than argue it is not needed. The ICO's Children's code also expects a DPIA for services likely to be used by children (the standard is titled "Data protection impact assessments").

Decision: do the DPIA (proposed; confirmed by the owner's signature in section 10).

---

## 2. What the processing is

### 2.1 Who is responsible
- **Controller** (who decides why and how the data is used): the owner, as an individual. The privacy page names the controller (privacy page and `CLAUDE.md`, decision 5 Dec 2026). This document says "the controller" or "the owner".
- **ICO data protection fee / registration:** none due. The owner checked with the ICO: no fee is due yet, because the site is not trading and is not run for profit. Re-check if that ever changes, for example if anything is charged for (section 13, 5 Dec 2026). There is no registration number.
- **Processor** (handles data on the controller's behalf): Cloudflare, which hosts the site and runs the Worker that passes the note on (privacy page). **[Owner to decide: question 1]** for whether its data processing agreement (DPA) is accepted in the account, and its date.
- **Mailbox provider** (where our inbox lives): Gmail. Replies are sent from the owner's own Gmail address, and the role addresses forward to his mailbox (section 13, 5 Dec 2026). **[Owner to decide: question 2]** for whether the notes arrive in that same mailbox. Whether Google acts as a processor under its own terms: not checked.
- Data protection officer: **[Owner to decide: question 4]**.

### 2.2 What happens, step by step
1. A visitor on a course page or a lesson starter page opens a small box called "Tell us about this page" and types in up to three free-text boxes (what they like, what is wrong or confusing, how to improve). They can also say whether they are a student, parent, teacher or "rather not say".
2. (rating) Before or instead of that, they can click one of three buttons, Happy, Not sure or Unhappy. That click sends only the page's path and the rating. A click never opens the form by itself; a "Tell us more" button does, if the person chooses (owner decision, 3 Dec 2026, spec Q25 and R16).
3. The browser sends the note to the site's own server (a Cloudflare Worker). The browser sends only the page path, never a page title or full address.
4. The Worker checks the request, uses the sender's internet (IP) address for a moment to count bursts (see 2.4), and emails the note to the owner. The email goes from `feedback@mathscourses.uk` to an address held as a secret, so the owner's address is not in the repo (owner decisions R1 and R2, 3 Dec 2026).
5. The Worker keeps no copy of the note. The only copy is the email in our inbox.
6. (rating) For a rating click, the Worker adds one to an anonymous count for that page and that day. The owner gets a short digest email of the counts once a day (owner decision, 3 Dec 2026, spec Q19; `wrangler.json` cron `0 7 * * *`, so 07:00 UTC).

### 2.3 What data is involved

| Data | Where it comes from | Personal data? | Where it goes | How long |
|---|---|---|---|---|
| The three free-text boxes | Typed by the visitor | **Not asked for, but may contain it** (a name, a school, a phone number, a health detail, a worry) | Email to our inbox only | 90 days at most, or deleted as soon as it is read if it holds personal details (privacy page, 5 Dec 2026; section 6) |
| Role (student, parent, teacher, rather not say) | Chosen by the visitor | On its own, no. Together with the text it could help identify someone | In the email | As above |
| Page path and title | The page, checked against the build's list | No | In the email | As above |
| Time received | The server | No | In the email, cut to the hour in the body (every email also carries its exact time in its own headers) | As above |
| IP address | Sent automatically by the browser with any request | **Yes** (it can identify a household) | Used for a moment to make a rate-limit key (an HMAC, a one-way keyed scramble, mixed with the UTC date). The address itself is never stored, logged or emailed | The key lives only as long as the rate limiter's counting window: 10 seconds for notes, 60 seconds for ratings (`wrangler.json`). The security-engineer checks this once more at release (spec AC42, AC54) |
| Rating click: page path and rating (rating) | The page | No. No IP address, no identity, no cookie is stored with it | Counted per page per day in the Worker's own storage, and a digest email to the owner | 31 days, then deleted by the daily clean-up; one digest email a day (owner decisions, 3 Dec 2026; `worker/limits.mjs`) |
| Per-browser "already rated" memory (rating) | The visitor's own browser, in `localStorage`, under the one key `mc-page-rating-v1` | Stays on the device; never sent | The visitor's device | Until the visitor clears their browser data (spec Q21 option (a), built: `worker/limits.mjs`; privacy page) |
| Worldwide counters (hour and day counts, one alert flag) | The server | No | The Worker's `FeedbackQuota` store | Rolls over hourly and daily |

We do **not** collect: names, email addresses, phone numbers, schools, accounts, cookies, analytics, browser or device details, or location. The Worker's logs hold only a fixed line `{outcome, status, errorCode}` (AC40; `wrangler.json` turns invocation logs off).

### 2.4 The IP address
An IP address is personal data. We use it only to stop one place flooding the form. It is turned into a keyed hash (HMAC) with a secret and the UTC date, handed to Cloudflare's rate limiter, and never stored, logged, emailed or put in the counter store (AC42; privacy page, "Your internet address and spam"). Because the hash changes every day and the secret is held only in Cloudflare, the key cannot be turned back into an address by anyone outside the account. Cloudflare itself sees IP addresses of every visitor as the host of the site, whatever we do, and the privacy page says so. What Cloudflare keeps in its own network logs is outside our control and is covered by its DPA and privacy information. **[Owner to decide: question 1]**.

### 2.5 Nature of the processing
Collected directly from the visitor, one note at a time. Not combined with any other data. No profiling, no automated decisions, no tracking across pages or visits. The note is read by one person, the owner (privacy page: "the person who writes this site"). No notes are published or shared.

### 2.6 Scope
- Who: anyone on the internet who uses a course page or a lesson starter page: students (including under 13), parents, teachers.
- How many: unknown. **[Owner to decide: question 6]**. The worldwide cap limits it to 60 notes an hour and 200 a day. One address can send one note every 10 seconds (owner decision, Q18, 3 Dec 2026; `worker/limits.mjs`, `wrangler.json`). Known effect: pupils sharing one school address can send only one note per 10 seconds between them; the others are asked to wait and their text stays in the box.
- Special category data (such as health) or data about criminal matters: **not collected on purpose**, but a free-text box cannot rule it out, which is why the delete-as-soon-as-read rule matters.
- Geography: UK mainly is an assumption. **[Owner to decide: question 6]**. Cloudflare may process data outside the UK (see risk 5).

### 2.7 Context
- A free maths site for children and teenagers, trusted by parents and schools. People would not expect a maths site to collect personal data. The site's older promise was "nothing sent anywhere", and this feature is the first exception, so the wording matters. The privacy page and the parents pages have been updated and no longer say "nowhere else" (spec 3.5, built 4 Dec 2026).
- Under-13s will use it, often at school or home on shared or family devices. They cannot be expected to read long notices.
- Classroom context (added 4 Dec 2026): a pupil may use the site on a school computer, with a teacher or other pupils close by, and may be tempted to write about what is happening at school or at home. The form therefore says in three short lines what not to write, where the note goes, and who to tell if something is worrying them (a trusted grown-up; Childline is named in plain text, with no link or number, because the site makes no external links; AC97). The site cannot see who is at the keyboard, so none of this relies on knowing the user is a child.
- There are no accounts, so we cannot verify age and cannot ask a parent. The design therefore collects as little as possible rather than relying on consent.
- Public concern about children's data is high.

### 2.8 Purposes
To learn which pages are wrong, confusing or liked, so the owner can fix and improve them for learners. The note is read for that purpose and for no other (not marketing, not profiling, not sharing). (rating) To see at a glance which pages people are happiest and unhappiest with.

---

## 3. Consultation

- Security-architect review of the design: done (PASS, round 2, 3 Dec 2026 for the form; PASS, round 3, 3 Dec 2026 for the quick rating, subject to A5 to A10, now in the spec; PASS for the personal-details screen design, 4 Dec 2026).
- Security-engineer check before release: PASS, 7 Dec 2026 (after a first BLOCK the same day on two conditions, both cleared).
- Children, parents or teachers asked for their views, and a legal or data-protection adviser: **[Owner to decide: question 4]**. The ICO's code expects the views of children and parents to be considered where practical.

---

## 4. Necessity and proportionality

### 4.1 Lawful basis
**Legitimate interests** (as the owner stated for the spec: spec section 5, "Lawful basis and impact assessment (B6)"). The contact page uses the same basis for general messages (section 12). Consent is not used, because we cannot verify who a child is or ask a parent. The owner's signature in section 10 confirms the basis.

If special category data happens to arrive, no extra basis is claimed, because we do not ask for it; the answer is to delete it (section 6).

### 4.2 Legitimate interests assessment (three questions)

**Purpose: is there a real interest?** Yes. The owner needs to hear about errors in answers, unclear explanations and broken figures on a children's maths site. Wrong maths harms learners. Positive feedback shows what works. The interest is genuine and not just commercial: the site is free and is not run for profit (section 13).

**Necessity: is this needed, and is there a less intrusive way?**
- The least intrusive alternative is the contact page or the privacy address. That is more intrusive for a child (it asks them to give an email address, or to write from their own email, exposing their name), and few people would do it, so errors go unreported.
- The design takes the minimum: no name, address or account; no storage on the server; nothing sent except the note, the role and the page path; the sender's address is used only briefly as a one-way key.
- Could we get the benefit without free text? Partly, which is exactly what the quick rating does (counts only, no personal data) (rating). Free text is still needed to say what is wrong. It is optional, and children are told not to type personal details.

**Balance: do the individual's interests override ours?**
- Reasonable expectation: a visitor who opens a box labelled "Tell us about this page" and presses Send expects the note to go to the site's author. They would not expect it to be published or used for anything else, and it is not.
- Impact on the individual: low if the note holds no personal details. Higher if a child types their name, school or a worry. The mitigations are the warning on the form, the personal-details screen (6b), no storage on the site, delete-as-soon-as-read, a short retention period and a single reader.
- Vulnerability: the users include children, who are a vulnerable group. This pushes the balance towards caution, which is why the design has no accounts, no tracking, no reply channel and a fixed, short retention.
- Can people object or opt out? Yes: they can simply not use the box. Nothing is required to use the site.

Outcome: legitimate interests is a reasonable basis **provided** the mitigations in section 6 are built and tested and the privacy wording is accurate. The owner's signature in section 10 is the sign-off. A legal check is question 4.

### 4.3 Data minimisation and other principles
- Fields: only free text, role, page path (AC5), plus an optional rating chosen in the current page view (AC67).
- Accuracy: not relevant to the purpose beyond what the visitor typed.
- Storage limitation: 90 days in the inbox, then deleted; nothing on the site (AC19; privacy page).
- Security: see section 6.
- Transparency: one privacy page, `/privacy.html`, linked from the form and every footer (section 7).
- Individual rights (access, erasure and so on): the privacy page lists the rights and says a request can be made any way, that a parent or carer can make one for a child, and that the owner will check the information is about the person before telling them anything (privacy page, 5 Dec 2026). We cannot identify the sender of a note, so we cannot match a request to a note unless the person can describe it (page, role, rough date). Then the owner can search the inbox (proposed). That is a known limit of an anonymous design and is accepted. Requests and replies are kept 12 months after closing (section 12).

### 4.4 International transfers
Cloudflare is a global provider. Where it processes Worker requests and email for this account, and which transfer mechanism its DPA relies on, I have not checked and the repo does not say. **[Owner to decide: question 1]**.

---

## 5. Risks to individuals

Scoring. Likelihood: Remote, Possible, Probable. Severity: Minimal, Significant, Severe. Overall: Low, Medium, High. These are my first scores for the owner to challenge.

| # | Risk to the child or other person | Likelihood | Severity | Overall (before measures) |
|---|---|---|---|---|
| 1 | A child types their own or another person's name, school or contact details in a free-text box, and it reaches our inbox. | Possible | Significant | Medium |
| 2 | A child types something that discloses harm or a safeguarding concern (for example being hurt, or being at risk), and nobody can reply or help because the sender is anonymous. | Remote to Possible | Severe | High |
| 3 | The sender's IP address is exposed, kept, or used for something other than the rate limit. | Remote | Significant | Low |
| 4 | The email sits in our inbox, on several devices, in backups and in trash for longer than intended, is forwarded, or is seen by someone else (shared computer, stolen phone, compromised account). | Possible | Significant | Medium |
| 5 | Cloudflare (as processor) handles the notes, or the key, in a way that goes beyond our instructions, or transfers data internationally without protection. | Remote | Significant | Low |
| 6 | Notes are kept past 90 days, or an identifying note is not deleted promptly. | Possible | Significant | Medium |
| 7 | A parent or child asks to see or delete their note and we cannot find it, because notes are anonymous. | Possible | Minimal | Low |
| 8 | A child does not understand what happens to what they type, because the wording is too long or too complex. | Probable | Significant | Medium |
| 9 | The form or its prompts nudge a child to share more than they intended, or to feel they must use it. | Remote | Significant | Low |
| 10 | The note is used for a new purpose (marketing, sharing with others, profiling) later. | Remote | Significant | Low |
| 11 | Abusive or distressing text reaches the owner. (A wellbeing matter for the owner rather than a data-protection harm to the sender.) | Possible | Minimal | Low |
| 12 | (rating) Rating counts are inflated or corrupted so the owner makes poor decisions about a page, or a rating click is somehow tied to a person. | Possible | Minimal | Low |

---

## 6. Measures that reduce each risk

"AC" numbers are acceptance criteria in `docs/specs/page-feedback-form.md`. "Accepted?" is the owner's call at signing (section 10).

| # | Measures | Spec reference | Residual risk | Accepted? |
|---|---|---|---|---|
| 1 | The form says in plain words not to type name, school or contact details. No field exists for them. The server stores nothing; the only copy is the email. The owner deletes at once any note that identifies a child. Typed links are defanged. The personal-details screen (section 6b) refuses a note that looks as if it holds an email address, phone number, postcode, street address, user name, school name or a self-naming phrase. | AC5, AC16, AC19, AC47, AC90 to AC97; spec 3.2 | Low to Medium (a child may still type it; we then delete) | Owner to accept at signing (question 5) |
| 2 | **Open: question 3.** Built already: the form says "we can't reply" and tells a pupil to tell a trusted grown-up, naming Childline in plain text (AC97); the form collects no identity so no one is wrongly told we know who they are. Still needed from the owner: the written rule for what he does if one arrives (section 8). | AC97 for the form wording; the written rule is not yet in the spec and needs a new AC once the owner decides | Cannot be removed: an anonymous box can never help the sender. Reduced by the wording and a handling rule | Owner to accept once question 3 is answered |
| 3 | IP used only as an HMAC key with the UTC date and a secret held in Cloudflare; never stored, logged, emailed or put in the counter store. One fixed log line with no IP. | AC40, AC42, AC32, AC37 | Low | Owner to accept at signing |
| 4 | Email is plain text, fixed sender and recipient, no sender data in it. The owner handles it under section 6a below. No forwarding rules or shared access, and two-step sign-in on the mailbox: **[Owner to decide: question 2]**. | AC16, AC47; spec 5 | Low to Medium (depends on the owner's mailbox practice) | Owner to accept at signing |
| 5 | Cloudflare is the processor under its DPA (**question 1**). No third-party email service is used, so no extra company receives the notes (spec Q1; privacy page: "We use no one else"). No KV, R2 or D1 store, so no notes stored at Cloudflare by us (`wrangler.json`). Logging reduced to a fixed line. What Cloudflare retains from its email service: **question 1**. | AC19, AC40, AC50 | Low | Owner to accept at signing |
| 6 | Retention rule (below) and a monthly sweep with a recurring calendar reminder: delete anything older than 90 days. | AC41 | Low | Owner to accept at signing |
| 7 | The privacy page lists the rights and explains there is no way to find a note by person. If someone describes the page, role and date, the owner can search the inbox (proposed). Requests can also come through the contact page or the privacy address (section 13). | AC22, AC41; privacy page | Low | Owner to accept at signing |
| 8 | Short, plain wording at the form itself, in language a young child can follow (section 7), plus the fuller privacy page. | AC22, AC24, AC97 | Low | Owner to accept at signing |
| 9 | Every box is optional; the role is optional with "Rather not say" as default; no streaks, points, rewards or "you must" language; the form is collapsed by default and a rating click never opens it automatically (spec R16: a "Tell us more" button does that, if the person chooses; owner decision, 3 Dec 2026); no pop-ups; nothing is required to use the site. The rating buttons are neutral and no choice is highlighted. | AC5, AC26, AC85; AC61 onwards (rating) | Low | Owner to accept at signing |
| 10 | Purpose stated on the privacy page. The server has nowhere to keep notes, so there is nothing to reuse. The owner's own rule: notes are read to improve pages and for nothing else. | AC19; section 7 | Low | Owner to accept at signing |
| 11 | Notes reach one reader only. Nothing is displayed on the site. Accepted: no filtering (spec Q12, proposed). | spec Q12 | Low | Owner to accept at signing |
| 12 | (rating) Counts only, no personal data; same-origin and JSON-only checks, page path checked against the build's list, a burst limit (60 per 60 seconds per key), a daily write cap (2,000), fail closed, nothing logged. The digest says counts are indicative. | AC61 onwards (rating); `wrangler.json`, `worker/limits.mjs` | Low | Owner to accept at signing |

### 6b. The personal-details screen (a partial measure, added 4 Dec 2026)

The form is **designed not to collect personal data**; it cannot promise that none arrives. A screen in `worker/personal-details.mjs` is one measure toward the design goal, and it is deliberately described as partial.

- **What it does.** It looks at each of the three boxes for an email address (including "at gmail" spellings), a UK phone number, a UK postcode, a street address (house number, word, street word), phrases people use to say who or where they are ("my name is", "I live in", "my school is", "add me on", and similar), an at-sign handle, and a capitalised school, academy or college name. Text is normalised first (compatibility forms, hidden format characters and look-alike digits are folded away).
- **Reject, never redact.** A note that trips the screen is not sent. The page tells the pupil what kind of thing it looks like ("It looks like there's a phone number in your note. Please take it out and press Send again.") and keeps their words in the box. Nothing is cut out of a note and sent on, because a partly redacted note can still identify someone.
- **Two checks, one source.** The page and the Worker use the same file (the build copies it to `public/js/personal-details.mjs`), so they cannot disagree. The Worker re-checks every note after the ticket and honeypot checks and answers `422 {"status":"personal-details"}`; it sends nothing, and logs only the fixed error code `personal-details`. It never echoes or logs the matched text.
- **What it cannot do.** It has no list of first names, so "Sam" alone passes; it cannot spot a description of a person ("the girl who sits next to me"), a name in a language or spelling it does not expect, or details split across boxes. A determined or careless person can get something through. This is why the privacy page says plainly that a typed note might still contain personal data, and why the owner's rule of deleting such a note as soon as it is read stays.
- **False alarms.** Ordinary maths and school words ("x^2 + 7x + 12", "0.7123456789", "07:30", "(3, -2)", "Year 9", "mark scheme", "secondary school") are tested to pass. The rules were tuned to keep false alarms low in a maths course (no "my number", "I go to" or "call me" rule; "I live in" only counts before a capitalised word; spaced single digits and measurements such as "5cm" pass). A few unusual phrasings may still be refused; the pupil is asked to reword and the cost is small.
- **Other technical measures in the same change.** The textareas turn off the browser's remembered text (`autocomplete="off"`); a remembered rating is not shown as pressed until the pupil clicks; the "Received" line in the body of the email is cut to the hour. This is a small tidy-up only: every email still carries its exact date and time in its own headers, so the time of a note is not hidden; the rate-limit key is the existing short-lived HMAC and is never stored.
- **Owner decision still open: question 5** (is this partial measure enough for release, and does he accept the residual risk in section 10).

### 6a. Retention and deletion (the owner's handling rule)

Retention: **90 days at most** from receipt (privacy page, 5 Dec 2026). A note that identifies a child, or contains any other personal detail beyond what the form asks, is deleted **as soon as it is read** (privacy page).

**What to do when a note identifies a child (or anyone), in order:**
1. Do not forward, copy, quote or reply to it. (There is no reply address anyway.)
2. Delete the email from the inbox.
3. Delete it again from Trash, so it is permanently gone. How Gmail does a permanent delete and how long it keeps deleted mail: not checked, **[Owner to decide: question 2]**.
4. Check other places the email may have been copied: other devices and mail apps signed in to the same mailbox, folder rules, archive folders, any backup. Which exist: **question 2**.
5. Write a one-line entry in a deletion log: the date, the page title, and "identifying note deleted". Do not copy any of the text into the log. Where the log lives: **question 2**.
6. If the note raised a safeguarding concern, stop and read section 8 first. Deleting may not be the right first step.

**Monthly 90-day sweep:** once a month, search the feedback mailbox for mail older than 90 days (sender `feedback@mathscourses.uk`, owner decision R2, 3 Dec 2026; subject starts "Feedback:", `worker/email.ts`) and delete them permanently, as in steps 2 and 3. Set a recurring calendar reminder. The recipient address is a secret and is not written here.

**On the site:** nothing to delete. The Worker keeps no notes. The only stored counters are the hour and day totals, which hold no personal data (AC32). (rating) The rating counts hold no personal data and are kept for 31 days; a daily clean-up deletes older rows (owner decision, 3 Dec 2026).

---

## 7. Privacy wording

Two versions: a short one at the form for children, and the fuller notice on the privacy page. The fuller notice is built and live. **Outward-facing words need the owner's approval**, so the owner's signature in section 10 also approves them. They must match the spec's section 3.5 and be updated if anything above changes.

**At the form (short, child-friendly):**
> "We read every note. Please don't type your name, your school, or any way to reach you. We can't reply. If something is wrong or you feel unsafe, tell a grown-up you trust."

The built form opens with three plain lines on the same lines: what not to write; where the note goes, with a "What we keep" link; who to tell if worried, naming Childline in plain text (AC97, built 4 Dec 2026).

**Built: one privacy page, `/privacy.html`.** It is linked from the form (the "What we keep" link) and from every page's footer, and the parents pages for KS2, KS3 and GCSE and the A-level how-to-use page point to it. It covers what the faces and the box collect, that the site is designed not to collect personal data but a typed note might contain some (deleted on reading), that Cloudflare hosts the site and sees IP addresses and a mailbox provider stores the emailed notes, the brief HMAC rate-limit key, that progress and the remembered face stay on the device, how long things are kept (notes 90 days at most, face counts 31 days, contact messages 90 days or 12 months for a rights request), the rights people have, and how to complain to the ICO (named as text). The old line "it goes to our inbox and nowhere else" was removed everywhere.

The controller line and the contact route were placeholders on 4 Dec 2026. Both are now filled (`CLAUDE.md`, 5 Dec 2026): the page names the controller, and people can reach the owner through the contact page or the privacy address (section 13). The build fails if either placeholder comes back while the site is live.

Notes:
- A claim that nothing is kept "on this website" needs the security-engineer's confirmation of what Cloudflare's own logs hold (AC54). The privacy page's note-box line now follows the code gate (`{{FEEDBACK_STATUS}}`, filled at build time).
- Whether the "remembers that you rated this page" entry on the device needs any wording or legal treatment under cookie and similar-technology rules: I cannot cite this (spec Q21). The privacy page already mentions it in plain words. **[Owner to decide: question 4]**.

---

## 8. Safeguarding: a question for the owner

A child might type something in the box that shows they or someone else is at risk of harm. The design makes this hard to act on: there is no name, no address, no way to reply, and the Worker keeps nothing. I do not know the owner's safeguarding position, so I have not written a procedure. Please decide (all one answer, **question 3**, except where marked):

1. **Do you have safeguarding training or a designated safeguarding lead role in connection with this site?** **[Owner to decide: question 3]**
2. **What do you do if a note discloses a concern?** For example: does the note have enough detail (a school, a name, a place) to pass to someone who can act, such as a school's safeguarding lead or the police? Who would you pass it to? **[Owner to decide: question 3]**
3. **Does that override the delete-as-soon-as-read rule?** If you must keep or pass on a note, the 90-day and delete rules need an exception, written down, with who may see it and how long it is kept. **[Owner to decide: question 3]**
4. **Signpost on the form: settled.** The form tells a pupil to tell a trusted grown-up and names Childline in plain text, with no phone number or link (AC97, built 4 Dec 2026). The owner can still change the wording when he approves section 7.
5. **How quickly would you see such a note?** An inbox checked weekly is a long delay for something urgent. Options: a daily check, or a subject-line flag (not possible without automatic detection, which the spec leaves out). **[Owner to decide: question 3]**
6. **Do you want a safeguarding or legal adviser to look at this before release?** **[Owner to decide: question 4]**

**Owner's answer (7 Dec 2026):** information that shows a child may be at risk may be passed on to the police. The inbox is checked weekly. So:
- A note that discloses a concern is the one exception to the delete-at-once rule: it may be kept only as long as it takes to pass it to the police, then deleted, with a line in the deletion log (no note text).
- No adviser review before release (question 4).
- A weekly check means a concern could wait up to a week before anyone sees it. The form already tells a pupil to tell a trusted grown-up and names Childline, so the form is not presented as a way to get urgent help.

With this answer, risk 2 is reduced to **Medium** (proposed, confirmed by the owner's signature).

---

## 9. ICO Children's code: standards that apply

The ICO's Age appropriate design code (the Children's code) has 15 standards. It is likely to apply to this site because it is an online service likely to be used by children (the draft's assumption; **[Owner to decide: question 4]** for advice). I list the standards by title only. I have not quoted them or given clause numbers, and I have not checked the current text, so please read the standards on the ICO site against each line.

| Standard (by title) | How the design answers it | Spec reference |
|---|---|---|
| Best interests of the child | Collect almost nothing, no tracking, no accounts, no reply channel, short retention. | Whole design |
| Data protection impact assessments | This document. | AC41 |
| Age appropriate application | We cannot tell who is under 13, so the design treats every user as a child. | Whole design |
| Transparency | Plain wording at the form and on the privacy page. Needs checking for a young reader. | AC22, AC97; section 7 |
| Detrimental use of data | Notes are used only to fix and improve pages. | AC19; section 2.8 |
| Policies and community standards | The privacy wording and the owner's handling rule are what we promise. We must follow them. | Section 6a; AC41 |
| Default settings | Role defaults to "Rather not say"; every box optional; nothing sent until the child presses Send; collapsed by default. | AC5, AC26 |
| Data minimisation | Only free text, role, page path. (rating) Only page path and rating. | AC5, AC16; AC61 onwards |
| Data sharing | Notes are not shared. Cloudflare acts as processor. No third party is added. | AC21; spec Q1 |
| Geolocation | Not used. The IP address is used only as a short-lived rate-limit key and nothing in the Worker works out a location from it (checked: no location lookup in `worker/`). | AC42 |
| Parental controls | Not applicable: no accounts, no monitoring. | n/a |
| Profiling | None. | Spec section 6 |
| Nudge techniques | The form and rating must not push a child to share more or to stay. | AC5, AC85; rating ACs |
| Connected toys and devices | Not applicable. | n/a |
| Online tools | Anonymous, so a child cannot easily ask to see or remove a note. The privacy page explains the rights, and a parent can describe the note. Risk 7. | Section 4.3 |

---

## 10. Overall residual risk and sign-off

Residual risk once every measure is built and tested: **Low to Medium**, including risk 2 (safeguarding), now Medium on the owner's answer to question 3 (section 8). No residual risk is High.

If any residual risk stays High, the ICO's guidance is that you must consult the ICO before starting. None does, so no consultation is planned (owner's answer to question 4, 7 Dec 2026).

By signing, the owner confirms the items marked "(proposed)", the privacy wording in section 7, and the "Accepted?" column in section 6.

| Item | Name and role | Date | Notes |
|---|---|---|---|
| Measures approved by | The owner (controller), approved in chat | 7 Dec 2026 | |
| Residual risks approved by | The owner (controller), approved in chat | 7 Dec 2026 | |
| Data protection officer advice (if any) | None: no DPO appointed (question 4) | 7 Dec 2026 | |
| Consultation outcome | None sought (question 4) | 7 Dec 2026 | |
| Security-architect review (design) | Round 2 PASS, 3 Dec 2026 (form). Round 3 PASS, 3 Dec 2026 (quick rating), subject to A5 to A10, now written into the spec. Design PASS for the personal-details screen, 4 Dec 2026. | 3 and 4 Dec 2026 | |
| Security-engineer release check | BLOCK, 7 Dec 2026 (code passed; waited on this DPIA and the privacy line). PASS, 7 Dec 2026, on the go-live change. | 7 Dec 2026 | |
| This DPIA will be reviewed | By 7 Dec 2027 (question 7) | 7 Dec 2026 | |

Review again when: the retention period changes, anyone else may read notes, a new processor is added, the quick rating or the form changes what it collects, or a note is ever mishandled.

---

## 11. Facts I could not verify (collected)

What is left after the pre-fill. Each points to its question.

1. Cloudflare DPA accepted, its date, and its transfer mechanism; where Cloudflare processes Worker requests and email; what Cloudflare retains from its email service and network logs (question 1).
2. Whether Gmail acts as a processor, how permanent deletion works, how long it keeps deleted mail, whether backups or other devices hold copies, whether two-step sign-in is on, and where the deletion log lives (question 2).
3. The safeguarding position (question 3, section 8).
4. Whether a data protection officer is required, whether the Children's code applies as I have assumed and what the current text of each standard says, whether a "remembers I rated" entry on the device needs any treatment under cookie and similar-technology rules, and whether the ICO must be consulted if a High risk remains (question 4).
5. Expected volume and the UK-mainly assumption (question 6).

Settled from the repo since the first draft: the controller, the ICO fee, the mailbox provider's name, the 90-day retention, the 31-day rating retention, the privacy wording, the controller name and contact route, the ICO complaint line, the sender address, the rate limits and caps.

---

## 12. Addendum: the contact page (5 Dec 2026)

The contact page (`/contact.html`, `POST /api/contact`) is a second way for a visitor to send us words, so this assessment covers it too. Design: security-architect PASS with conditions C1 to C9. It collects a topic, a message, an optional reply address typed by the visitor, and the hour it arrived. It asks for no name, age, phone number or school. It is emailed to the controller named on the privacy page and stored nowhere on the site. It has its own go-live gate, so it sends nothing until the security-engineer release check passes. Since 24 Dec 2026 (owner decision) every page footer links to it as "Contact us"; before that it was reached from the privacy page. The fields, processing and limits are unchanged, but more visitors, children among them, may find it, so more messages may arrive.

Lawful basis: Article 6(1)(c) for a request about the sender's own information (a rights request); Article 6(1)(f) for any other message. Retention: general messages 90 days after the last message either way; rights requests and our replies 12 months after closing.

### Handling rule (condition C7)

1. A message is never attributed or quoted outside the inbox: not on the site, in a changelog, in a pull request or to a third party.
2. Assume the reply address may belong to someone other than the sender (it is typed and never checked) and that a stranger may read any reply. So the first reply contains no personal data: no name, no detail of the message beyond the topic, nothing from our records.
3. Disclose or change information about a person only after verifying that they are that person, using something that does not travel in the same email thread. If it cannot be verified, say so and disclose nothing.
4. A message from or about a child that raises a safeguarding worry is dealt with under section 8, not by the steps above.
5. Keep to the retention periods above, and delete a message that holds personal details we did not need as soon as it is read.


## 13. Owner decisions, 5 Dec 2026
- **ICO data protection fee:** the owner checked with the ICO: no fee is due yet, because the site is not trading and is not run for profit. Re-check if that ever changes (for example if anything is charged for).
- **Role addresses:** `privacy@mathscourses.uk`, `security@mathscourses.uk` and `contact@mathscourses.uk` forward to the owner's mailbox (Cloudflare Email Routing). `privacy@` is on the privacy page as a second route besides the contact page (joined up by `public/js/main.js`, never whole in the page source); `security@` is in `/.well-known/security.txt` (renew its `Expires` line within a year; a test fails a month before).
- **Replies (accepted risk, owner decision 5 Dec 2026):** there is no domain mailbox, so replies are sent from the owner's own Gmail address. Condition C1 (a reply never reveals the owner's personal address) is therefore **not met for replies**, and the owner accepts that: anyone who gets a reply learns that address, and Gmail may show the owner's name and photo. The code side of C1 still holds (the Worker never sets a reply-to and never emails a visitor). Rules that keep the risk small:
  - Never reply from the address on the other tuition site; that would link the two sites directly.
  - Reply only when a reply is needed (a rights request, a real question). Most notes need none.
  - The first reply contains no personal data (section 12), and assumes a stranger may read it.
  - Revisit if replies become frequent, or if a reply is ever misused: a Gmail "Send mail as" alias for `contact@mathscourses.uk` through a free SMTP relay would fix it without a mailbox.

## 14. Addendum: lesson starter pages (13 Dec 2026)
The faces and the "Tell us about this page" box are added to each lesson starter page (`/starters/1.html` to `/starters/365.html`; not the starters index), labelled "Lesson starters" in the email and digest. Starters are shown by teachers to a class and browsed by students aged 11 to 14, an audience this assessment already covers. Nothing else changes: the same fields, Worker, screen, worldwide caps (still at most 200 notes a day), recipient, processor and retention. None of the section 10 review triggers is met. Classroom use: the form is collapsed by default and hidden while a starter is presented full screen, and the arrow keys that move between starters do nothing inside the form. Some starters name historical colleges and academies (for example Girton College, the Norwegian Academy); a note that repeats such a name is refused as a school name and the pupil is asked to reword. This is accepted, and no exception is added, because an exception for a college name would let a real school's name through (pinned in `test-unit/personal-details.test.mjs`). Security-architect design PASS, 13 Dec 2026.

## 15. Addendum: "Explain the idea" notes (23 Dec 2026)
The GCSE topic pages gain an "Explain the idea" box where a student may type notes. The notes are kept only in the browser's local storage, in their own key (`mc-gcse-notes-v1`), and are never sent to the site or anyone else, so this addendum records no new data received and no new DPIA is needed. Design and review: `docs/explain-the-idea-design.md` (security-architect, 23 Dec 2026: spellcheck off, a separate key, a warning beside the box and a per-note delete button). A "My notes" page or printing would need its own review.
