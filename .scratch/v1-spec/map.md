# Map: MindEase v1 — build-ready spec

Label: `wayfinder:map`

## Destination

A **build-ready spec for MindEase v1** — domain model, auth model, API surface, screen designs and design tokens all locked — such that a solo developer can start implementing with no open questions, and finish inside a 3-week window ending **2026-09-03**.

The map is finished when nothing is left to decide before code gets written. It hands off to a spec, not a pull request.

## Notes

**Domain.** MindEase is a mental health support web app for African Leadership University students. Students book counseling sessions; counselors sign in and see their upcoming appointments and who they need to check on. The originating artifact is the SRS by Alliane Umutoniwase (v1.1, 2025-11-28), which this effort will supersede with v1.2.

**Standing constraint — plan, don't do.** This map carries **no execution**. No product code is written while resolving tickets. Prototypes are throwaway artifacts for reacting to, and are linked, not merged. Any ticket that starts reading like "build the X" is mis-typed.

**Skills every session should consult.** `/grilling` and `/domain-modeling` for the default ticket type. `/prototype` for prototype tickets. `/ui-ux-pro-max` and `/ui-styling` for anything visual. `/research` for research tickets.

**Duty of care.** This is a mental health product. Two rules override convenience at every decision point: (1) the crisis path must never depend on a logged-in session, a network round-trip to our own backend, or a counselor being awake; (2) we do not store free-text disclosures or clinical notes in v1. If a decision would weaken either, it needs an explicit note saying why.

### Settled in the charting grill (pre-ticket, no child issue)

These were decided in the opening `/grill-me` session, before any ticket existed. They are constraints on the map, not steps on the route.

| # | Decision |
| --- | --- |
| G1 | **Deliverable is a portfolio-grade, publicly deployed build that also satisfies the coursework.** No real student mental health data until a named counselor has agreed to be the human on the other end. |
| G2 | **Real backend + database**, not `localStorage`. This contradicts SRS §2.1 / §2.4 / §5.3 (NFR11) and is the headline change in SRS v1.2 — `localStorage` cannot let a counselor on their own device see a booking made on a student's device, which is the app's core feature. |
| G3 | **v1 scope = auth + roles, booking + counselor dashboard, crisis support, dark/light mode.** v2 = self-assessment, mood tracking, resource library. **Peer support chat (FR5) is cut entirely** — NFR10 requires counselor oversight of all peer interaction, which is a moderation queue plus a staffing commitment, and unmoderated peer chat between distressed students is a real harm risk. |
| G4 | **Booking = counselor publishes availability, student picks a slot, instantly confirmed.** No request/approve queue — "await approval" is a dead end for someone in distress. Counselors get cancel-with-reason instead. |
| G5 | **Session modality is one `mode` field + one `location_or_link` field** covering in-person / video / phone. No in-app video (WebRTC is out of scope). |
| G6 | **Crisis in v1 = always-reachable static crisis page with verified real numbers, plus a student-declared "urgent" flag** that surfaces the booking at the top of the counselor's dashboard. No automated risk detection in v1 (its trigger, the assessment, is v2). |
| G7 | **"Students I need to check on" = students with an upcoming booking with me.** Derived, no assigned-caseload concept in v1. Post-session follow-up flags are the first v2 addition. |
| G8 | **Students self-register with an ALU email domain; counselors are created by an admin / seeded.** Self-service counselor signup would let anyone claim clinical authority over distressed students. No email-verification link in v1 — domain check only, recorded as a known gap. |
| G9 | **Stack: Vite + React + TypeScript + Tailwind frontend; Express + TypeScript + Prisma backend; SQLite in dev, Postgres in production.** |
| G10 | **No free text and no counselor session notes in v1.** Booking topic is a fixed enum (academic stress / anxiety / relationships / financial / other). Clinical notes carry retention, subject-access and safeguarding obligations that cannot be met by a solo dev in three weeks. |
| G11 | **Deploy: frontend → Vercel, backend → Render, database → Neon Postgres.** Render free tier sleeps; first request after idle takes ~50s. |
| G12 | **Agile evidence = GitHub Projects board + issues + commits referencing issues + a sprint log.** Sprint cadence revised from 10× 2-week to **3× 1-week** sprints; that revision is itself the Agile evidence. |
| G13 | **Visual direction: calm blue-green base with a warm accent** for actions and encouragement. Dark mode is an accessibility requirement, not a gimmick — this audience uses the app at 2am. |
| G14 | **Counselors are hypothetical for now** — 2–3 seeded fake accounts with realistic profiles. |

## Decisions so far

<!-- one line per closed ticket -->

