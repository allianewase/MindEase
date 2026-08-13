# 10 — The 3-sprint plan and the SRS v1.2 revision list

Type: grilling
Status: resolved
Blocked by: 07, 08, 09

## Question

What lands in each of the three one-week sprints, and exactly what changes between SRS v1.1 and v1.2?

**Sprint slicing.** G12 revised the cadence from ten 2-week sprints to three 1-week ones. The decision is what goes in each, and the constraint that shapes it: **each sprint should end with something demonstrable**, because a solo three-week build that leaves integration to the last day fails on the last day. A plausible starting shape — sprint 1 ends with a student able to log in and see a counselor; sprint 2 ends with the full booking loop working end to end; sprint 3 is crisis, theming, polish and deploy — but the slicing is the actual work of this ticket, and the deploy-in-week-3 choice deserves a challenge, since deploying in week 1 surfaces the environment problems while there is still time to solve them.

**The cut line.** Decide now, while calm, what gets dropped if week 2 goes badly. Naming the sacrifice in advance is what stops the crisis page from being the thing that gets rushed at 2am on the deadline.

**SRS v1.2 revision list.** The revision history table needs a new row, and the document needs real edits. At minimum:

- §2.1, §2.4, §5.3 (NFR11) — `localStorage` → real backend and database. This is the substantive change and the report should explain *why* it was discovered, not just state it.
- Software Development Model — sprint cadence 10 × 2 weeks → 3 × 1 week, with the reason.
- §4.1 — FR5 (peer support) marked cut with the harm-and-moderation rationale; FR2, FR3, FR4.3, FR6 marked deferred to v2; FR3.3 marked dependent on v2.
- §3.3 — WebRTC video removed; replaced by the mode + link field.
- §5.3 (NFR15) — the GDPR claim revisited per ticket 05.
- §2.3 / §5.5 — counselor "assigned students" replaced with the derived upcoming-bookings definition from G7.
- New: the known-gaps section — no email verification, no 2FA, developer database access, no clinical notes.

**The framing question for the report:** these changes are not failures to plan. Each one is a constraint discovered by planning, which is the thing Agile claims to be for. The report should say that plainly, with the evidence, rather than quietly shipping a document that no longer matches the software.

## Notes

Blocked by **07** and **08** because you cannot slice sprints across screens and endpoints that don't exist yet, and by **09** because whether deployment lands in sprint 1 depends on whether the accounts are ready.

This is the last ticket on the map. When it closes, the way is clear: hand off to `/to-spec` against this map, then `/to-tickets`, then implementation.

## Answer

Resolved 2026-08-13. Agent-decided under delegation.

### Three one-week sprints

Charted Thursday 13 August 2026; deadline Thursday 3 September 2026.

| Sprint | Dates | Ends with a demo of |
| --- | --- | --- |
| **1** | Fri 14 – Thu 20 Aug | *"Here is a public URL. I can create an account, and the crisis page works."* |
| **2** | Fri 21 – Thu 27 Aug | *"I booked a session as a student, and here it is on the counsellor's screen."* |
| **3** | Fri 28 Aug – Thu 3 Sep | *"Here is the finished product, and here is the report explaining what changed and why."* |

### Sprint 1 — deploy first, and build the crisis page first

**The ticket's own framing said sprint 3 for deployment. That is wrong and this ticket overturns it.** Render, Vercel and Neon have never talked to each other; the region mismatch from ticket 09 is unmeasured; the cold-start behaviour is unknown. Every one of those is a week-1 problem worth days, or a week-3 problem worth the deadline.

- `.gitignore` as the **first commit** — the repo is public (ticket 09).
- Scaffold per ticket 06: workspaces, `packages/shared`, Vite proxy mirroring the Vercel rewrite.
- Prisma schema from ticket 01, migrations from day one, seed script.
- Auth end to end per ticket 02: register, login, logout, `/me`, role middleware, `/api/health`.
- Design tokens and dark mode from ticket 03 — cheap, and everything after is built on them.
- **The crisis page.** Static, in-bundle, hours-aware, reachable logged out.
- **Deploy all three services and measure the real cold start.**

Building crisis in week 1 is deliberate. It is the highest-stakes screen and the one most likely to be rushed if it lands last.

### Sprint 2 — the loop

- Counsellor profiles and seed data (three counsellors with real-sounding bios).
- Availability editor: pick a day, tap times, repeat weekly ×4.
- Browse counsellors; the 375px slot picker.
- **Booking creation with the conditional-update transaction** and the `SLOT_TAKEN` response carrying alternatives.
- My sessions; cancellation both sides.
- Counsellor dashboard: urgent first, then chronological.

