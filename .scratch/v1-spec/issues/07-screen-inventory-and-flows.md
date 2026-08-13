# 07 — Screen inventory and the flows through them

Type: prototype
Status: resolved
Blocked by: 01, 03, 05

## Question

What screens exist in MindEase v1, and what is the exact path a student walks from landing on the site to having a confirmed session?

**The two flows that matter**, walked step by step, screen by screen:

1. **Student books a session.** Land → sign up → verify they're allowed in → find a counselor → see availability → pick a slot → choose topic → optionally mark urgent → confirm → see it in "my sessions". Every decision point in that chain is a screen or a state, and the number of steps between "I need help" and "it's booked" is the single metric this flow is optimised for.
2. **Counselor starts their day.** Sign in → see today → see who's booked → see who flagged urgent → open a student → cancel with reason if needed → set or change availability.

**Screens to inventory** (non-exhaustive, the ticket's job is to make it exhaustive): landing/marketing, signup, login, student home, counselor list, counselor detail + availability picker, booking confirmation, my sessions, crisis page, counselor dashboard, counselor availability editor, admin counselor management, settings/theme, terms, privacy.

**Questions inside the inventory:**

- Is there a public landing page at all, or does `/` redirect to login? A portfolio piece probably wants the landing page; the product probably doesn't need it.
- Does the student browse counselors, or does the app pick? Browsing means counselor profiles need enough content to choose between — a bio, a photo, specialisms — which is content that has to exist.
- Where does the crisis affordance live on every screen, per ticket 03's treatment, and is it reachable while logged out? (The map's duty-of-care note says it must be.)
- What does the counselor dashboard show when nobody has booked anything — the state it will be in for most of the demo's life unless seeded?
- Mobile layout. Most students will open this on a phone. Which screens are hardest to fit, and does the availability picker survive a 375px viewport?

## Notes

Invoke `/prototype` and `/ui-ux-pro-max`. Produces a screen map plus low-fidelity layouts for the four or five screens that carry real complexity — not all fifteen.

Blocked by **01** because the availability picker cannot be designed before availability has a shape, by **03** because there is nothing to draw with until tokens exist, and by **05** because consent and disclaimer copy has to land somewhere on these screens.

## Assets

- **Screens and flows prototype** — https://claude.ai/code/artifact/da6ff994-d69f-4041-95a7-a0d6e4edf8cb
  Source: `.scratch/v1-spec/assets/screens-and-flows.html`. Throwaway; linked, not merged.

## Answer

Resolved 2026-08-13. Agent-decided under delegation. Fifteen routes inventoried; the four screens carrying real complexity drawn at **375px**, which is the width most students will hold.

### The crisis page — the reason this ticket mattered

Ticket 04's finding forced the design: every contact confirmed 24/7 is a *general* emergency line, and every mental-health-specific one is unverified or office-hours-only.

**Hours became the primary sort key, not metadata.** The page splits into *Available right now* and *Opens at 09:00*, computed from the device clock rather than printed statically. A student who calls a 9-to-6 line at 3am and gets silence is worse off than one who was told to call 114.

- Contacts are `tel:` links, 44px+ tap targets, number typeset large in crisis red.
- 7 Cups sits in the 24/7 group with "no phone call" as its subtitle — for a student in a shared room who cannot speak aloud.
- Closed entries stay visible at reduced opacity with their hours shown. Hiding them would make the page look emptier than reality; greying them tells the truth.
- **8015 is deliberately absent** until ticket 11 dials it. It would be the most prominent entry on the page if it answers — and a dead number in the top slot is precisely the failure this page exists to prevent.
- A **"last verified 13 August 2026"** line makes staleness visible rather than letting the page look eternally current.
- Static, in-bundle, no API call — renders logged out, on a dead session, and while Render sleeps.

### Decisions made

| Question | Answer | Why |
| --- | --- | --- |
| Landing page or `/` → login? | **Landing page** | The crisis link must be reachable with no account; a redirect to login gates it behind a session |
| Student browses or app assigns? | **Browses** | Choosing who you talk to is part of feeling safe. Costs real profile content, which seed data must supply |
| Crisis affordance | **Header, every screen, logged in or out** | Same position always; plain link, survives a JS failure |
| Booked slots — hide or strike through? | **Strike through** | An empty grid and a full grid look identical if taken slots vanish. Seeing others booked signals the service is real |
| Session detail — its own screen? | **No, expand in place** | Five fields do not earn a route |
| Where the topic is chosen | **After the time, on the booking screen** | Time is the scarce resource; asking *why* first adds a hurdle before the thing they came for |

### Three deliberate choices on the booking screen

1. **The button names the commitment** — "Book 10:00 on Thursday", not "Confirm". A student who has been scrolling should not have to remember what they selected.
2. **The cancellation promise sits directly under it** — "You can cancel any time, for any reason." Fear of being locked in is what stops people booking, and ticket 01's no-cutoff decision is only useful if the student knows about it.
3. **The urgent checkbox is the student's own sentence** — "This can't wait — let my counsellor know it's urgent" — not a risk category they have to classify themselves into.

### Empty states are the default state

Until a counsellor publishes availability, *every* student sees the empty browse screen; until students book, the counsellor sees an empty day each morning. Both are drawn.

**The student empty state routes to crisis.** Someone who opened the app wanting to book and found nothing is exactly where a dead end does damage — "check back tomorrow" cannot be the last word on that screen.

**The counsellor empty state counts what exists** — "6 open times this week, nobody has booked them" — rather than shrugging with "No bookings".

### Left open — graduated to the map's fog

- **Counsellor profile content.** Browsing only works if profiles say something. Three seeded counsellors need real-sounding bios, specialisms and photos, and photos of fictional people are their own small decision.
- **The cold-start state.** Render sleeps and Neon may too; no screen here shows a 60-second first load, which is the first thing a marker opening the deployed URL will see. Blocked on the ticket 09 facts.
- **Kinyarwanda.** Everything is English. Defensible as v1 scope per the SRS — least defensible on the crisis page specifically.
