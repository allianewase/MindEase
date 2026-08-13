# 05 — Privacy posture, consent, and the disclaimers

Type: grilling
Status: resolved
Blocked by: —

## Question

What does MindEase promise its users about their data, what does it tell them it is *not*, and what does a student actually agree to at signup?

G10 already removed free text and clinical notes, which is most of the risk. What remains is the part that is written rather than coded, and it is the part that most student projects skip.

**The "this is not an emergency service" disclaimer.** NFR6 requires it. Where does it appear — signup only, or persistently on the crisis page and the booking confirmation? What does it actually say, in plain language a distressed 19-year-old reads correctly on the first pass?

**Confidentiality — the honest version.** A student booking a session will assume the conversation is private. What can MindEase truthfully promise? The counselor sees the student's name, email, chosen topic, and urgent flag. The admin sees accounts. You, the developer, can read the production database. That last one is true of every student project and is almost never disclosed. Decide whether to disclose it.

**What is stored and for how long.** Bookings accumulate. Is there a retention period, can a student delete their account, and does deleting an account delete the counselor's record that a session happened? These pull in opposite directions and the tension needs a decided answer, not a default.

**NFR15 claims GDPR compliance.** Decide whether v1 genuinely claims that or whether SRS v1.2 downgrades it to "designed with GDPR principles in mind" — which is defensible and true, where the original claim is neither. Rwanda's own Data Protection Law (No. 058/2021) is the more relevant instrument and is worth naming instead.

**SRS §5.5 says under-18s need parental consent.** ALU students are typically 18+, but not always. Decide: an age attestation at signup, a hard 18+ requirement, or explicitly documented as out of scope with a reason.

**Terms and privacy policy.** Real pages with real text, a checkbox with nothing behind it, or no checkbox at all? A checkbox linking to a page that doesn't exist is the worst of the three.

## Notes

The output is written copy, not just decisions — the disclaimer text, the consent text, and the confidentiality statement, ready to drop into screens. Ticket 07 will need to know where each one lives.

This ticket is where the difference between "a student project about mental health" and "a project that took mental health seriously" is actually visible to a marker.

## Answer

Resolved 2026-08-13. Agent-decided under delegation. **Deliverable is copy, ready to drop into screens** — ticket 07 places it.

### The legal instrument is Rwandan, not European

Verified: **Law N° 058/2021 of 13/10/2021 relating to the protection of personal data and privacy.** In force 15 October 2021. Supervisory authority: the **National Cyber Security Authority (NCSA)**. It binds controllers processing the data of people located in Rwanda, regardless of where the controller sits — so it binds MindEase, and GDPR mostly does not.

**SRS §5.3 NFR15 must change.** "Must comply with data protection regulations (GDPR compliance)" is unsupportable: there is no DPO, no NCSA registration, no DPIA, no retention schedule, no breach-notification process. Claiming compliance you have not established is a worse error than claiming nothing.

Replacement wording for NFR15:

> MindEase is designed in line with the data-minimisation and purpose-limitation principles of Rwanda's Law N° 058/2021 relating to the protection of personal data and privacy. It does not claim certified compliance: no Data Protection Officer has been appointed and no registration has been made with the National Cyber Security Authority. Formal compliance would be a prerequisite for deployment to real students and is out of scope for this release.

**Flag for G1:** if the app is ever put in front of real ALU students with real data, the NCSA registration question becomes live. That is a conversation with an ALU faculty member, not a code change.

### 1. The "not an emergency service" disclaimer

Short enough to survive a first pass by someone not reading carefully:

> **MindEase is not an emergency service.** No one is monitoring this app in real time. If you are in danger right now, call **912** (ambulance) or **114**, or tap **Need help now**.

Appears in **four** places, not one: signup (above the button, not buried in terms), the top of the crisis page, the booking confirmation screen, and the persistent footer. NFR6 asks for a disclaimer; a disclaimer that only appears at signup is one a student read once, six weeks ago.

