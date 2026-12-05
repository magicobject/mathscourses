# Data protection impact assessment (DPIA): "Tell us about this page" feedback form and quick rating

Status: DRAFT for to complete and sign. Prepared 3 Dec 2026 by the business analyst. Nothing described here is built yet.

Spec this assesses: `docs/specs/page-feedback-form.md` (security-architect PASS, round 2, 3 Dec 2026). The quick rating (spec section 3.6, AC61 onwards) is a proposed addition. The security-architect PASSED it in round 3 (3 Dec 2026), subject to amendments A5 to A10, which are now written into the spec. It is included here so this one assessment covers both. If the owner drops the quick rating, delete the lines marked "(rating)".

How to use this document. Plain English throughout. Every fact I could not check is marked **[Owner to confirm]**. Where the document says "to complete", only you can fill it in. This follows the structure of the ICO's DPIA template. I have not copied the ICO's wording or cited its guidance by clause, and I have not given legal advice. Section 9 lists what to confirm before you sign.

Release rule (spec AC41): the feedback form is not released until this is signed.

---

## 1. Do we need a DPIA?

The site is a free maths-teaching site that children, including under-13s, use. The form lets anyone type free text. Children may type personal details even though we ask them not to. Because the audience includes children and the text is unstructured, it is sensible to do a DPIA rather than argue it is not needed. The ICO's Children's code also expects a DPIA for services likely to be used by children (the standard is titled "Data protection impact assessments").

Decision: do the DPIA. **[Owner to confirm]**

---

## 2. What the processing is