End of sprint 2 is the moment the product is real. **If this slips, the cut line below fires — not sprint 3's contents.**

### Sprint 3 — everything that makes it finished

Admin screens; settings (theme, password, account deletion with anonymisation); terms and privacy pages; the disclaimer in all four places; empty, loading and cold-start states; an accessibility pass; seed data and a written demo script; SRS v1.2 final assembly; buffer.

### The cut line — decided now, while calm

If sprint 2 ends without a working booking loop, drop these **in this order**, and record each in the report as a scoping decision rather than a failure:

1. **Admin UI** → seed script plus Prisma Studio. Counsellors are seeded and verified by script. *Saves ~1.5 days.*
2. **Account deletion / anonymisation** → documented as a gap; deletion by emailing the admin, which the Privacy Notice already says. *Saves ~1 day.*
3. **Counsellor cancel-with-reason** → students can still cancel; counsellors contact students directly. *Saves ~0.5 day.*
4. **Landing page** → `/` redirects to login, `/crisis` stays public. *Saves ~0.5 day.*

**Never cut, at any cost:** the crisis page, the four disclaimer placements, role enforcement and row-level scoping, the booking race transaction, and deployment. The first two are the duty-of-care floor; the third is a health-data breach if it goes; the fourth is the difference between a product and a folder.

### Do the report as you go, not at the end

Two pieces of sprint 3 do not belong in sprint 3:

- **The SRS v1.2 edits are desk work** and independent of code. Draft each section at the end of the sprint that produced the change, while the reasoning is fresh. Assembling all of it in week 3 means writing about decisions made two weeks earlier from memory.
- **The sprint log is evidence and must be written daily.** A log reconstructed at the end reads reconstructed, and G12 makes it the Agile evidence a marker looks for.

### SRS v1.2 — revision list

Revision history row:

| Name | Date | Reason For Changes | Version |
| --- | --- | --- | --- |
| Alliane Umutoniwase | 13-08-2026 | Architecture, scope and compliance revised following a structured planning phase | 1.2 |

**Substantive changes:**

| Section | Change |
| --- | --- |
| §2.1, §2.4, §5.3 NFR11 | `localStorage` → real backend and database. **The headline change.** Explain the discovery: localStorage is per-device, so a counsellor could never see a booking made on a student's device — the app's core feature was impossible as specified |
| Software Development Model | 10 × 2-week sprints → **3 × 1-week sprints**, with the reason |
| §2.1 context diagram | Redraw: browser → Vercel (static + `/api` rewrite) → Render (Express) → Neon (Postgres) |
| §3.3 | Remove WebRTC video; replace with the `mode` + `location_or_link` field |
| §3.4 | Remove push notifications, SMS backup, email integration — no third-party services in v1 |
| §4.1 FR5 | **Peer support chat cut**, with the reasoning: NFR10 requires counsellor oversight of all peer interaction, which is a moderation queue and a staffing commitment, and unmoderated peer chat between distressed students is a harm risk |
| §4.1 FR2, FR3, FR4.3, FR6 | Deferred to v2 |
| §4.1 FR3.3 | Crisis auto-detection removed from v1 — its trigger, the assessment, is v2. Replaced by the student-declared urgent flag |
| §2.3, §5.5 | Counsellor "assigned students" → derived from upcoming bookings; no caseload concept |
| §5.3 NFR15 | **GDPR compliance claim withdrawn.** Replaced with the Rwanda Law N° 058/2021 principles statement from ticket 05 |
| §5.5 | Under-18 parental consent → 18+ attestation; under-18s explicitly out of scope |
| §5.1 NFR1/NFR2 | Add the Render free-tier cold start as a stated limitation, with the measured number from sprint 1 |
| **New: Known Gaps** | No email verification, no password reset, no 2FA, 7-day sessions, developer database access, no NCSA registration, no automated data-subject requests, no retention limit, English only, crisis contacts requiring periodic re-verification |
| §6 Appendix B | Regenerate ERD and class diagram from the ticket 01 schema; the current ones show entities that no longer exist |

### The framing for the report

Every change above is a constraint **discovered by planning**, not a failure to plan. The `localStorage` contradiction, the third-party-cookie problem that would have broken login on iPhone, the unique constraint incompatible with cancel-and-rebook, the absence of a verified 24/7 mental-health line in Rwanda — none was visible from the original document, and all were cheap to find before code and expensive after.

That is the argument the report should make, with the evidence attached. A specification that never changed would be evidence that nobody looked hard at it.