### 2. Confidentiality — the honest version

The decision the ticket asked for: **disclose developer database access.** It is true of every student project and essentially never stated. Saying it costs a little trust and buys the thing this whole product is about.

> **Who can see what**
>
> **Your counsellor** sees your name, your ALU email, the topic you chose, whether you marked the session urgent, and when it is.
>
> **Other students** see nothing about you. There is no directory, no feed, and no way for another student to find you here.
>
> **Administrators** see names, emails and roles so they can manage accounts. They do not see your bookings or your topics.
>
> **The student who built MindEase** can technically read the database, because this is a university project without a separate operations team. That is unusual to admit and true of most small applications.
>
> **MindEase never records what you talk about in a session.** There are no counsellor notes in this app, by design. What is said in the room stays in the room.

### 3. Retention and deletion

The ticket noted these pull in opposite directions. The rule:

- Bookings are kept while the account exists. **No automatic purge in v1** — recorded as a gap, not designed away.
- **Deleting your account:** future bookings are deleted outright and their slots returned to `OPEN` so the counsellor's time is not silently lost. Past bookings are **anonymised, not deleted** — the row survives with the student identity removed, so the counsellor's record that a session happened stays intact.

That split resolves the tension: the student's identity leaves, the counsellor's history does not develop holes.

**Schema consequence for ticket 01:** `Booking.studentId` must be nullable, with a `studentDeleted` boolean. This is the one place ticket 05 changes ticket 01's model, and it is cheaper to add now than to migrate later.

> **Deleting your account** removes your name, email and password immediately. Any sessions you have coming up are cancelled and the times released. Sessions that already happened stay in your counsellor's records as an anonymous entry, so their history stays accurate. We cannot undo this.

### 4. Under-18s

SRS §5.5 requires parental consent for under-18s. Building a parental-consent flow for a population that is almost entirely adult is disproportionate; storing a date of birth is more personal data for no benefit.

**Decision: an 18+ attestation checkbox at signup, and under-18 support is explicitly out of scope.** §5.5's requirement is then met by exclusion rather than by a consent flow — which is a legitimate answer, but only if it is stated rather than quietly dropped.

> ☐ I confirm I am 18 or older.

> MindEase is for ALU students aged 18 and over. If you are under 18 and need support, please contact ALU Student Life directly — this app cannot help you safely without a parent or guardian involved, and we have not built that.

### 5. Consent at signup

One checkbox, unticked by default, linking to two pages that actually exist:

> ☐ I have read the **Privacy Notice** and **Terms of Use**, and I understand MindEase is not an emergency service.

A checkbox linking to a page that does not exist is worse than no checkbox — it is a documented false claim. Both pages are static routes shipped in the bundle, not fetched from the API, so they render while Render is asleep.

### 6. Terms of Use and Privacy Notice

Short and plain. Sections, in order:

**Privacy Notice** — what is collected (name, ALU email, password hash, booking times, topic, urgent flag); what is *not* (no session notes, no free text, no mood or assessment data in v1, no location, no analytics or third-party trackers); who sees it (§2 above verbatim); how long it is kept (§3); your rights under Law N° 058/2021 — access, correction, deletion — and that they are exercised by emailing the admin, since there is no automated request pipeline; that data is stored on Neon infrastructure outside Rwanda, which the law permits but which students deserve to be told.

**Terms of Use** — MindEase is not medical treatment and not an emergency service; counsellors are ALU-verified but MindEase does not employ or supervise them; you may cancel any session at any time with no penalty (ticket 01, Q5); accounts are for ALU students and are not transferable; the service is a university project and may be taken offline.

### Known gaps for SRS v1.2

1. No NCSA registration, no DPO, no DPIA.
2. No automated data-subject-request handling — access and deletion requests go through the admin by email.
3. No automatic retention limit; bookings persist until account deletion.
4. Data stored outside Rwanda (Neon).
5. Developer has production database access — disclosed rather than mitigated.
6. Under-18s excluded rather than supported.