### 2.1 Who is responsible
- **Controller** (who decides why and how the data is used): **[Owner to confirm: is it the company that runs the site, mathscourses, or the owner personally?]** Everything below says "the controller" until this is settled.
- **ICO data protection fee / registration:** **[Owner to confirm whether the controller is registered or exempt, and the reference number if registered.]**
- **Processor** (handles data on the controller's behalf): Cloudflare, which hosts the site and runs the Worker that passes the note on. **[Owner to confirm: the Cloudflare data processing agreement (DPA) is accepted in the account, and its date.]**
- **Mailbox provider** (where our inbox lives): **[Owner to confirm who, and whether they act as a processor under their own terms.]**
- Data protection officer: **[Owner to confirm whether one is required or appointed.]**

### 2.2 What happens, step by step
1. A visitor on a course page opens a small box called "Tell us about this page" and types in up to three free-text boxes (what they like, what is wrong or confusing, how to improve). They can also say whether they are a student, parent, teacher or "rather not say".
2. (rating) Before or instead of that, they can click one of three buttons, Happy, Not sure or Unhappy. That click sends only the page's path and the rating.
3. The browser sends the note to the site's own server (a Cloudflare Worker). The browser sends only the page path, never a page title or full address.
4. The Worker checks the request, uses the sender's internet (IP) address for a moment to count bursts (see 2.4), and emails the note to the owner.
5. The Worker keeps no copy of the note. The only copy is the email in our inbox.
6. (rating) For a rating click, the Worker adds one to an anonymous count for that page and that day. The owner gets a short digest email of the counts.

### 2.3 What data is involved

| Data | Where it comes from | Personal data? | Where it goes | How long |
|---|---|---|---|---|
| The three free-text boxes | Typed by the visitor | **Not asked for, but may contain it** (a name, a school, a phone number, a health detail, a worry) | Email to our inbox only | 90 days, or deleted at once if it identifies a child (section 6) **[Owner to confirm]** |
| Role (student, parent, teacher, rather not say) | Chosen by the visitor | On its own, no. Together with the text it could help identify someone | In the email | As above |
| Page path and title | The page, checked against the build's list | No | In the email | As above |
| Time received | The server | No | In the email | As above |
| IP address | Sent automatically by the browser with any request | **Yes** (it can identify a household) | Used for a moment to make a rate-limit key (an HMAC, a one-way keyed scramble, mixed with the UTC date). The address itself is never stored, logged or emailed | The key lives only as long as the rate limiter's counting window (seconds to a minute) **[Owner to confirm with the security-engineer once built]** |
| Rating click: page path and rating (rating) | The page | No. No IP address, no identity, no cookie is stored with it | Counted per page per day in the Worker's own storage, and a digest email to the owner | 1 month (31 days), then deleted by the daily clean-up; one digest email a day (decision, 3 Dec 2026) |
| Per-browser "already rated" memory (rating) | The visitor's own browser, in `localStorage` | Stays on the device; never sent | The visitor's device | Until the visitor clears their browser data |
| Worldwide counters (hour and day counts, one alert flag) | The server | No | The Worker's `FeedbackQuota` store | Rolls over hourly and daily |

We do **not** collect: names, email addresses, phone numbers, schools, accounts, cookies, analytics, browser or device details, or location. The Worker's logs hold only a fixed line `{outcome, status, errorCode}` (AC40).

### 2.4 The IP address
An IP address is personal data. We use it only to stop one place flooding the form. It is turned into a keyed hash (HMAC) with a secret and the UTC date, handed to Cloudflare's rate limiter, and never stored, logged, emailed or put in the counter store (AC42). Because the hash changes every day and the secret is held only in Cloudflare, the key cannot be turned back into an address by anyone outside the account. Cloudflare itself sees IP addresses of every visitor as the host of the site, whatever we do. **[Owner to confirm: what Cloudflare keeps in its own network logs is outside our control and is covered by its DPA and privacy information.]**

### 2.5 Nature of the processing
Collected directly from the visitor, one note at a time. Not combined with any other data. No profiling, no automated decisions, no tracking across pages or visits. The note is read by one person (the owner) **[Owner to confirm; Q3 in the spec asks whether anyone else may read them]**. No notes are published or shared.

### 2.6 Scope
- Who: anyone on the internet who uses a course page: students (including under 13), parents, teachers.
- How many: unknown. **[Owner to confirm an expected volume.]** The worldwide cap limits it to 60 notes an hour and 200 a day (numbers to be confirmed, spec Q18).
- Special category data (such as health) or data about criminal matters: **not collected on purpose**, but a free-text box cannot rule it out, which is why the delete-at-once rule matters.
- Geography: UK visitors mainly **[Owner to confirm]**. Cloudflare may process data outside the UK (see risk 5).

### 2.7 Context
- A free maths site for children and teenagers, trusted by parents and schools. People would not expect a maths site to collect personal data, and the site has until now sent nothing anywhere (the privacy statements on the parents pages say so, and will be updated: AC22).
- Under-13s will use it, often at school or home on shared or family devices. They cannot be expected to read long notices.
- Classroom context (added 4 Dec 2026): a pupil may use the site on a school computer, with a teacher or other pupils close by, and may be tempted to write about what is happening at school or at home. The form therefore says in three short lines what not to write, where the note goes, and who to tell if something is worrying them (a trusted grown-up; Childline is named in plain text, with no link or number, because the site makes no external links). The site cannot see who is at the keyboard, so none of this relies on knowing the user is a child.
- There are no accounts, so we cannot verify age and cannot ask a parent. The design therefore collects as little as possible rather than relying on consent.
- Public concern about children's data is high. The site's own promise is "no accounts, no analytics, nothing sent anywhere", and this feature is the first exception, so the wording matters.

### 2.8 Purposes
To learn which pages are wrong, confusing or liked, so the owner can fix and improve them for learners. The note is read for that purpose and for no other (not marketing, not profiling, not sharing). (rating) To see at a glance which pages people are happiest and unhappiest with.

---

## 3. Consultation

- Security-architect review of the design: done (PASS, round 2, 3 Dec 2026 for the form; PASS, round 3, 3 Dec 2026 for the quick rating, subject to A5 to A10, now in the spec).
- Security-engineer check before release: pending.
- Children, parents or teachers asked for their views: **[Owner to decide whether to ask a few parents or teachers to read the privacy wording and the form before release; the ICO's code expects the views of children and parents to be considered where practical.]**
- Legal or data-protection adviser: **[Owner to decide; spec Q13.]**

---

## 4. Necessity and proportionality

### 4.1 Lawful basis
**Legitimate interests** (as you stated for the spec). Consent is not used, because we cannot verify who a child is or ask a parent. **[Owner to confirm the basis.]**

If special category data happens to arrive, no extra basis is claimed, because we do not ask for it; the answer is to delete it (section 6).

### 4.2 Legitimate interests assessment (three questions)

**Purpose: is there a real interest?** Yes. The owner needs to hear about errors in answers, unclear explanations and broken figures on a children's maths site. Wrong maths harms learners. Positive feedback shows what works. The interest is genuine and not just commercial: the site is free.

**Necessity: is this needed, and is there a less intrusive way?**
- The least intrusive alternative is the current route: a visitor finds the owner's address and writes from their own email. That is more intrusive for a child (it exposes their own email address and name), and few people would do it, so errors go unreported.
- The design takes the minimum: no name, address or account; no storage on the server; nothing sent except the note, the role and the page path; the sender's address is used only briefly as a one-way key.
- Could we get the benefit without free text? Partly, which is exactly what the quick rating does (counts only, no personal data) (rating). Free text is still needed to say what is wrong. It is optional, and children are told not to type personal details.

**Balance: do the individual's interests override ours?**
- Reasonable expectation: a visitor who opens a box labelled "Tell us about this page" and presses Send expects the note to go to the site's author. They would not expect it to be published or used for anything else, and it is not.
- Impact on the individual: low if the note holds no personal details. Higher if a child types their name, school or a worry. The mitigations are the warning on the form, no storage on the site, delete-at-once, a short retention period and a single reader.
- Vulnerability: the users include children, who are a vulnerable group. This pushes the balance towards caution, which is why the design has no accounts, no tracking, no reply channel and a fixed, short retention.
- Can people object or opt out? Yes: they can simply not use the box. Nothing is required to use the site.

Outcome: legitimate interests is a reasonable basis **provided** the mitigations in section 6 are built and tested and the privacy wording is accurate. **[Owner to confirm and sign off. Consider a legal check, spec Q13.]**

### 4.3 Data minimisation and other principles
- Fields: only free text, role, page path (AC5).
- Accuracy: not relevant to the purpose beyond what the visitor typed.
- Storage limitation: 90 days in the inbox, then deleted; nothing on the site (AC19).
- Security: see section 6.
- Transparency: privacy wording on every course page (section 7).
- Individual rights (access, erasure and so on): see risk 7. We cannot identify the sender of a note, so we cannot match a request to a note unless the person can describe it. That is a known limit of an anonymous design and is accepted. **[Owner to confirm how a request would be handled.]**

### 4.4 International transfers
Cloudflare is a global provider. **[Owner to confirm: where Cloudflare processes Worker requests and email for this account, and what transfer mechanism its DPA relies on. I have not checked.]**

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

"AC" numbers are acceptance criteria in `docs/specs/page-feedback-form.md`.

| # | Measures | Spec reference | Residual risk | Accepted? |
|---|---|---|---|---|
| 1 | The form says in plain words not to type name, school or contact details. No field exists for them. The server stores nothing; the only copy is the email. The owner deletes at once any note that identifies a child. Typed links are defanged. The personal-details screen (section 6b) now refuses a note that looks as if it holds an email address, phone number, postcode, street address, user name, school name or a self-naming phrase. | AC5, AC16, AC19, AC47; spec 3.2 | Low to Medium (a child may still type it; we then delete) | to complete |
| 2 | **Open question for the owner** (section 8). Measures that can be built now: the form says "we can't reply" and points to a trusted adult and a children's helpline (wording to be agreed); the form collects no identity so no one is wrongly told we know who they are; the owner has a written rule for what he does if one arrives. | Not yet in the spec. Needs a new AC once the owner decides. | Cannot be removed: an anonymous box can never help the sender. Reduced by the wording and a handling rule | to complete |
| 3 | IP used only as an HMAC key with the UTC date and a secret held in Cloudflare; never stored, logged, emailed or put in the counter store. One fixed log line with no IP. | AC40, AC42, AC32, AC37 | Low | to complete |
| 4 | Email is plain text, fixed sender and recipient, no sender data in it. The owner handles it under section 6a below. Mailbox protected by a strong password and two-step sign-in **[Owner to confirm]**. No forwarding rules or shared access. | AC16, AC47; spec 5 | Low to Medium (depends on the owner's mailbox practice) | to complete |
| 5 | Cloudflare is the processor under its DPA **[Owner to confirm]**. No third-party email service is used, so no extra company receives the notes (spec Q1). No KV, R2 or D1 store, so no notes stored at Cloudflare by us. Logging reduced to a fixed line. **[Owner to confirm what Cloudflare retains from its email service.]** | AC19, AC40 | Low | to complete |
| 6 | Retention rule (below) and a calendar reminder. Check each month, delete anything older than 90 days. | AC41 | Low | to complete |
| 7 | Privacy wording explains there is no way to find a note by person. If someone describes the page, role and date, the owner can search the inbox. **[Owner to confirm.]** | AC22, AC41 | Low | to complete |
| 8 | Short, plain wording at the form itself, in language a young child can follow (section 7), plus the fuller notice on the parents pages. | AC22, AC24 | Low | to complete |
| 9 | Every box is optional; the role is optional with "Rather not say" as default; no streaks, points, rewards or "you must" language; the form is collapsed by default and a rating click never opens it automatically (spec R16: a "Tell us more" button does that, if the person chooses); no pop-ups; nothing is required to use the site. The rating buttons are neutral and no choice is highlighted. | AC5, AC26; AC61 onwards (rating) | Low | to complete |
| 10 | Purpose stated in the privacy wording. The server has nowhere to keep notes, so there is nothing to reuse. The owner's own rule: notes are read to improve pages and for nothing else. | AC19; section 7 | Low | to complete |
| 11 | Notes reach one reader only. Nothing is displayed on the site. Accepted: no filtering (spec Q12). | spec Q12 | Low | to complete |
| 12 | (rating) Counts only, no personal data; same-origin and JSON-only checks, page path checked against the build's list, a burst limit, a daily write cap, fail closed, nothing logged. The digest says counts are indicative. | AC61 onwards (rating) | Low | to complete |

### 6b. The personal-details screen (a partial measure, added 4 Dec 2026)

The form is **designed not to collect personal data**; it cannot promise that none arrives. A screen in `worker/personal-details.mjs` is one measure toward the design goal, and it is deliberately described as partial.

- **What it does.** It looks at each of the three boxes for an email address (including "at gmail" spellings), a UK phone number, a UK postcode, a street address (house number, word, street word), phrases people use to say who or where they are ("my name is", "I live in", "my school is", "add me on", and similar), an at-sign handle, and a capitalised school, academy or college name. Text is normalised first (compatibility forms, hidden format characters and look-alike digits are folded away).
- **Reject, never redact.** A note that trips the screen is not sent. The page tells the pupil what kind of thing it looks like ("It looks like there's a phone number in your note. Please take it out and press Send again.") and keeps their words in the box. Nothing is cut out of a note and sent on, because a partly redacted note can still identify someone.
- **Two checks, one source.** The page and the Worker use the same file (the build copies it to `public/js/personal-details.mjs`), so they cannot disagree. The Worker re-checks every note after the ticket and honeypot checks and answers `422 {"status":"personal-details"}`; it sends nothing, and logs only the fixed error code `personal-details`. It never echoes or logs the matched text.
- **What it cannot do.** It has no list of first names, so "Sam" alone passes; it cannot spot a description of a person ("the girl who sits next to me"), a name in a language or spelling it does not expect, or details split across boxes. A determined or careless person can get something through. This is why the privacy page says plainly that a typed note might still contain personal data, and why the owner's rule of deleting such a note as soon as it is read stays.
- **False alarms.** Ordinary maths and school words ("x^2 + 7x + 12", "0.7123456789", "07:30", "(3, -2)", "Year 9", "mark scheme", "secondary school") are tested to pass. The rules were tuned to keep false alarms low in a maths course (no "my number", "I go to" or "call me" rule; "I live in" only counts before a capitalised word; spaced single digits and measurements such as "5cm" pass). A few unusual phrasings may still be refused; the pupil is asked to reword and the cost is small.
- **Other technical measures in the same change.** The textareas turn off the browser's remembered text (`autocomplete="off"`); a remembered rating is not shown as pressed until the pupil clicks; the "Received" line in the body of the email is cut to the hour. This is a small tidy-up only: every email still carries its exact date and time in its own headers, so the time of a note is not hidden; the rate-limit key is the existing short-lived HMAC and is never stored.
- **Owner decision still open: [Owner to decide whether this screen, as a partial measure, is enough for release, and to accept the residual risk in section 10.]**

### 6a. Retention and deletion (the owner's handling rule)

Retention: **90 days** from receipt **[Owner to confirm]**. A note that identifies a child, or contains any other personal detail beyond what the form asks, is deleted **at once**.

**What to do when a note identifies a child (or anyone), in order:**
1. Do not forward, copy, quote or reply to it. (There is no reply address anyway.)
2. Delete the email from the inbox.
3. Delete it again from Trash or Deleted Items, so it is permanently gone. **[Owner to confirm how your mailbox provider does a permanent delete, and how long it keeps deleted mail.]**
4. Check other places the email may have been copied: other devices and mail apps signed in to the same mailbox, folder rules, archive folders, any backup. **[Owner to confirm which exist.]**
5. Write a one-line entry in a deletion log: the date, the page title, and "identifying note deleted". Do not copy any of the text into the log. **[Owner to confirm where the log lives.]**
6. If the note raised a safeguarding concern, stop and read section 8 first. Deleting may not be the right first step.

**Monthly 90-day sweep:** once a month, search the feedback mailbox for mail older than 90 days (sender is the site's feedback address, subject starts "Feedback:") and delete them permanently, as in steps 2 and 3. Set a recurring calendar reminder. **[Owner to confirm the sender address and subject text once built. I have not written your address here and will not.]**

**On the site:** nothing to delete. The Worker keeps no notes. The only stored counters are the hour and day totals, which hold no personal data (AC32). (rating) The rating counts hold no personal data and are kept for 1 month (31 days); a daily clean-up deletes older rows (decision, 3 Dec 2026).

---

## 7. Privacy wording

Two versions: a short one at the form for children, and the fuller notice for parents and teachers. Both are drafts. **Outward-facing words need the owner's approval.** They must match the spec's section 3.5 and be updated if anything above changes.

**At the form (short, child-friendly):**
> "We read every note. Please don't type your name, your school, or any way to reach you. We can't reply. If something is wrong or you feel unsafe, tell a grown-up you trust."

**On the parents and teachers pages (fuller):**
> "Every course page has a box called 'Tell us about this page', and three faces you can click to say Happy, Not sure or Unhappy. If you use the box, the words you type, the name and address of the page, and whether you said you are a student, parent or teacher are sent to us by email. If you click a face, only the page and your choice are counted. We don't ask for your name or email, and we don't keep your note on this website: it goes to our inbox and nowhere else. Your device's internet address is used for a moment to stop spam and is not kept. Please don't type your name, school or contact details. If a note does contain someone's personal details, we delete it straight away. We keep notes for [90 days: owner to confirm]. The site uses Cloudflare to run. If you don't use the box or the faces, nothing is sent. Your device remembers which faces you clicked, so you can only click once on each page; that stays on your own device and is never sent anywhere. Your answers and progress in the books still stay on your own device. [Owner to add: who the controller is, how to contact the owner about your data, and how to complain to the ICO.]"

**Built (4 Dec 2026): one privacy page, `/privacy.html`.** It is linked from the form (the "What we keep" link) and from every page's footer, and the parents pages for KS2, KS3 and GCSE and the A-level how-to-use page point to it. It covers what the faces and the box collect, that the site is designed not to collect personal data but a typed note might contain some (deleted on reading), that Cloudflare hosts the site and sees IP addresses and a mailbox provider stores the emailed notes, the brief HMAC rate-limit key, that progress stays on the device, how long things are kept, and the ICO (named as text, not linked). The old line "it goes to our inbox and nowhere else" was removed everywhere. The controller line and the contact route are left as marked placeholders (`[CONTROLLER WORDING - owner to decide]` and `[CONTACT ROUTE - owner to decide]`); the build fails if `SITE_IS_LIVE` is true while either is still there.

Notes:
- The controller's name and a contact route are required in a real privacy notice. I have left them blank because I do not know the answer. **[Owner to confirm]**
- A claim that nothing is kept "on this website" needs the security-engineer's confirmation of what Cloudflare's own logs hold (AC54).
- Whether the "remembers that you rated this page" entry on the device needs any wording or legal treatment under cookie and similar-technology rules: **[Owner to confirm; I cannot cite this. See spec Q21.]**

---

## 8. Safeguarding: a question for the owner

A child might type something in the box that shows they or someone else is at risk of harm. The design makes this hard to act on: there is no name, no address, no way to reply, and the Worker keeps nothing. I do not know your safeguarding position, so I have not written a procedure. Please decide:

1. **Do you have safeguarding training or a designated safeguarding lead role in connection with this site?** **[Owner to confirm]**
2. **What do you do if a note discloses a concern?** For example: does the note have enough detail (a school, a name, a place) to pass to someone who can act, such as a school's safeguarding lead or the police? Who would you pass it to? **[Owner to decide]**
3. **Does that override the delete-at-once rule?** If you must keep or pass on a note, the 90-day and delete-at-once rules need an exception, written down, with who may see it and how long it is kept. **[Owner to decide]**
4. **Should the form include a short signpost** to a trusted adult and to a children's helpline such as Childline, on the form itself? Please confirm the exact wording and contact details yourself; I have not put a phone number in because I cannot check it. **[Owner to decide]**
5. **How quickly would you see such a note?** An inbox checked weekly is a long delay for something urgent. Options: a daily check, or a subject-line flag (not possible without automatic detection, which the spec leaves out). **[Owner to decide]**
6. **Do you want a safeguarding or legal adviser to look at this before release?** **[Owner to decide]**

Until you decide, this risk (risk 2) stays High and the DPIA should not be signed as complete.

---

## 9. ICO Children's code: standards that apply

The ICO's Age appropriate design code (the Children's code) has 15 standards. It is likely to apply to this site because it is an online service likely to be used by children **[Owner to confirm]**. I list the standards by title only. I have not quoted them or given clause numbers, and I have not checked the current text, so please read the standards on the ICO site against each line.

| Standard (by title) | How the design answers it | Spec reference |
|---|---|---|
| Best interests of the child | Collect almost nothing, no tracking, no accounts, no reply channel, short retention. | Whole design |
| Data protection impact assessments | This document. | AC41 |
| Age appropriate application | We cannot tell who is under 13, so the design treats every user as a child. | Whole design |
| Transparency | Plain wording at the form and on the parents pages. Needs checking for a young reader. | AC22; section 7 |
| Detrimental use of data | Notes are used only to fix and improve pages. | AC19; section 2.8 |
| Policies and community standards | The privacy wording and the owner's handling rule are what we promise. We must follow them. | Section 6a; AC41 |
| Default settings | Role defaults to "Rather not say"; every box optional; nothing sent until the child presses Send; collapsed by default. | AC5, AC26 |
| Data minimisation | Only free text, role, page path. (rating) Only page path and rating. | AC5, AC16; AC61 onwards |
| Data sharing | Notes are not shared. Cloudflare acts as processor. No third party is added. | AC21; spec Q1 |
| Geolocation | Not used. The IP address is not used to work out a location. **[Owner to confirm]** | AC42 |
| Parental controls | Not applicable: no accounts, no monitoring. | n/a |
| Profiling | None. | Spec section 6 |
| Nudge techniques | The form and rating must not push a child to share more or to stay. | AC5; rating ACs |
| Connected toys and devices | Not applicable. | n/a |
| Online tools | Anonymous, so a child cannot easily ask to see or remove a note. The wording explains this, and a parent can describe the note. Risk 7. | Section 4.3 |

---

## 10. Overall residual risk and sign-off

Residual risk once every measure is built and tested: **Low to Medium**, except risk 2 (safeguarding), which stays **High** until the owner answers section 8. **[Owner to confirm.]**

If any residual risk stays High, the ICO's guidance is that you must consult the ICO before starting. **[Owner to confirm with the ICO's own guidance whether this applies.]**

| Item | Name and role | Date | Notes |
|---|---|---|---|
| Measures approved by | to complete | | |
| Residual risks approved by | to complete | | |
| Data protection officer advice (if any) | to complete | | |
| Consultation outcome | to complete | | |
| Security-architect review (design) | Round 2 PASS, 3 Dec 2026 (form). Round 3 PASS, 3 Dec 2026 (quick rating), subject to A5 to A10, now written into the spec. | 3 Dec 2026 | |
| Security-engineer release check | Pending | | |
| This DPIA will be reviewed | The owner to set a date: **[Owner to confirm]** | | |

Review again when: the retention period changes, anyone else may read notes, a new processor is added, the quick rating or the form changes what it collects, or a note is ever mishandled.

---

## 11. Facts I could not verify (collected)

1. Controller: the company that runs the site, mathscourses or the owner personally.
2. ICO fee registration, reference, or exemption.
3. Cloudflare DPA accepted, its date, and its transfer mechanism; where Cloudflare processes Worker requests and email; what Cloudflare retains from its email service and network logs.
4. Mailbox provider, whether it is a processor, how permanent deletion works, how long it keeps deleted mail, whether backups or other devices hold copies, and whether two-step sign-in is on.
5. Whether a data protection officer is required.
6. Expected volume, and the UK-mainly assumption.
7. Retention of 90 days and the delete-at-once rule (suggested in the spec, not yet decided).
8. The safeguarding position (section 8).
9. Whether the Children's code applies as I have assumed, and the current text of each standard.
10. Whether a "remembers I rated" entry on the device needs any treatment under cookie and similar-technology rules.
11. The rating counts' retention.
12. The privacy wording, controller name, contact route and ICO complaint line.

---

## 12. Addendum: the contact page (5 Dec 2026)

The contact page (`/contact.html`, `POST /api/contact`) is a second way for a visitor to send us words, so this assessment covers it too. Design: security-architect PASS with conditions C1 to C9. It collects a topic, a message, an optional reply address typed by the visitor, and the hour it arrived. It asks for no name, age, phone number or school. It is emailed to the controller named on the privacy page and stored nowhere on the site. It has its own go-live gate, so it sends nothing until the security-engineer release check passes.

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