- [Domain model and how availability is represented](issues/01-domain-model-and-availability.md) — Concrete `Slot` rows, no recurring rules; 45-min global constant; UTC stored / Kigali displayed; `Booking` is the single record name. **A unique constraint on `Booking.slotId` is incompatible with cancel-and-rebook** — use a conditional `UPDATE Slot ... WHERE status='OPEN'` in a transaction. Glossary at `CONTEXT.md`.
- [Auth mechanism and role enforcement](issues/02-auth-and-role-enforcement.md) — **Vercel rewrites `/api/*` to Render**, making the session cookie first-party and killing CORS; a cross-origin `SameSite=None` cookie would have failed silently on iPhone. httpOnly JWT, 7 days, bcrypt cost 12, role re-read from DB per request. First admin from a seed script; counselors get a one-time temporary password shown on screen.
- [Design system and visual identity](issues/03-design-system-and-visual-identity.md) — Calm teal base, apricot for encouragement only, **crisis red is the only red in the product**. 26/26 contrast pairs AA in both themes. [Prototype](https://claude.ai/code/artifact/32f05deb-15cb-4320-b6bd-1e3b54b00061).
- [Verified crisis resources for Rwanda and ALU](issues/04-crisis-resources-research.md) — 114 / 912 / 112 and CARAES Ndera (2575) are confirmed on official sources; 8015 and MindSky are press/aggregator-only. **No verified Rwandan mental-health-specific 24/7 voice line exists** — 7 Cups is the only verified 24/7 mental-health option. ALU's Wellness Center has no published contact route. Nothing has been dialled → ticket 11.
- [Repo layout, tooling, and environments](issues/06-repo-layout-and-tooling.md) — One repo, npm workspaces, `packages/shared` for the enums that would otherwise drift. **The Vite dev proxy mirrors the Vercel rewrite**, so relative `/api` paths behave identically in dev and prod. Prisma migrations from day one, not `db push`.

- [API surface](issues/08-api-surface.md) — Two booking-list endpoints rather than one role-branching endpoint, so authorisation is structural and visible in the route table. `SLOT_TAKEN` ships the next three open slots **with the 409**, so a student who loses a race is one tap from another. 404 not 403 on someone else's row. ISO 8601 UTC everywhere. No pagination, by decision.
- [Provision hosting accounts](issues/09-provision-hosting-accounts.md) — Accounts created, **but the connection facts the ticket existed to capture are still outstanding** (repo URL and owning `gh` identity, Render service URL, Vercel URL, Neon region + pooled/direct pair, whether Neon also sleeps). Blocks the `.env.example`, the `vercel.json` destination, and ticket 10's sprint-1 deploy question.

- [Privacy posture, consent, and the disclaimers](issues/05-privacy-consent-and-disclaimers.md) — **The instrument is Rwanda's Law N° 058/2021, not GDPR** (supervisor: NCSA), so NFR15's compliance claim is withdrawn and replaced with a principles statement. Developer database access is **disclosed**, not hidden. Account deletion anonymises past bookings rather than deleting them → amends ticket 01's schema. 18+ attestation; under-18s excluded rather than supported. All copy written and ready for ticket 07 to place.

- [Screen inventory and the flows through them](issues/07-screen-inventory-and-flows.md) — 15 routes; the 4 complex screens drawn at 375px. **Hours are the crisis page's primary sort key**, split into "available right now" vs "opens at 09:00" from the device clock. 8015 stays off the page until ticket 11 dials it. Landing page exists so crisis is reachable logged out. [Prototype](https://claude.ai/code/artifact/da6ff994-d69f-4041-95a7-a0d6e4edf8cb).

- [The 3-sprint plan and the SRS v1.2 revision list](issues/10-sprint-plan-and-srs-revision.md) — Three 1-week sprints, 14 Aug – 3 Sep. **Deploy in sprint 1, not sprint 3**, and build the crisis page first. Cut line named in advance: admin UI → account deletion → counsellor cancel-reason → landing page. Never cut: crisis page, disclaimers, role scoping, the booking transaction, deployment. Full SRS v1.2 revision list.

> **Map status, 2026-08-13.** All ten decision tickets are resolved. **Ticket 11 remains open by design** — it is verification, not a decision, and it gates showing crisis numbers to a real student rather than gating the spec. The way to the destination is clear: hand off to `/to-spec` against this map, then `/to-tickets`, then implementation.

> **Delegation note.** Tickets 01, 02, 03 and 06 were resolved on 2026-08-13 with the agent making the calls, after Alliane asked to proceed rather than answering the grills. Every decision is marked agent-decided in its ticket with an overturn path. The two that were genuinely hers and got defaulted anyway — the cancellation cutoff and the booking limit (both ticket 01) — are policy about rationing help among distressed students, and are worth a deliberate second look before implementation.

## Not yet specified

Fog toward the destination. In scope, not yet sharp enough to ticket.

- **Testing strategy.** How much test coverage a 3-week solo build justifies, and where it pays for itself (booking collision logic almost certainly; UI probably not). Sharpens once the API surface exists.
- **Seed data and the demo script.** What a marker or a portfolio visitor sees in the first 30 seconds — which fake students, which counselors, which pre-existing bookings, and the exact click path that shows the student→counselor loop working. Sharpens once screens are settled.
- **Empty, loading and error states.** Especially "no counselors have published availability yet" and "the backend is asleep" — the Render cold start makes the second one a real user-facing state, not a theoretical one.
- **Accessibility beyond dark mode.** NFR22 promises screen reader support. What's actually verifiable in the time available, and what gets recorded as a gap.
- **Timezone handling.** Suspected to fold into the domain model ticket, but may prove big enough to stand alone once availability representation is settled.
- **The v1→v2 seam.** How much of the schema should anticipate assessments and mood tracking so v2 isn't a rewrite — and how much of that anticipation is premature.

## Out of scope

Beyond the destination. Closed, never graduates.

- **Peer support chat (SRS FR5)** — cut in the charting grill (G3). Harm risk plus an unmet moderation obligation.
- **Self-assessment (FR2, FR3), mood tracking (FR4.3), resource library (FR6)** — deferred to v2 (G3). Real features, wrong release.
- **In-app video calling / WebRTC (SRS §3.3)** — a multi-week project on its own (G5).
- **Counselor session notes / clinical records** — retention and safeguarding obligations a solo student build cannot meet (G10).
- **Push notifications, SMS crisis backup, email integration (SRS §3.4)** — third-party services, no budget, not needed to prove the loop.
- **University SSO / student information system integration (SRS §3.3)** — requires institutional cooperation that doesn't exist yet.
- **Native Android/iOS apps (SRS NFR19)** — v1 is a responsive web app.
- **Automated crisis risk detection (FR3.3)** — has no trigger while assessments are v2 (G6).
